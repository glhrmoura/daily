import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const serverDir = path.join(root, 'dist-ssr');
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const { render } = await import(pathToFileURL(path.join(serverDir, 'entry-server.js')).href);

const pendingGuard = (pathname) =>
  [
    '<style>.app-pending #root{visibility:hidden}</style>',
    '<script>try{',
    `if(localStorage.length||location.pathname.replace(/\\/$/,'')!==${JSON.stringify(pathname)})`,
    "document.documentElement.classList.add('app-pending')}catch(e){}</script>",
  ].join('');

const pages = [
  { url: '/home', file: 'index.html' },
  { url: '/home', file: 'home.html' },
  { url: '/report', file: 'report.html' },
  { url: '/config', file: 'config.html' },
];

for (const page of pages) {
  const rendered = await render(page.url);
  const hoisted = rendered.match(/^(<link [^>]*\/>)*/)[0];
  const markup = rendered.slice(hoisted.length);
  if (!markup.trim()) throw new Error(`Empty prerender for ${page.url}`);

  const html = template
    .replace('</head>', `  ${hoisted}${pendingGuard(page.url)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${markup}</div>`);

  if (!html.includes(markup)) throw new Error(`Root element not found for ${page.url}`);
  fs.writeFileSync(path.join(distDir, page.file), html);
  console.log(`prerendered ${page.url} → dist/${page.file} (${Math.round(markup.length / 1024)} KB)`);
}

fs.rmSync(serverDir, { recursive: true, force: true });
