import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  claimInitialAdmin,
  clearSessionCookie,
  createSessionToken,
  getAuthenticatedAdmin,
  isEnvAdminConfigured,
  needsAdminSetup,
  requireAdminAuth,
  setSessionCookie,
  verifyAdminCredentials,
  verifyCsrfRequest,
} from './server/auth.ts';
import { handleChatbotQuery } from './server/chatbot.ts';
import { DEFAULT_PRODUCTS } from './src/lib/products/defaultCatalog.ts';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Authentication status
  app.get('/api/auth/status', (req, res) => {
    const admin = getAuthenticatedAdmin(req);
    res.json({
      authenticated: Boolean(admin),
      email: admin?.email ?? null,
      needsSetup: needsAdminSetup(),
      envConfigured: isEnvAdminConfigured(),
    });
  });

  // One-time first-run admin setup when env credentials are not yet configured
  app.post('/api/auth/bootstrap', (req, res) => {
    if (!verifyCsrfRequest(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const result = claimInitialAdmin(email, password);
    if (!result.ok) {
      res.status(403).json({ error: result.error || 'Setup unavailable.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const token = createSessionToken(normalizedEmail);
    setSessionCookie(res, token);
    res.json({ ok: true, email: normalizedEmail });
  });

  // Admin login
  app.post('/api/auth/login', (req, res) => {
    if (!verifyCsrfRequest(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    if (needsAdminSetup()) {
      res.status(409).json({ error: 'Admin account needs initial setup first.' });
      return;
    }
    const verified = verifyAdminCredentials(email, password);
    if (!verified.ok || !verified.email) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = createSessionToken(verified.email);
    setSessionCookie(res, token);
    res.json({ ok: true, email: verified.email });
  });

  // Admin logout
  app.post('/api/auth/logout', (req, res) => {
    if (!verifyCsrfRequest(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Protected admin ping endpoint
  app.get('/api/admin/verify', requireAdminAuth, (req, res) => {
    const admin = getAuthenticatedAdmin(req);
    res.json({ ok: true, email: admin?.email ?? null });
  });

  // Server-side AI shopping concierge endpoint
  app.post('/api/chatbot', async (req, res) => {
    try {
      const { message, history, catalog, settings } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please enter a message.' });
        return;
      }
      const result = await handleChatbotQuery({
        message,
        history,
        catalog,
        settings,
      });
      res.json(result);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to process your shopping request right now.';
      console.error('Chatbot route error:', err);
      res.status(502).json({
        error: errorMessage,
      });
    }
  });

  // Robots.txt (allow public storefront, disallow private admin routes)
  app.get('/robots.txt', (req, res) => {
    const host = (req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000') as string;
    const proto = (req.headers['x-forwarded-proto'] || 'https') as string;
    const baseUrl = `${proto}://${host}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /admin/',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // Sitemap.xml
  app.get('/sitemap.xml', (req, res) => {
    const host = (req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000') as string;
    const proto = (req.headers['x-forwarded-proto'] || 'https') as string;
    const baseUrl = `${proto}://${host}`;
    const staticPaths = ['/', '/shop', '/categories', '/about', '/contact', '/cart', '/wishlist'];
    const productPaths = DEFAULT_PRODUCTS.map((p) => `/products/${p.slug}`);
    const urls = [...staticPaths, ...productPaths]
      .map(
        (route) =>
          `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n');

    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  });

  // Vite middleware in development or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SOLIS ATELIER server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
