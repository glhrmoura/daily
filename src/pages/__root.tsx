import {
  Outlet,
  Link,
  Navigate,
  createRootRoute,
  useRouter,
  useRouterState,
} from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { InstallBanner } from '@/components/InstallBanner';
import { Toaster } from '@/components/ui/sonner';
import { applyPrimaryColor, applyTheme, loadSettings, type AppTheme } from '@/lib/settings';

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/home"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/home"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function useDocumentTheme(): AppTheme {
  const [theme, setTheme] = useState<AppTheme>('dark');

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      setTheme(root.classList.contains('light') ? 'light' : 'dark');
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

function RootComponent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const theme = useDocumentTheme();

  useEffect(() => {
    const settings = loadSettings();
    applyPrimaryColor(settings.primary);
    applyTheme(settings.theme);
    document.documentElement.classList.remove('app-pending');

    const bootScreens = [
      document.getElementById('app-splash'),
      document.getElementById('app-skeleton'),
    ].filter((screen): screen is HTMLElement => screen instanceof HTMLElement);

    if (bootScreens.length === 0) return;

    for (const screen of bootScreens) {
      screen.classList.add('is-hidden');
    }

    const timeout = window.setTimeout(() => {
      for (const screen of bootScreens) {
        screen.remove();
      }
    }, 220);

    return () => window.clearTimeout(timeout);
  }, []);

  if (pathname === '/') {
    return <Navigate to="/home" replace />;
  }

  return (
    <>
      <InstallBanner />
      <main>
        <Outlet />
      </main>
      <Toaster position="top-right" theme={theme} richColors closeButton />
    </>
  );
}
