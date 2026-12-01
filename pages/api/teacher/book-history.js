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
    return_date: String,
    student_name: String, 
    copy_number: Number, 
    borrower_type: String
  }));

  const { filter, search, search_date } = req.query;
  const teacher_id = decoded.userId;

  try {
    let matchStage = { user_id: new mongoose.Types.ObjectId(teacher_id) };

    // Filter by Type (My Books vs Students Books)
    if (filter === 'general') {
      matchStage.$or = [{ student_name: null }, { student_name: '' }];
    } else {
      matchStage.student_name = { $exists: true, $ne: '' };
    }

    // Search by text
    if (search) {
      // Note: Since we are aggregating, text search on joined fields requires matching after lookup
      // For simplicity, we will do the text search on the books lookup stage
    }

    // Filter by Date
    if (search_date) {
      matchStage.$or = [
        { borrow_date: search_date },
        { return_date: search_date }
      ];
    }

    const pipeline = [
      { $match: matchStage },
      { $sort: { borrow_date: -1 } },
      { $lookup: { from: 'books', localField: 'book_id', foreignField: '_id', as: 'book' } },
      { $unwind: '$book' },
      { $lookup: { from: 'categories', localField: 'book.category_id', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } }
    ];

    // If there is a text search, filter the results after the lookup
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      pipeline.push({
        $match: {
          $or: [
            { student_name: searchRegex },
            { 'book.title': searchRegex },
            { 'category.category_name': searchRegex }
          ]
        }
      });
    }

    pipeline.push({
      $project: {
        _id: 1,
        student_name: 1,
        title: '$book.title',
        category_name: { $ifNull: ['$category.category_name', ''] },
        copy_number: 1,
        borrow_date: 1,
        due_date: 1,
        log_date: { $ifNull: ['$return_date', '$borrow_date'] },
        status: 1
      }
    });

    const records = await Borrowing.aggregate(pipeline);

    return res.status(200).json({ records });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}