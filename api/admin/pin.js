import { getPortfolioCollection } from '../../lib/mongodb.js';

const DEFAULT_ADMIN_PIN = process.env.ADMIN_PIN || 'kr06abcd@';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'PUT') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const col = await getPortfolioCollection();
    const cfg = await col.findOne({ _id: 'admin_config' });
    const expectedPin = cfg?.pin || DEFAULT_ADMIN_PIN;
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

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
