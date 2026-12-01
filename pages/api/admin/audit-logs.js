import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema({
  user_id: mongoose.Schema.Types.ObjectId,
  action: String,
  log_time: { type: Date, default: Date.now }
});
const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);

export default async function handler(req, res) {
  await dbConnect();
  
  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Admin') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      // Fetch the last 100 logs and populate the user details
      const logs = await AuditLog.aggregate([
        { $sort: { log_time: -1 } },
        { $limit: 100 },
        {
          $lookup: {
            from: 'users',
            localField: 'user_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        {
          $unwind: { path: '$user', preserveNullAndEmptyArrays: true }
        },
        {
          $project: {
            _id: 1,
            action: 1,
            log_time: 1,
            fullname: { $ifNull: ['$user.fullname', 'System'] },
            role: { $ifNull: ['$user.role', '—'] }
          }
        }
      ]);
      
      return res.status(200).json(logs);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}