import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();

  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Librarian') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const Book = mongoose.models.Book || mongoose.model('Book', new mongoose.Schema({
    title: String, available_quantity: Number
  }));
  const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({
    user_id: mongoose.Schema.Types.ObjectId, 
    book_id: mongoose.Schema.Types.ObjectId, 
    status: String, 
    student_name: String, 
    copy_number: Number, 
    borrower_type: String
  }));

  // GET: Fetch active borrowings based on type (teacher or student)
  if (req.method === 'GET') {
    const { type } = req.query;
    const borrower_type = type === 'teacher' ? 'Teacher' : 'Student';

    try {
      const records = await Borrowing.aggregate([
        { $match: { status: 'Borrowed', borrower_type: borrower_type } },
        { $sort: { borrow_date: 1, copy_number: 1 } }, // Oldest first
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
            borrower_type: 1
          }
        }
      ]);

      return res.status(200).json(records);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST: Process a return
  if (req.method === 'POST') {
    const { borrow_id, book_id } = req.body;

    try {
      // 1. Update the borrowing record
      const borrowRecord = await Borrowing.findById(borrow_id);
      if (!borrowRecord) return res.status(404).json({ error: 'Record not found' });
      
      borrowRecord.status = 'Returned';
      borrowRecord.return_date = new Date().toISOString().split('T')[0];
      await borrowRecord.save();

      // 2. Increase the book's available quantity
      await Book.findByIdAndUpdate(book_id, { $inc: { available_quantity: 1 } });

      return res.status(200).json({ message: 'Book copy returned successfully!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}