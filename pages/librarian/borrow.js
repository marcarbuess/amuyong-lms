import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import LibrarianLayout from '../../components/LibrarianLayout';
import Head from 'next/head';

export default function ProcessBorrow() {
  const router = useRouter();
  const { type } = router.query; // 'teacher' or 'student'
  const is_teacher = type === 'teacher';

  const [user, setUser] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [books, setBooks] = useState([]);
  
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [studentName, setStudentName] = useState('');
  const [selectedBooks, setSelectedBooks] = useState({}); // { bookId: quantity }
  
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    
    // Fetch teachers and books
    fetch('/api/librarian/borrow')
      .then(res => res.json())
      .then(data => {
        if (data.teachers) setTeachers(data.teachers);
        if (data.books) setBooks(data.books);
      });
  }, []);

  const toggleBook = (bookId) => {
    const newSelected = { ...selectedBooks };
    if (newSelected[bookId]) {
      delete newSelected[bookId];
    } else {
      newSelected[bookId] = 1;
    }
    setSelectedBooks(newSelected);
  };

  const changeQty = (bookId, qty) => {
    setSelectedBooks({ ...selectedBooks, [bookId]: parseInt(qty) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTeacher) return alert('Please select a teacher');
    if (!is_teacher && !studentName.trim()) return alert('Please enter a student name');
    if (Object.keys(selectedBooks).length === 0) return alert('Please select at least one book');

    setLoading(true);
    setMessage({ text: '', type: '' });

    const res = await fetch('/api/librarian/borrow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        teacher_id: selectedTeacher,
        student_name: studentName,
        book_ids: Object.keys(selectedBooks),
        quantities: selectedBooks,
        borrower_type: type || 'student'
      })
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      setSelectedBooks({});
      setStudentName('');
      
      // Refresh book list to show updated stock
      fetch('/api/librarian/borrow')
        .then(res => res.json())
        .then(data => { if (data.books) setBooks(data.books); });
        
    } else {
      setMessage({ text: data.error + (data.details ? '<br/>' + data.details.join('<br/>') : ''), type: 'error' });
    }
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <LibrarianLayout user={user} activePage={is_teacher ? 'borrow-teacher' : 'borrow-student'}>
      <Head>
        <title>Borrow Books - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: center; align-items: center; margin-bottom: 30px; }
        .header h1 { color: #09090b; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
        
        .form-section { background-color: #ffffff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 30px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); max-width: 800px; margin: 0 auto; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; color: #09090b; }
        .form-group select, .form-group input[type="text"] { width: 100%; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; transition: border-color 0.2s; }
        .form-group select:focus, .form-group input[type="text"]:focus { border-color: #18181b; }
        
        .book-list { border: 1px solid #e4e4e7; border-radius: 6px; max-height: 400px; overflow-y: auto; padding: 10px; background: #fafafa; }
        .book-item { display: flex; align-items: center; padding: 10px; border-bottom: 1px solid #e4e4e7; gap: 15px; }
        .book-item:last-child { border-bottom: none; }
        .book-item input[type="checkbox"] { transform: scale(1.2); cursor: pointer; }
        .book-info { flex: 1; display: flex; flex-direction: column; }
        .book-title { font-weight: 600; color: #09090b; font-size: 14px; }
        .stock-info { color: #71717a; font-size: 12px; margin-top: 2px; }
        .category-badge { background: #e4e4e7; color: #333; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; display: inline-block; margin-top: 4px; width: fit-content; }
        
        .qty-input { width: 70px; padding: 8px; border: 1px solid #e4e4e7; border-radius: 6px; text-align: center; font-size: 14px; font-weight: 600; }
        .qty-input:disabled { background-color: #f4f4f5; cursor: not-allowed; }
        
        .btn { background-color: #155724; color: white; border: none; padding: 12px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 14px; width: 100%; transition: background-color 0.2s; margin-top: 10px; }
        .btn:hover { background-color: #333; }
        .btn:disabled { opacity: 0.7; cursor: not-allowed; }
        
        .toast { min-width: 350px; background-color: #333; color: #333; text-align: left; border-radius: 8px; padding: 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; opacity: 1; transition: opacity 0.5s, top 0.5s; }
        .toast.success { background-color: #fff; border-left: 5px solid #155724; }
        .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; }
      `}</style>

      {message.text && (
        <div className={`toast ${message.type}`} dangerouslySetInnerHTML={{ __html: message.text }} />
      )}

      <div className="header">
        <h1>{is_teacher ? 'Borrow Book (Teacher)' : 'Borrow Book (Student)'}</h1>
      </div>

      <div className="form-section">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Teacher</label>
            <select value={selectedTeacher} onChange={(e) => setSelectedTeacher(e.target.value)} required>
              <option value="">-- Choose Teacher --</option>
              {teachers.map(t => (
                <option key={t._id} value={t._id}>{t.fullname} ({t.advisory_grade} - {t.advisory_section})</option>
              ))}
            </select>
          </div>

          {!is_teacher && (
            <div className="form-group">
              <label>Student Name *</label>
              <input 
                type="text" 
                placeholder="e.g., Juan Dela Cruz" 
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required={!is_teacher}
              />
            </div>
          )}

          <div className="form-group">
            <label>Select Books & Input Quantity</label>
            <div className="book-list">
              {books.length > 0 ? books.map(book => {
                const isSelected = !!selectedBooks[book._id];
                return (
                  <div className="book-item" key={book._id}>
                    <input 
                      type="checkbox" 
                      checked={isSelected}
                      onChange={() => toggleBook(book._id)}
                    />
                    <div className="book-info">
                      <span className="book-title">{book.title}</span>
                      {book.category_name && <span className="category-badge">{book.category_name}</span>}
                      <span className="stock-info">Available: {book.available_quantity} / {book.total_quantity}</span>
                    </div>
                    <input 
                      type="number" 
                      className="qty-input"
                      min="1" 
                      max={book.available_quantity}
                      value={selectedBooks[book._id] || 1}
                      onChange={(e) => changeQty(book._id, e.target.value)}
                      disabled={!isSelected}
                    />
                  </div>
                );
              }) : (
                <p style={{ padding: '10px' }}>No books available right now.</p>
              )}
            </div>
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Processing...' : 'Confirm Borrowing'}
          </button>
        </form>
      </div>
    </LibrarianLayout>
  );
}