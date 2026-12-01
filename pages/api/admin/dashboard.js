import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();

  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Admin') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const Book = mongoose.models.Book || mongoose.model('Book', new mongoose.Schema({
    title: String, author: String, isbn: String, category_id: mongoose.Schema.Types.ObjectId, total_quantity: Number, available_quantity: Number
  }));
  const Category = mongoose.models.Category || mongoose.model('Category', new mongoose.Schema({ category_name: String }));
  const Section = mongoose.models.Section || mongoose.model('Section', new mongoose.Schema({ grade_level: String, section_name: String }));
  const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({
    book_id: mongoose.Schema.Types.ObjectId, user_id: mongoose.Schema.Types.ObjectId, status: String, borrow_date: String, due_date: String
  }));
  const VisitorLog = mongoose.models.VisitorLog || mongoose.model('VisitorLog', new mongoose.Schema({ log_date: String }));

  try {
    const bookFilter = { $nor: [{ author: 'Unknown', total_quantity: 1, available_quantity: 0 }] };
    const totalBooksAggr = await Book.aggregate([{ $match: bookFilter }, { $group: { _id: null, total: { $sum: '$total_quantity' } } }]);
    const availableBooksAggr = await Book.aggregate([{ $match: bookFilter }, { $group: { _id: null, total: { $sum: '$available_quantity' } } }]);
    
    const totalBooks = totalBooksAggr[0]?.total || 0;
    const availableBooks = availableBooksAggr[0]?.total || 0;

    const totalUsers = await User.countDocuments({ role: { $ne: 'Admin' } });
    const totalSections = await Section.countDocuments();
    const totalCategories = await Category.countDocuments();
    const activeBorrowings = await Borrowing.countDocuments({ status: 'Borrowed' });

    const mostBorrowedAggr = await Borrowing.aggregate([
      { $group: { _id: '$book_id', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);

    let mostBorrowed = { title: 'None yet', count: 0 };
    if (mostBorrowedAggr.length > 0) {
      const book = await Book.findById(mostBorrowedAggr[0]._id);
      if (book) mostBorrowed = { title: book.title, count: mostBorrowedAggr[0].count };
    }

    // Last 7 Days Chart Data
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
        totalBooks, availableBooks, totalUsers, activeBorrowings, totalCategories, totalSections, mostBorrowed,
        week, weekMax
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
}