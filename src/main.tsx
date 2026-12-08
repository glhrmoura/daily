import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';

import i18n from '@/i18n';
import { createAppRouter } from '@/lib/router';
import './styles.css';

const router = createAppRouter();

if ('serviceWorker' in navigator) {
  let refreshing = false;
  const hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing || !hadController) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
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
    hydrateRoot(container, app, { onRecoverableError: () => undefined });
  });
} else {
  createRoot(container).render(app);
}
