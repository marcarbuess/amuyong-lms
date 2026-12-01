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
  const Category = mongoose.models.Category || mongoose.model('Category', new mongoose.Schema({
    category_name: String
  }));

  if (req.method === 'GET') {
    try {
      const categories = await Category.find().sort({ category_name: 1 });
      return res.status(200).json(categories);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'POST') {
    const { title, author, isbn, category_id, quantity } = req.body;

    if (!title || !author || !isbn || !category_id || !quantity) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    try {
      // Check for duplicate ISBN
      const existingBook = await Book.findOne({ isbn });
      if (existingBook) {
        return res.status(400).json({ error: 'A book with this ISBN already exists!' });
      }

      const newBook = await Book.create({
        title,
        author,
        isbn,
        category_id,
        total_quantity: parseInt(quantity),
        available_quantity: parseInt(quantity)
      });

      return res.status(201).json({ message: 'Book added successfully!', book: newBook });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}