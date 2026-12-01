import { dbConnect } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();

  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Librarian') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const VisitorLog = mongoose.models.VisitorLog || mongoose.model('VisitorLog', new mongoose.Schema({
    visitor_name: { type: String, required: true },
    purpose: { type: String, required: true },
    time_in: { type: String, required: true },
    time_out: { type: String, default: null },
    log_date: { type: String, required: true }
  }));

  const today = new Date().toISOString().split('T')[0];

  // GET: Fetch logs for a specific date
  if (req.method === 'GET') {
    const { date } = req.query;
    const searchDate = date || today;

    try {
      const logs = await VisitorLog.find({ log_date: searchDate }).sort({ time_in: -1 });
      return res.status(200).json(logs);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST: Log a new visitor
  if (req.method === 'POST') {
    const { visitor_name, purpose } = req.body;
    if (!visitor_name || !purpose) return res.status(400).json({ error: 'Name and purpose are required' });

    try {
      const time_in = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      const newLog = await VisitorLog.create({
        visitor_name: visitor_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
        purpose,
        time_in,
        log_date: today
      });

      return res.status(201).json({ message: 'Visitor logged successfully!', log: newLog });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // PUT: Log a visitor out (Time Out)
  if (req.method === 'PUT') {
    const { id } = req.body;

    try {
      const time_out = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      await VisitorLog.findByIdAndUpdate(id, { time_out });
      return res.status(200).json({ message: 'Visitor checked out!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}