import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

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

  // GET: Fetch all users (excluding Admin)
  if (req.method === 'GET') {
    try {
      const users = await User.find({ role: { $ne: 'Admin' } }).sort({ role: 1, fullname: 1 });
      return res.status(200).json(users);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST: Add a new user
  if (req.method === 'POST') {
    const { fullname, username, password, role, advisory_grade, advisory_section } = req.body;
    
    if (!fullname || !username || !password || !role) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      const existing = await User.findOne({ username });
      if (existing) return res.status(400).json({ error: 'Username already exists' });

      const hashedPassword = await bcrypt.hash(password, 10);
      
      const newUser = await User.create({
        fullname: fullname.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
        username,
        password: hashedPassword,
        role,
        advisory_grade: role === 'Teacher' ? advisory_grade : null,
        advisory_section: role === 'Teacher' ? advisory_section : null,
        status: 'Active'
      });

      await AuditLog.create({ user_id: decoded.userId, action: `Created new ${role}: ${newUser.fullname}` });

      return res.status(201).json({ message: 'User added!', user: newUser });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // PUT: Update an existing user
  if (req.method === 'PUT') {
    const { id, fullname, username, password, role, advisory_grade, advisory_section } = req.body;
    
    try {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      const updateData = {
        fullname: fullname.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
        username,
        role,
        advisory_grade: role === 'Teacher' ? advisory_grade : null,
        advisory_section: role === 'Teacher' ? advisory_section : null,
      };

      if (password && password.trim() !== '') {
        updateData.password = await bcrypt.hash(password, 10);
      }

      await User.findByIdAndUpdate(id, updateData);
      await AuditLog.create({ user_id: decoded.userId, action: `Updated user: ${updateData.fullname}` });

      return res.status(200).json({ message: 'User updated!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // DELETE: Remove a user
  if (req.method === 'DELETE') {
    const { id } = req.query;
    
    try {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      // Check if user has active borrowings (Optional: you can uncomment this if you want to prevent deletion)
      // const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({ user_id: mongoose.Schema.Types.ObjectId, status: String }));
      // const active = await Borrowing.countDocuments({ user_id: id, status: 'Borrowed' });
      // if (active > 0) return res.status(400).json({ error: `Cannot delete — user has ${active} active borrowing(s).` });

      await User.findByIdAndDelete(id);
      await AuditLog.create({ user_id: decoded.userId, action: `Deleted user: ${user.fullname} (${user.role})` });

      return res.status(200).json({ message: 'User deleted!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}