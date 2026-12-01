import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

const Book = mongoose.models.Book || mongoose.model('Book', new mongoose.Schema({
  title: String, author: String, isbn: String, category_id: mongoose.Schema.Types.ObjectId, total_quantity: Number, available_quantity: Number
}));
const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({
  book_id: mongoose.Schema.Types.ObjectId, user_id: mongoose.Schema.Types.ObjectId, status: String, borrow_date: String, due_date: String, return_date: String, student_name: String, copy_number: Number, borrower_type: String
}));

export default async function handler(req, res) {
  await dbConnect();
  
  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Admin') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { type, date_from, date_to } = req.query;

  try {
    if (type === 'borrowing') {
      let matchStage = {};
      if (date_from && date_to) {
        matchStage.borrow_date = { $gte: date_from, $lte: date_to };
      } else if (date_from) {
        matchStage.borrow_date = { $gte: date_from };
      } else if (date_to) {
        matchStage.borrow_date = { $lte: date_to };
      }

      const records = await Borrowing.aggregate([
        { $match: matchStage },
        { $sort: { borrow_date: -1 } },
        { $limit: 100 },
        { $lookup: { from: 'books', localField: 'book_id', foreignField: '_id', as: 'book' } },
        { $unwind: '$book' },
        { $lookup: { from: 'users', localField: 'user_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        {
          $project: {
            _id: 1, title: '$book.title', copy_number: 1, student_name: 1, teacher_name: '$user.fullname',
            advisory: { $concat: ['$user.advisory_grade', ' - ', '$user.advisory_section'] },
            borrow_date: 1, due_date: 1, return_date: 1, status: 1, borrower_type: 1
          }
        }
      ]);

      const today = new Date().toISOString().split('T')[0];
      const active = await Borrowing.countDocuments({ status: 'Borrowed' });
      const returned = await Borrowing.countDocuments({ status: 'Returned' });
      const overdue = await Borrowing.countDocuments({ status: 'Borrowed', due_date: { $lt: today } });
      const total = await Borrowing.countDocuments();

      return res.status(200).json({ records, summary: { active, returned, overdue, total } });
    } 
    
    if (type === 'inventory') {
      const records = await Book.aggregate([
        { $sort: { title: 1 } },
        { $lookup: { from: 'categories', localField: 'category_id', foreignField: '_id', as: 'category' } },
        { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            title: 1, author: 1, isbn: 1, total_quantity: 1, available_quantity: 1,
            category_name: { $ifNull: ['$category.category_name', 'Uncategorized'] }
          }
        }
      ]);

      const totalCopies = records.reduce((sum, b) => sum + b.total_quantity, 0);
      const availableCopies = records.reduce((sum, b) => sum + b.available_quantity, 0);
      const borrowedCopies = totalCopies - availableCopies;

      return res.status(200).json({ records, summary: { totalCopies, availableCopies, borrowedCopies, titles: records.length } });
    } 
    
    if (type === 'users') {
      const records = await User.find({ role: { $ne: 'Admin' } }).sort({ role: 1, fullname: 1 });
      const librarians = records.filter(u => u.role === 'Librarian').length;
      const teachers = records.filter(u => u.role === 'Teacher').length;

      return res.status(200).json({ records, summary: { librarians, teachers, total: records.length } });
    }

    return res.status(400).json({ error: 'Invalid report type' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}