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
    title: String, author: String, isbn: String, category_id: mongoose.Schema.Types.ObjectId, total_quantity: Number, available_quantity: Number
  }));
  const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({
    book_id: mongoose.Schema.Types.ObjectId, status: String
  }));

  // GET: Fetch all books
  if (req.method === 'GET') {
    try {
      const books = await Book.aggregate([
        // DEFENSIVE FILTER: hide teacher-origin books
        { $match: { $nor: [{ author: 'Unknown', total_quantity: 1, available_quantity: 0 }] } },
        { $sort: { title: 1 } },
        {
          $lookup: { from: 'categories', localField: 'category_id', foreignField: '_id', as: 'category' }
        },
        { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            title: 1, author: 1, isbn: 1, total_quantity: 1, available_quantity: 1,
            category_name: { $ifNull: ['$category.category_name', 'Uncategorized'] }
          }
        }
      ]);
      return res.status(200).json(books);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // PUT: Update a book
  if (req.method === 'PUT') {
    const { id, title, author, isbn, category_id, total_quantity, available_quantity } = req.body;
    try {
      await Book.findByIdAndUpdate(id, {
        title, author, isbn, category_id, 
        total_quantity: parseInt(total_quantity), 
        available_quantity: parseInt(available_quantity)
      });
      return res.status(200).json({ message: 'Book updated successfully!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // DELETE: Delete a book
  if (req.method === 'DELETE') {
    const { id } = req.query;
    try {
      // Check if book is currently borrowed
      const activeBorrowings = await Borrowing.countDocuments({ book_id: id, status: 'Borrowed' });
      if (activeBorrowings > 0) {
        return res.status(400).json({ error: 'Cannot delete book because it is currently borrowed.' });
      }

      await Book.findByIdAndDelete(id);
      return res.status(200).json({ message: 'Book deleted successfully!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}