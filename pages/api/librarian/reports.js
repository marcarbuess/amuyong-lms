import { dbConnect } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();

  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Librarian') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const Book = mongoose.models.Book || mongoose.model('Book', new mongoose.Schema({
    title: String, author: String, total_quantity: Number, available_quantity: Number
  }));
  const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({
    book_id: mongoose.Schema.Types.ObjectId, 
    user_id: mongoose.Schema.Types.ObjectId, 
    status: String, 
    borrow_date: String, 
    due_date: String,
    return_date: String,
    student_name: String, 
    copy_number: Number, 
    borrower_type: String
  }));
  const VisitorLog = mongoose.models.VisitorLog || mongoose.model('VisitorLog', new mongoose.Schema({
    log_date: String
  }));

  const { report } = req.query;

  try {
    if (report === 'analytics') {
      // 1. Last 7 Days Chart Data
      const week = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const label = d.toLocaleDateString('en-US', { weekday: 'short' });
        week.push({ date: dateStr, label, b: 0, v: 0 });
      }

      const borrowingsLast7 = await Borrowing.aggregate([
        { $match: { borrow_date: { $gte: week[0].date } } },
        { $group: { _id: '$borrow_date', count: { $sum: 1 } } }
      ]);
      borrowingsLast7.forEach(b => {
        const day = week.find(w => w.date === b._id);
        if (day) day.b = b.count;
      });

      const visitorsLast7 = await VisitorLog.aggregate([
        { $match: { log_date: { $gte: week[0].date } } },
        { $group: { _id: '$log_date', count: { $sum: 1 } } }
      ]);
      visitorsLast7.forEach(v => {
        const day = week.find(w => w.date === v._id);
        if (day) day.v = v.count;
      });

      const weekMax = Math.max(1, ...week.map(w => Math.max(w.b, w.v)));

      // 2. Top 5 Most Borrowed Books
      const topBooks = await Borrowing.aggregate([
        { $group: { _id: '$book_id', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
        { $unwind: '$book' },
        { $project: { title: '$book.title', count: 1 } }
      ]);

      // 3. Top 5 Students
      const topStudents = await Borrowing.aggregate([
        { $match: { borrower_type: 'Student', student_name: { $exists: true, $ne: '' } } },
        { $group: { _id: '$student_name', total_borrowed: { $sum: 1 } } },
        { $sort: { total_borrowed: -1 } },
        { $limit: 5 }
      ]);

      return res.status(200).json({ week, weekMax, topBooks, topStudents });
    } 
    
    if (report === 'borrowing') {
      const records = await Borrowing.aggregate([
        { $sort: { borrow_date: -1 } },
        { $limit: 100 },
        { $lookup: { from: 'books', localField: 'book_id', foreignField: '_id', as: 'book' } },
        { $unwind: '$book' },
        { $lookup: { from: 'users', localField: 'user_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        {
          $project: {
            _id: 1, 
            title: '$book.title', 
            copy_number: 1, 
            student_name: 1, 
            teacher_name: '$user.fullname',
            advisory: { $concat: ['$user.advisory_grade', ' - ', '$user.advisory_section'] },
            borrow_date: 1, 
            due_date: 1, 
            status: 1, 
            borrower_type: 1
          }
        }
      ]);
      return res.status(200).json({ records });
    }

    if (report === 'books') {
      const books = await Book.aggregate([
        { $sort: { title: 1 } },
        { $lookup: { from: 'categories', localField: 'category_id', foreignField: '_id', as: 'category' } },
        { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
        { $project: { title: 1, author: 1, total_quantity: 1, available_quantity: 1, category_name: { $ifNull: ['$category.category_name', 'Uncategorized'] } } }
      ]);
      return res.status(200).json({ records: books });
    }

    return res.status(400).json({ error: 'Invalid report type' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}