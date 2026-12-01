import { dbConnect } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();

  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Teacher') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({
    user_id: mongoose.Schema.Types.ObjectId, 
    book_id: mongoose.Schema.Types.ObjectId, 
    status: String, 
    borrow_date: String, 
    due_date: String, 
    student_name: String, 
    copy_number: Number
  }));
  const Book = mongoose.models.Book || mongoose.model('Book', new mongoose.Schema({
    title: String
  }));
  const AdvisoryLog = mongoose.models.AdvisoryLog || mongoose.model('AdvisoryLog', new mongoose.Schema({
    teacher_id: mongoose.Schema.Types.ObjectId,
    student_name: String
  }));

  const teacher_id = decoded.userId;
  const today = new Date().toISOString().split('T')[0];

  try {
    // 1. KPIs
    const my_active = await Borrowing.countDocuments({ 
      user_id: teacher_id, status: 'Borrowed', 
      $or: [{ student_name: null }, { student_name: '' }] 
    });
    
    const student_active = await Borrowing.countDocuments({ 
      user_id: teacher_id, status: 'Borrowed', 
      student_name: { $exists: true, $ne: '' } 
    });
    
    const overdue = await Borrowing.countDocuments({ 
      user_id: teacher_id, status: 'Borrowed', due_date: { $lt: today } 
    });
    
    const advisory_students = await AdvisoryLog.distinct('student_name', { teacher_id }).then(names => names.length);

    // 2. Chart Data (Last 6 Months)
    const chart_labels = [];
    const chart_data = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month_start = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
      const month_end = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0];
      
      chart_labels.push(d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
      
      const count = await Borrowing.countDocuments({
        user_id: teacher_id,
        borrow_date: { $gte: month_start, $lte: month_end }
      });
      chart_data.push(count);
    }

    // 3. Top 3 Books
    const top_books = await Borrowing.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(teacher_id) } },
      { $group: { _id: '$book_id', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 3 },
      { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
      { $unwind: '$book' },
      { $project: { title: '$book.title', count: 1 } }
    ]);

    // 4. Recent Activity (Last 5)
    const recent = await Borrowing.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(teacher_id) } },
      { $sort: { borrow_date: -1, _id: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'books', localField: 'book_id', foreignField: '_id', as: 'book' } },
      { $unwind: '$book' },
      { $project: { 
        student_name: 1, title: '$book.title', copy_number: 1, borrow_date: 1, due_date: 1, status: 1 
      }}
    ]);

    res.status(200).json({
      user: decoded,
      stats: {
        my_active, student_active, overdue, advisory_students,
        chart_labels, chart_data, top_books, recent
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
}