const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/oauth2',
    createProxyMiddleware({
      target: 'https://localhost:9443',
      changeOrigin: false,           // ← passer à false
      secure: false,
      logLevel: 'debug',
      headers: {
        'Host': 'localhost:9443'     // force l'en-tête Host
      }
    })
  );
  app.use(
    '/Speech_recognition_deep_learning',
    createProxyMiddleware({
      target: 'https://localhost:8243',
      changeOrigin: false,
      secure: false,
      logLevel: 'debug',
      headers: {
        'Host': 'localhost:8243'
      }
    })
  );
};