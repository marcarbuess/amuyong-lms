import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();

  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Teacher') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const teacher_id = decoded.userId;

  const Book = mongoose.models.Book || mongoose.model('Book', new mongoose.Schema({ title: String }));
  const AdvisoryLog = mongoose.models.AdvisoryLog || mongoose.model('AdvisoryLog', new mongoose.Schema({
    teacher_id: mongoose.Schema.Types.ObjectId,
    student_name: String,
    grade: String,
    section: String,
    book_id: mongoose.Schema.Types.ObjectId,
    custom_book_title: String,
    time_in: String,
    log_date: String
  }));

  // GET: Fetch books, years, or students
  if (req.method === 'GET') {
    const { action, date } = req.query;

    try {
      if (action === 'books') {
        const books = await Book.find().sort({ title: 1 });
        return res.status(200).json(books);
      }

      if (action === 'years') {
        const logs = await AdvisoryLog.find({ teacher_id }).select('log_date');
        const years = [...new Set(logs.map(l => l.log_date.split('-')[0]))].sort((a, b) => b - a);
        if (!years.includes(new Date().getFullYear().toString())) {
          years.unshift(new Date().getFullYear().toString());
        }
        return res.status(200).json(years);
      }

      if (action === 'students') {
        const targetDate = date || new Date().toISOString().split('T')[0];
        
        // Find students who have been logged before by this teacher, but NOT on the target date
        const allLoggedStudents = await AdvisoryLog.distinct('student_name', { teacher_id });
        const studentsToday = await AdvisoryLog.distinct('student_name', { teacher_id, log_date: targetDate });
        
        const missingStudents = allLoggedStudents.filter(s => !studentsToday.includes(s));
        return res.status(200).json(missingStudents);
      }

      if (action === 'daily_logs') {
        const logs = await AdvisoryLog.aggregate([
          { $match: { teacher_id: new mongoose.Types.ObjectId(teacher_id), log_date: date } },
          { $lookup: { from: 'books', localField: 'book_id', foreignField: '_id', as: 'book' } },
          { $unwind: { path: '$book', preserveNullAndEmptyArrays: true } },
          { $project: { 
            _id: 1, student_name: 1, grade: 1, section: 1, book_id: 1, custom_book_title: 1, 
            book_title: '$book.title', time_in: 1 
          }},
          { $sort: { student_name: 1 } }
        ]);
        
        // Format time
        logs.forEach(l => {
          if (l.time_in) {
            const [h, m] = l.time_in.split(':');
            const ampm = parseInt(h) >= 12 ? 'PM' : 'AM';
            l.time_in_formatted = `${parseInt(h) % 12 || 12}:${m} ${ampm}`;
          }
        });

        return res.status(200).json(logs);
      }

      return res.status(400).json({ error: 'Invalid action' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST: Save logs, Edit record, or Delete records
  if (req.method === 'POST') {
    const { action, payload } = req.body;

    try {
      if (action === 'save_logs') {
        const { students, log_date, time_in } = payload;
        let successCount = 0;

        for (const s of students) {
          if (!s.name.trim()) continue;
          
          const formattedName = s.name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
          
          // Skip duplicates
          const exists = await AdvisoryLog.findOne({ teacher_id, student_name: formattedName, log_date });
          if (exists) continue;

          let final_book_id = null;
          let custom_title = null;

          if (s.book_id === 'custom' && s.custom_book) {
            custom_title = s.custom_book.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
          } else if (s.book_id && s.book_id !== '0') {
            final_book_id = s.book_id;
          }

          await AdvisoryLog.create({
            teacher_id,
            student_name: formattedName,
            grade: decoded.advisory_grade,
            section: decoded.advisory_section,
            book_id: final_book_id,
            custom_book_title: custom_title,
            time_in,
            log_date
          });
          successCount++;
        }

        return res.status(200).json({ message: `Successfully logged ${successCount} student(s).` });
      }

      if (action === 'edit_log') {
        const { log_id, student_name, book_id, custom_book_title } = payload;
        
        const updateData = {
          student_name: student_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
          book_id: (book_id === '0' || !book_id) ? null : book_id,
          custom_book_title: custom_book_title || null
        };

        await AdvisoryLog.findOneAndUpdate({ _id: log_id, teacher_id }, updateData);
        return res.status(200).json({ message: 'Record updated successfully.' });
      }

      if (action === 'delete_logs') {
        const { log_ids } = payload;
        await AdvisoryLog.deleteMany({ _id: { $in: log_ids }, teacher_id });
        return res.status(200).json({ message: 'Selected records deleted successfully.' });
      }

    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}