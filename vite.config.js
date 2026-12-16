import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import generateScriptHandler from './api/generate-script.js';
import generateCaptionHandler from './api/generate-caption.js';
import repurposeContentHandler from './api/repurpose-content.js';

function attachJsonRoute(server, path, handler) {
  server.middlewares.use(path, async (req, res) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', async () => {
      try {
        req.body = body ? JSON.parse(body) : {};
      } catch {
        req.body = {};
      }

      const wrappedRes = {
        status(code) {
          res.statusCode = code;
          return this;
        },
        json(data) {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        },
      };

      await handler(req, wrappedRes);
    });
  });
}

/**
 * Local dev middleware so /api/* serverless functions work during `npm run dev`
 * without exposing server secrets like GEMINI_API_KEY to the browser bundle.
 */
function localApiPlugin() {
  return {
    name: 'local-api-middleware',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }

      attachJsonRoute(server, '/api/generate-script', generateScriptHandler);
      attachJsonRoute(server, '/api/generate-caption', generateCaptionHandler);
      attachJsonRoute(server, '/api/repurpose-content', repurposeContentHandler);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
