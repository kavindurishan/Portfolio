import { getPortfolioCollection } from '../lib/mongodb.js';

const DEFAULT_ADMIN_PIN = process.env.ADMIN_PIN || 'kr06abcd@';

async function getStoredPin(collection) {
  const cfg = await collection.findOne({ _id: 'admin_config' });
  return cfg?.pin || DEFAULT_ADMIN_PIN;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const col = await getPortfolioCollection();

    if (req.method === 'GET') {
      const doc = await col.findOne({ _id: 'main' });
      res.setHeader('Cache-Control', 'no-cache');
      return res.status(200).json({
        ok: true,
        data: doc?.data || null,
        updatedAt: doc?.updatedAt || null,
      });
    }

    if (req.method === 'PUT') {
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

      return res.status(200).json({ ok: true, updatedAt, cvUrl: payload.profile?.cvUrl });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
