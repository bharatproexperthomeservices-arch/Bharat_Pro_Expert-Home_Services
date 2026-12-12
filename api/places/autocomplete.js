import locationRouter from '../../location-router.js';

/**
 * Expose the shared location router as a Vercel Node serverless function.
 * Vercel does not run server.js for static Vite deployments, so each public
 * location endpoint needs a real /api function entry point.
 */
export default function handler(req, res) {
  const originalUrl = req.url || '/';
  req.url = originalUrl.replace(/^\/api(?=\/)/, '') || '/';
  return locationRouter(req, res, () => {
    if (!res.headersSent) res.status(404).json({ ok: false, error: 'Location endpoint not found' });
  });
}
