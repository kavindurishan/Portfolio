import 'dotenv/config';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import portfolioHandler from './api/portfolio.js';
import cvHandler from './api/cv.js';
import reviewsHandler from './api/reviews.js';

function attachExpressHelpers(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json');
    }
    res.end(JSON.stringify(obj));
    return res;
  };
  res.send = (body) => {
    res.end(body);
    return res;
  };
  return res;
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

function mongoApiDevPlugin() {
  return {
    name: 'krm-mongo-api-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const pathname = url.pathname;

        if (!pathname.startsWith('/api/')) {
          return next();
        }

        req.query = Object.fromEntries(url.searchParams.entries());
        if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH' || req.method === 'DELETE') {
          req.body = await readJsonBody(req);
        }
        attachExpressHelpers(res);

        if (pathname === '/api/portfolio') {
          return portfolioHandler(req, res);
        }
        if (pathname === '/api/cv') {
          return cvHandler(req, res);
        }
        if (pathname === '/api/reviews') {
          return reviewsHandler(req, res);
        }

        return next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mongoApiDevPlugin()],
  server: {
    port: 5173,
    open: true,
  },
});
