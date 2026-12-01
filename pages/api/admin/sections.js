import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

const SectionSchema = new mongoose.Schema({
  grade_level: { type: String, required: true },
  section_name: { type: String, required: true }
});
const Section = mongoose.models.Section || mongoose.model('Section', SectionSchema);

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

  // GET: Fetch all sections
  if (req.method === 'GET') {
    try {
      const sections = await Section.find().sort({ grade_level: 1, section_name: 1 });
      return res.status(200).json(sections);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST: Add a new section
  if (req.method === 'POST') {
    const { grade_level, section_name } = req.body;
    if (!grade_level || !section_name) return res.status(400).json({ error: 'All fields required' });

    try {
      const formattedName = section_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
      
      const existing = await Section.findOne({ grade_level, section_name: formattedName });
      if (existing) return res.status(400).json({ error: 'This section already exists in ' + grade_level });

      const newSection = await Section.create({ grade_level, section_name: formattedName });
      await AuditLog.create({ user_id: decoded.userId, action: `Added section: ${grade_level} - ${formattedName}` });

      return res.status(201).json({ message: 'Section added!', section: newSection });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // PUT: Update a section
  if (req.method === 'PUT') {
    const { id, grade_level, section_name } = req.body;
    if (!id || !grade_level || !section_name) return res.status(400).json({ error: 'All fields required' });

    try {
      const oldSection = await Section.findById(id);
      if (!oldSection) return res.status(404).json({ error: 'Section not found' });

      const formattedName = section_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

      // Update the section
      await Section.findByIdAndUpdate(id, { grade_level, section_name: formattedName });

      // Update any teachers assigned to the old section name
      await User.updateMany(
        { advisory_grade: oldSection.grade_level, advisory_section: oldSection.section_name },
        { advisory_grade: grade_level, advisory_section: formattedName }
      );

      await AuditLog.create({ user_id: decoded.userId, action: `Updated section: ${oldSection.grade_level} - ${oldSection.section_name} → ${grade_level} - ${formattedName}` });

      return res.status(200).json({ message: 'Section updated!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // DELETE: Remove a section
  if (req.method === 'DELETE') {
    const { id } = req.query;
    
    try {
      const section = await Section.findById(id);
      if (!section) return res.status(404).json({ error: 'Section not found' });

      // Check if a teacher is assigned to this section
      const teacherCount = await User.countDocuments({ 
        advisory_grade: section.grade_level, 
        advisory_section: section.section_name 
      });
      
      if (teacherCount > 0) {
        return res.status(400).json({ error: 'Cannot delete — a teacher is assigned to this section.' });
      }

      await Section.findByIdAndDelete(id);
      await AuditLog.create({ user_id: decoded.userId, action: `Deleted section: ${section.grade_level} - ${section.section_name}` });

      return res.status(200).json({ message: 'Section deleted!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}