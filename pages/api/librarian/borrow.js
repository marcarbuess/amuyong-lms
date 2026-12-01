import { dbConnect, User } from '../../../lib/database';
import { getUserFromToken } from '../../../lib/auth';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  await dbConnect();

  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'Librarian') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Define Models
  const Book = mongoose.models.Book || mongoose.model('Book', new mongoose.Schema({
    title: String, author: String, total_quantity: Number, available_quantity: Number
  }));
  const Borrowing = mongoose.models.Borrowing || mongoose.model('Borrowing', new mongoose.Schema({
    user_id: mongoose.Schema.Types.ObjectId, 
    book_id: mongoose.Schema.Types.ObjectId, 
    borrow_date: String, 
    due_date: String, 
    status: String, 
    student_name: String, 
    copy_number: Number, 
    borrower_type: String
  }));
  const AdvisoryLog = mongoose.models.AdvisoryLog || mongoose.model('AdvisoryLog', new mongoose.Schema({
    teacher_id: mongoose.Schema.Types.ObjectId,
    student_name: String,
    grade: String,
    section: String,
    book_id: mongoose.Schema.Types.ObjectId,
    time_in: String,
    log_date: String
  }));

  // GET: Fetch teachers and available books for the form
  if (req.method === 'GET') {
    try {
      const teachers = await User.find({ role: 'Teacher', status: 'Active' }).sort({ fullname: 1 });
      const books = await Book.find({ available_quantity: { $gt: 0 } }).sort({ title: 1 });
      
      return res.status(200).json({ teachers, books });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST: Process the borrowing
  if (req.method === 'POST') {
    const { teacher_id, student_name, book_ids, quantities, borrower_type } = req.body;
    const is_teacher = borrower_type === 'teacher';
    const borrow_date = new Date().toISOString().split('T')[0];
    const due_date = '0000-00-00'; // No due date as per original PHP

    try {
      const teacher = await User.findById(teacher_id);
      if (!teacher) return res.status(404).json({ error: 'Teacher not found' });

      const final_student_name = is_teacher ? teacher.fullname : student_name.trim().replace(/\b\w/g, c => c.toUpperCase());

      let successCount = 0;
      let errorMessages = [];
      let borrowedTitles = [];

      for (const bookId of book_ids) {
        const qtyToBorrow = parseInt(quantities[bookId]);
        if (qtyToBorrow <= 0) continue;

        const book = await Book.findById(bookId);
        if (!book || book.available_quantity < qtyToBorrow) {
          errorMessages.push(`Not enough stock for '${book ? book.title : 'Unknown'}'`);
          continue;
        }

        let assignedCopies = [];
        let success = true;

        for (let i = 0; i < qtyToBorrow; i++) {
          // Find an available copy number
          let assignedCopy = null;
          for (let c = 1; c <= book.total_quantity; c++) {
            const existingBorrow = await Borrowing.findOne({ book_id: bookId, copy_number: c, status: 'Borrowed' });
            if (!existingBorrow) {
              assignedCopy = c;
              break;
            }
          }
          if (assignedCopy === null) assignedCopy = book.total_quantity + 1;

          // Create the borrowing record
          const borrowRecord = new Borrowing({
            user_id: teacher_id,
            book_id: bookId,
            borrow_date,
            due_date,
            status: 'Borrowed',
            student_name: final_student_name,
            copy_number: assignedCopy,
            borrower_type: is_teacher ? 'Teacher' : 'Student'
          });
          
          try {
            await borrowRecord.save();
            assignedCopies.push(`Copy ${assignedCopy}`);
          } catch (err) {
            success = false;
            errorMessages.push("Database error saving borrowing record.");
            break;
          }
        }

        if (success) {
          // Reduce available quantity
          book.available_quantity -= qtyToBorrow;
          await book.save();

          // If it's a student, log to advisory_logs
          if (!is_teacher) {
            const time_in = new Date().toLocaleTimeString('en-US', { hour12: false });
            await AdvisoryLog.create({
              teacher_id,
              student_name: final_student_name,
              grade: teacher.advisory_grade,
              section: teacher.advisory_section,
              book_id: bookId,
              time_in,
              log_date: borrow_date
            });
          }

          successCount += qtyToBorrow;
          borrowedTitles.push(`${book.title} (${assignedCopies.join(', ')})`);
        }
      }

      if (successCount > 0) {
        return res.status(200).json({ 
          message: `Borrowing Successful!<br/>Borrower: <strong>${final_student_name}</strong><br/>Books: ${borrowedTitles.join('<br/>')}`,
          partialErrors: errorMessages
        });
      } else {
        return res.status(400).json({ error: 'Failed to process borrowing.', details: errorMessages });
      }

    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}