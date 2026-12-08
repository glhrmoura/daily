import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const PAGES = ['/home', '/report', '/config'];

const inlineCss = (): Plugin => ({
  name: 'inline-css',
  apply: 'build',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      const bundle = ctx.bundle;
      if (!bundle) return html;

      let result = html.replace(
        /<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g,
        (tag, fileName: string) => {
          const asset = bundle[fileName];
          if (!asset || asset.type !== 'asset') return tag;
          delete bundle[fileName];
          return `<style>${String(asset.source)}</style>`;
        },
      );

      const font = Object.keys(bundle).find((fileName) =>
        /lexend-latin-wght-normal-[^/]+\.woff2$/.test(fileName),
      );
      if (font) {
        result = result.replace(
          '</title>',
          `</title>\n    <link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin />`,
        );
      }

      result = result.replace(
        /<script type="module" crossorigin src="(\/assets\/index-[^"]+\.js)"><\/script>/,
        (_tag, src: string) =>
          `<script type="module">requestAnimationFrame(() => setTimeout(() => import('${src}')))</script>`,
      );

      return result;
    },
  },
});

const previewRoutes = (): Plugin => ({
  name: 'preview-routes',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const pathname = req.url?.split('?')[0].replace(/\/$/, '') ?? '';
      if (pathname === '') {
        res.statusCode = 301;
        res.setHeader('Location', '/home');
        res.end();
        return;
      }
      if (PAGES.includes(pathname)) req.url = `${pathname}.html`;
      if (!req.url?.startsWith('/.well-known/')) return next();
      res.statusCode = 404;
      res.end('Not found');
    });
  },
});

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: false,
      routesDirectory: './src/pages',
      generatedRouteTree: './src/routes/route-tree.gen.ts',
    }),
    react(),
    tailwindcss(),
    inlineCss(),
    previewRoutes(),
  ],
});
