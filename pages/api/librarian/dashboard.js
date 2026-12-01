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
    book_id: mongoose.Schema.Types.ObjectId, user_id: mongoose.Schema.Types.ObjectId, status: String, borrow_date: String, due_date: String, student_name: String, borrower_type: String
  }));
  const VisitorLog = mongoose.models.VisitorLog || mongoose.model('VisitorLog', new mongoose.Schema({
    log_date: String, purpose: String, time_out: String
  }));

  try {
    // 1. Books Stats
    const totalBooksAggr = await Book.aggregate([{ $group: { _id: null, total: { $sum: '$total_quantity' } } }]);
    const availableBooksAggr = await Book.aggregate([{ $group: { _id: null, total: { $sum: '$available_quantity' } } }]);
    const totalBooks = totalBooksAggr[0]?.total || 0;
    const availableBooks = availableBooksAggr[0]?.total || 0;
    const onLoan = totalBooks - availableBooks;

    // 2. Borrowings
    const activeBorrowings = await Borrowing.countDocuments({ status: 'Borrowed' });
    const today = new Date().toISOString().split('T')[0];
    const overdue = await Borrowing.countDocuments({ status: 'Borrowed', due_date: { $lt: today } });
    const borrowedToday = await Borrowing.countDocuments({ borrow_date: today });

    // 3. Visitors
    const visitorsToday = await VisitorLog.countDocuments({ log_date: today });
    const insideNow = await VisitorLog.countDocuments({ 
      log_date: today, 
      $or: [{ time_out: null }, { time_out: '' }]
    });

    // 4. Most Borrowed Book (Safe check)
    let mostBorrowed = { title: 'None yet', count: 0 };
    const mostBorrowedAggr = await Borrowing.aggregate([
      { $group: { _id: '$book_id', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    if (mostBorrowedAggr.length > 0) {
      const book = await Book.findById(mostBorrowedAggr[0]._id);
      if (book) mostBorrowed = { title: book.title, count: mostBorrowedAggr[0].count };
    }

    // 5. Top Students (Safe check)
    const topStudents = await Borrowing.aggregate([
      { $match: { borrower_type: 'Student', student_name: { $exists: true, $ne: '' } } },
      { $group: { _id: '$student_name', total_borrowed: { $sum: 1 } } },
      { $sort: { total_borrowed: -1 } },
      { $limit: 3 }
    ]);

    // 6. Last 7 Days Chart Data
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

    res.status(200).json({
      user: decoded,
      stats: {
        totalBooks, availableBooks, onLoan, activeBorrowings, overdue, borrowedToday,
        visitorsToday, insideNow, mostBorrowed, topStudents, week, weekMax
      }
    });

  } catch (error) {
    console.error("Dashboard API Error:", error);
    // Return 0s if there's a crash so the UI doesn't hang
    res.status(200).json({
      user: decoded,
      stats: {
        totalBooks: 0, availableBooks: 0, onLoan: 0, activeBorrowings: 0, overdue: 0, borrowedToday: 0,
        visitorsToday: 0, insideNow: 0, mostBorrowed: { title: 'None yet', count: 0 }, topStudents: [], week: [], weekMax: 1
      }
    });
  }
}