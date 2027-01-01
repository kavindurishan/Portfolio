import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { ObjectId } from 'mongodb';
import { getMongoDb, getPortfolioCollection, getReviewsCollection } from '../lib/mongodb.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_ADMIN_PIN = process.env.ADMIN_PIN || 'kr06abcd@';
const PORT = Number(process.env.PORT || 5000);

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

async function getStoredPin(collection) {
  const cfg = await collection.findOne({ _id: 'admin_config' });
  return cfg?.pin || DEFAULT_ADMIN_PIN;
}

app.get('/api/health', async (_req, res) => {
  try {
    const db = await getMongoDb();
    await db.command({ ping: 1 });
    res.json({ ok: true, db: db.databaseName });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/portfolio', async (_req, res) => {
  try {
    const col = await getPortfolioCollection();
    const doc = await col.findOne({ _id: 'main' });
    res.setHeader('Cache-Control', 'no-cache');
    res.json({
      ok: true,
      data: doc?.data || null,
      updatedAt: doc?.updatedAt || null,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put('/api/portfolio', async (req, res) => {
  try {
    const col = await getPortfolioCollection();
    const expectedPin = await getStoredPin(col);
    const providedPin = req.headers['x-admin-pin'];

    if (!providedPin || providedPin !== expectedPin) {
      return res.status(401).json({ ok: false, error: 'Unauthorized: invalid admin PIN.' });
    }

    const rawPayload = req.body?.data;
    if (!rawPayload || typeof rawPayload !== 'object') {
      return res.status(400).json({ ok: false, error: 'Missing portfolio data payload.' });
    }

    const updatedAt = new Date().toISOString();
    const payload = { ...rawPayload };

    // Offload base64 PDF CV to a separate MongoDB document so /api/portfolio stays tiny and fast
    if (
      payload.profile?.cvUrl &&
      typeof payload.profile.cvUrl === 'string' &&
      payload.profile.cvUrl.startsWith('data:application/pdf')
    ) {
      const fileName = payload.profile.cvFileName || 'Kavindu_Rishan_Modarage_CV.pdf';
      await col.updateOne(
        { _id: 'cv_file' },
        { $set: { dataUrl: payload.profile.cvUrl, fileName, updatedAt } },
        { upsert: true }
      );
      payload.profile = {
        ...payload.profile,
        cvUrl: `/api/cv?v=${Date.now()}`,
        cvFileName: fileName,
      };
    }

    await col.updateOne(
      { _id: 'main' },
      { $set: { data: payload, updatedAt } },
      { upsert: true }
    );

    res.json({ ok: true, updatedAt, cvUrl: payload.profile?.cvUrl });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/cv', async (_req, res) => {
  try {
    const col = await getPortfolioCollection();
    const doc = await col.findOne({ _id: 'cv_file' });
    if (!doc?.dataUrl) {
      return res.redirect('/images/Kavindu%20Rishan%20Modarage%20CV.pdf');
    }
    const base64 = doc.dataUrl.split(',')[1];
    const buffer = Buffer.from(base64, 'base64');
    const fileName = doc.fileName || 'Kavindu_Rishan_Modarage_CV.pdf';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/reviews', async (req, res) => {
  try {
    const col = await getReviewsCollection();
    if (req.query?.all === '1') {
      const portfolioCol = await getPortfolioCollection();
      const expectedPin = await getStoredPin(portfolioCol);
      if (req.headers['x-admin-pin'] !== expectedPin) {
        return res.status(401).json({ ok: false, error: 'Unauthorized' });
      }
      const reviews = await col.find({}).sort({ createdAt: -1 }).toArray();
      return res.json({ ok: true, reviews });
    }
    const reviews = await col.find({ approved: true }).sort({ createdAt: -1 }).toArray();
    res.setHeader('Cache-Control', 'no-cache');
    res.json({ ok: true, reviews });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const { clientName, role, company, project, projectKey, rating, message } = req.body || {};
    const cleanName = String(clientName || '').trim();
    const cleanMessage = String(message || '').trim();

    if (!cleanName || !cleanMessage) {
      return res.status(400).json({ ok: false, error: 'Name and review message are required.' });
    }

    const col = await getReviewsCollection();
    const doc = {
      clientName: cleanName.slice(0, 100),
      role: String(role || '').trim().slice(0, 100),
      company: String(company || '').trim().slice(0, 100),
      project: String(project || '').trim().slice(0, 120),
      projectKey: String(projectKey || '').trim().slice(0, 120),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      message: cleanMessage.slice(0, 800),
      approved: false,
      createdAt: new Date().toISOString(),
    };

    const result = await col.insertOne(doc);
    res.status(201).json({ ok: true, id: result.insertedId });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.patch('/api/reviews', async (req, res) => {
  try {
    const portfolioCol = await getPortfolioCollection();
    const expectedPin = await getStoredPin(portfolioCol);
    if (req.headers['x-admin-pin'] !== expectedPin) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
    const { id, approved } = req.body || {};
    if (!id) return res.status(400).json({ ok: false, error: 'Missing review id.' });

    const col = await getReviewsCollection();
    await col.updateOne(
      { _id: new ObjectId(String(id)) },
      { $set: { approved: Boolean(approved) } }
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/reviews', async (req, res) => {
  try {
    const portfolioCol = await getPortfolioCollection();
    const expectedPin = await getStoredPin(portfolioCol);
    if (req.headers['x-admin-pin'] !== expectedPin) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
    const { id } = req.body || {};
    if (!id) return res.status(400).json({ ok: false, error: 'Missing review id.' });

    const col = await getReviewsCollection();
    await col.deleteOne({ _id: new ObjectId(String(id)) });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put('/api/admin/pin', async (req, res) => {
  try {
    const col = await getPortfolioCollection();
    const expectedPin = await getStoredPin(col);
    const providedPin = req.headers['x-admin-pin'];

    if (!providedPin || providedPin !== expectedPin) {
      return res.status(401).json({ ok: false, error: 'Unauthorized: invalid current PIN.' });
    }

    const newPin = String(req.body?.newPin || '').trim();
    if (newPin.length < 4) {
      return res.status(400).json({ ok: false, error: 'PIN must be at least 4 characters.' });
    }

    await col.updateOne(
      { _id: 'admin_config' },
      { $set: { pin: newPin, updatedAt: new Date().toISOString() } },
      { upsert: true }
    );

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Serve built frontend in production with fast image/asset caching
const distDir = path.join(ROOT_DIR, 'dist');
app.use(
  '/images',
  express.static(path.join(distDir, 'images'), { maxAge: '7d', immutable: false })
);
app.use(express.static(distDir, { maxAge: '1h' }));
app.get(/^(?!\/api).*/, (_req, res, next) => {
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) next();
  });
});

app.listen(PORT, () => {
  console.log(`Portfolio API server running on http://localhost:${PORT}`);
});
