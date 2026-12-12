import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';

import i18n from '@/i18n';
import { preloadOtherRoutes } from '@/lib/preload-routes';
import { createAppRouter } from '@/lib/router';

export function boot() {
  const router = createAppRouter();

  if ('serviceWorker' in navigator) {
    let refreshing = false;
    const hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing || !hadController) return;
      refreshing = true;
      window.location.reload();
    });

    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    };

    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  const container = document.getElementById('root')!;
  const app = (
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <RouterProvider router={router} />
      </I18nextProvider>
    </StrictMode>
  );

  if (container.hasChildNodes()) {
    router.ssr = { manifest: undefined };
    void router.load().then(() => {
      setTimeout(() => {
        hydrateRoot(container, app, { onRecoverableError: () => undefined });
        preloadOtherRoutes();
      });
    });
  } else {
    createRoot(container).render(app);
    preloadOtherRoutes();
  }
}
