// Load the versioned TinaCMS editorial document before the existing SPA modules boot.
async function bootstrap() {
  let editorial = {};
  try {
    const response = await fetch('/content/pages/home.json', { cache: 'no-cache' });
    if (response.ok) editorial = await response.json();
  } catch (error) {
    console.warn('TinaCMS editorial content unavailable; using the built-in website copy.', error);
  }

  window.BPE_TINA_CONTENT = editorial;
  await import('./data.js');
  await import('./location-flow.js');
  await import('./overrides.js');
  await import('./app.js');
}

bootstrap();
