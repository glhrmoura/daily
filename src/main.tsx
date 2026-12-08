import './styles.css';

async function start() {
  await import('react-dom/client');
  await new Promise((resolve) => setTimeout(resolve));
  const { boot } = await import('./boot');
  boot();
}

void start();
