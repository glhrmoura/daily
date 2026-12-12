declare global {
  interface Window {
    __routeChunks?: Record<string, string[]>;
  }
}

function appendModulePreloads() {
  const chunks = window.__routeChunks;
  if (!chunks) return;
  const present = new Set(
    [...document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]')].map(
      (link) => new URL(link.href, location.href).pathname,
    ),
  );
  for (const href of Object.values(chunks).flat()) {
    if (present.has(href)) continue;
    present.add(href);
    const link = document.createElement('link');
    link.rel = 'modulepreload';
    link.crossOrigin = '';
    link.href = href;
    document.head.append(link);
  }
}

function whenIdle(callback: () => void) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(callback, { timeout: 3000 });
  } else {
    setTimeout(callback, 1500);
  }
}

export function preloadOtherRoutes() {
  const schedule = () => whenIdle(appendModulePreloads);
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}
