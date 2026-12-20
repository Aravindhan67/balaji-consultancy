import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { isCloudinaryConfigured } from './config/cloudinary.js';
import { DataStore } from './data/store.js';

import productRoutes from './routes/productRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import quotationRoutes from './routes/quotationRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
app.disable('x-powered-by');

// Security response headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  next();
});

// Strict Production-Ready CORS configuration
const envOrigins = [process.env.CLIENT_URL, process.env.ALLOWED_ORIGINS]
  .filter(Boolean)
  .flatMap((val) => val.split(','))
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(new Set([
  'https://www.sribalajiautoconsulting.com',
  'https://sribalajiautoconsulting.com',
  'https://balaji-consultancy.vercel.app',
  'http://localhost:5173',
  'http://localhost:5000',
  'http://localhost:3000',
  ...envOrigins
]));

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. curl, mobile apps, server-to-server)
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/+$/, '');

    // Allow configured origins, custom domain, Vercel deployments, and local dev ports
    if (
      allowedOrigins.includes(normalizedOrigin) ||
      /^https:\/\/([a-z0-9-]+\.)?sribalajiautoconsulting\.com$/i.test(normalizedOrigin) ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin) ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
};

app.use(cors(corsOptions));

// Explicit Preflight Handler
app.options('*', cors(corsOptions));

// Body parsers with explicit payload limits
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Serve uploaded images statically with security & Cross-Origin headers
const uploadsPath = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsPath, {
  setHeaders: (res) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Cache-Control', 'public, max-age=86400');
  }
}));

// Dynamic XML Sitemap for Google Search indexing (static routes + all live available vehicles)
app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = 'https://www.sribalajiautoconsulting.com';
    const staticPages = [
      { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0' },
      { loc: `${baseUrl}/products`, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/quotation`, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/about`, changefreq: 'monthly', priority: '0.7' },
      { loc: `${baseUrl}/contact`, changefreq: 'monthly', priority: '0.7' }
    ];

    const products = await DataStore.getProducts({ status: 'available' });
    const productUrls = (Array.isArray(products) ? products : [])
      .filter((p) => p && p._id && p.category !== 'spare_part')
      .map((p) => ({
        loc: `${baseUrl}/products/${encodeURIComponent(String(p._id))}`,
        lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString().split('T')[0] : undefined,
        changefreq: 'weekly',
        priority: '0.8'
      }));

    const urlTags = [...staticPages, ...productUrls]
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>${
            u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''
          }\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlTags}\n</urlset>\n`);
  } catch (err) {
    res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  }
});

// Root Health Endpoint (Render ping & monitoring)
app.get('/', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'Balaji Auto & Agro Consultancy Backend API',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    documentation: {
      health: '/api/health',
      products: '/api/products',
      uploads: '/uploads/'
    }
  });
});

// API Routes (disable HTTP caching so product/image updates appear immediately)
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  next();
});
app.use('/api/products', productRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Balaji Auto & Agro Consultancy API',
    timestamp: new Date().toISOString(),
    mediaStorage: isCloudinaryConfigured() ? 'Cloudinary' : 'Local Disk',
    uploadsDirectory: uploadsPath,
    environment: process.env.NODE_ENV || 'production'
  });
});

// Serve frontend dist if running monolithically
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Start Server
connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚜 Balaji Auto & Agro Consultancy Backend Active!`);
    console.log(`🌐 Port: ${PORT}`);
    console.log(`🔗 Allowed Client: https://balaji-consultancy.vercel.app`);
    console.log(`📸 Image Storage: /uploads/`);
    console.log(`=======================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`\n⚠️  Port ${PORT} is already in use by another process.`);
      console.warn(`👉 A backend instance is already running on http://localhost:${PORT}`);
      console.warn(`👉 To free the port on Windows PowerShell, run:\n   Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force\n`);
    } else {
      console.error('Server error:', err);
    }
  });
});
