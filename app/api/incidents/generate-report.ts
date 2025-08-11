import { NextApiRequest, NextApiResponse } from 'next';
import { generateGoogleReport } from '@/lib/googleSheets';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { incidentName, data } = req.body;
    if (!incidentName || !data) {
      return res.status(400).json({ error: 'Missing incidentName or data' });
    }
    const sheetUrl = await generateGoogleReport(incidentName, data);
    return res.status(200).json({ url: sheetUrl });
  } catch (error) {
    console.error('Google Sheets report error:', error);
    return res.status(500).json({ error: 'Failed to generate report' });
  }
}
