let app = null;
let loadError = null;

try {
  app = (await import('../src/app.js')).default;
} catch (e) {
  loadError = e;
  console.error('LOAD ERROR:', e);
}

export default async function handler(req, res) {
  if (loadError) {
    return res.status(500).json({
      ok: false,
      loadError: loadError.message,
      stack: (loadError.stack || '').split('\n').slice(0, 5),
    });
  }
  return app(req, res);
}