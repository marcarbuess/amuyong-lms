import { dbConnect } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

// Define the Category model if it doesn't exist
const CategorySchema = new mongoose.Schema({
  category_name: { type: String, required: true, unique: true }
});
const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);

// We also need Book to count how many books are in a category
const BookSchema = new mongoose.Schema({ category_id: mongoose.Schema.Types.ObjectId });
const Book = mongoose.models.Book || mongoose.model('Book', BookSchema);

// We need AuditLog for tracking actions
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

  // GET: Fetch all categories
  if (req.method === 'GET') {
    try {
      const categories = await Category.aggregate([
        {
          $lookup: {
            from: 'books',
            localField: '_id',
            foreignField: 'category_id',
            as: 'books'
          }
        },
        {
          $project: {
            category_name: 1,
            book_count: { $size: '$books' }
          }
        },
        { $sort: { category_name: 1 } }
      ]);
      return res.status(200).json(categories);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST: Add a new category
  if (req.method === 'POST') {
    const { category_name } = req.body;
    if (!category_name) return res.status(400).json({ error: 'Name is required' });

    try {
      // Capitalize words just like your PHP code did
      const formattedName = category_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
      
      const existing = await Category.findOne({ category_name: formattedName });
      if (existing) return res.status(400).json({ error: 'Category already exists!' });

      const newCategory = await Category.create({ category_name: formattedName });
      
      // Log action
      await AuditLog.create({ user_id: decoded.userId, action: `Added category: ${formattedName}` });

      return res.status(201).json({ message: 'Category added!', category: newCategory });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // DELETE: Remove a category
  if (req.method === 'DELETE') {
    const { id } = req.query;
    
    try {
      // Check if books are assigned to this category
      const bookCount = await Book.countDocuments({ category_id: id });
      if (bookCount > 0) {
        return res.status(400).json({ error: 'Cannot delete — books are assigned to this category.' });
      }

      const cat = await Category.findById(id);
      if (!cat) return res.status(404).json({ error: 'Category not found' });

      await Category.findByIdAndDelete(id);
      
      // Log action
      await AuditLog.create({ user_id: decoded.userId, action: `Deleted category: ${cat.category_name}` });

      return res.status(200).json({ message: 'Category deleted!' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}