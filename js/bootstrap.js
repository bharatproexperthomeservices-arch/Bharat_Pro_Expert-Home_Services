// Load editorial copy opportunistically; TinaCMS must never block customer app startup.
async function loadEditorialContent() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch('/content/pages/home.json', {
      cache: 'no-cache',
      signal: controller.signal
    });
    if (!response.ok) throw new Error('Editorial content returned HTTP ' + response.status);
    return await response.json();
  } catch (error) {
    console.warn('TinaCMS editorial content unavailable; starting with built-in website copy.', error);
    return {};
  } finally {
    clearTimeout(timeoutId);
  }
}

async function bootstrap() {
  window.BPE_TINA_CONTENT = await loadEditorialContent();

  // These modules are optional enhancements. A failure in either must not
  // prevent the core customer booking SPA from booting.
  try {
    await import('./data.js');
  } catch (error) {
    console.error('Customer data module failed to load:', error);
    const root = document.getElementById('app');
    if (root) root.textContent = 'Website data could not be loaded. Please refresh.';
    return;
  }

  try {
    await import('./location-flow.js');
  } catch (error) {
    console.warn('Location flow unavailable; continuing without the location enhancement.', error);
  }

  try {
    await import('./overrides.js');
  } catch (error) {
    console.warn('Optional website overrides unavailable; continuing with core app.', error);
  }

  try {
    await import('./app.js');
  } catch (error) {
    console.error('Customer booking app failed to start:', error);
    const root = document.getElementById('app');
    if (root) root.textContent = 'Customer booking could not start. Please refresh or contact support.';
  }
}

bootstrap();
