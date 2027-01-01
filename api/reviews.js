import { ObjectId } from 'mongodb';
import { getPortfolioCollection, getReviewsCollection } from '../lib/mongodb.js';

const DEFAULT_ADMIN_PIN = process.env.ADMIN_PIN || 'kr06abcd@';

async function getStoredPin() {
  const col = await getPortfolioCollection();
  const cfg = await col.findOne({ _id: 'admin_config' });
  return cfg?.pin || DEFAULT_ADMIN_PIN;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const col = await getReviewsCollection();

    if (req.method === 'GET') {
      const wantAll = req.query?.all === '1';
      if (wantAll) {
        const expectedPin = await getStoredPin();
        if (req.headers['x-admin-pin'] !== expectedPin) {
          return res.status(401).json({ ok: false, error: 'Unauthorized' });
        }
        const items = await col.find({}).sort({ createdAt: -1 }).toArray();
        return res.status(200).json({ ok: true, reviews: items });
      }

      const items = await col.find({ approved: true }).sort({ createdAt: -1 }).toArray();
      res.setHeader('Cache-Control', 'no-cache');
      return res.status(200).json({ ok: true, reviews: items });
    }

    if (req.method === 'POST') {
      const { clientName, role, company, project, projectKey, rating, message } = req.body || {};
      const cleanName = String(clientName || '').trim();
      const cleanMessage = String(message || '').trim();

      if (!cleanName || !cleanMessage) {
        return res.status(400).json({ ok: false, error: 'Name and review message are required.' });
      }

      const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
      const doc = {
        clientName: cleanName.slice(0, 100),
        role: String(role || '').trim().slice(0, 100),
        company: String(company || '').trim().slice(0, 100),
        project: String(project || '').trim().slice(0, 120),
        projectKey: String(projectKey || '').trim().slice(0, 120),
        rating: safeRating,
        message: cleanMessage.slice(0, 800),
        approved: false,
        createdAt: new Date().toISOString(),
      };

      const result = await col.insertOne(doc);
      return res.status(201).json({ ok: true, id: result.insertedId });
    }

    if (req.method === 'PATCH') {
      const expectedPin = await getStoredPin();
      if (req.headers['x-admin-pin'] !== expectedPin) {
        return res.status(401).json({ ok: false, error: 'Unauthorized' });
      }
      const { id, approved } = req.body || {};
      if (!id) return res.status(400).json({ ok: false, error: 'Missing review id.' });

      await col.updateOne(
        { _id: new ObjectId(String(id)) },
        { $set: { approved: Boolean(approved) } }
      );
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const expectedPin = await getStoredPin();
      if (req.headers['x-admin-pin'] !== expectedPin) {
        return res.status(401).json({ ok: false, error: 'Unauthorized' });
      }
      const { id } = req.body || {};
      if (!id) return res.status(400).json({ ok: false, error: 'Missing review id.' });

      await col.deleteOne({ _id: new ObjectId(String(id)) });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
