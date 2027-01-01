import { getPortfolioCollection } from '../lib/mongodb.js';

export default async function handler(_req, res) {
  try {
    const col = await getPortfolioCollection();
    const doc = await col.findOne({ _id: 'cv_file' });
    if (!doc?.dataUrl) {
      res.writeHead(302, { Location: '/images/Kavindu%20Rishan%20Modarage%20CV.pdf' });
      return res.end();
    }
    const base64 = doc.dataUrl.split(',')[1];
    const buffer = Buffer.from(base64, 'base64');
    const fileName = doc.fileName || 'Kavindu_Rishan_Modarage_CV.pdf';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
