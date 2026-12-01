import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import LibrarianLayout from '../../components/LibrarianLayout';
import Head from 'next/head';

export default function ProcessReturn() {
  const router = useRouter();
  const { type } = router.query;
  const is_teacher = type === 'teacher';

  const [user, setUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
  }, []);

  useEffect(() => {
    if (user && type) {
      fetchRecords();
    }
  }, [user, type]);

  const fetchRecords = async () => {
    const res = await fetch(`/api/librarian/return?type=${type}`);
    const data = await res.json();
    if (Array.isArray(data)) setRecords(data);
  };

  const handleReturn = async (borrow_id, book_id) => {
    if (!confirm('Confirm return for this book?')) return;
    setLoadingId(borrow_id);

    const res = await fetch('/api/librarian/return', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ borrow_id, book_id })
    });

    const data = await res.json();
    setLoadingId(null);

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      fetchRecords(); // Refresh list
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === '0000-00-00') return '—';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  if (!user || !type) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <LibrarianLayout user={user} activePage={is_teacher ? 'return-teacher' : 'return-student'}>
      <Head>
        <title>Return Books - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: center; align-items: center; margin-bottom: 30px; }
        .header h1 { color: #09090b; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
        
        .table-container { background-color: #ffffff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 20px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); overflow-x: auto; }
        
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; vertical-align: top; }
        th { background-color: #f4f4f5; color: #09090b; font-weight: 600; }
        tr:hover { background-color: #f4f4f5; }
        
        .btn-return { background-color: #ff9800; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 12px; transition: 0.2s; }
        .btn-return:hover { background-color: #e68a00; }
        .btn-return:disabled { opacity: 0.5; cursor: not-allowed; }
        
        .teacher-info { font-size: 12px; color: #71717a; display: block; margin-top: 2px; }
        .student-info { font-size: 13px; color: #09090b; font-weight: 600; display: block; }
        .book-copy-title { font-weight: 600; color: #09090b; font-size: 14px; }
        .copy-number { color: #71717a; font-weight: 500; font-size: 12px; }
        
        .toast { min-width: 350px; background-color: #333; color: #fff; text-align: left; border-radius: 8px; padding: 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; opacity: 1; transition: opacity 0.5s, top 0.5s; }
        .toast.success { background-color: #28a745; border-left: 5px solid #155724; }
        .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; }
      `}</style>

      {message.text && (
        <div className={`toast ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="header">
        <h1>{is_teacher ? 'Return Book (Teacher)' : 'Return Book (Student)'}</h1>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Book Title</th>
              <th>Borrower</th>
              <th>Borrow Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.length > 0 ? (
              records.map(record => (
                <tr key={record._id}>
                  <td>
                    <div className="book-copy-title">
                      {record.title} <span className="copy-number">(Copy {record.copy_number})</span>
                    </div>
                  </td>
                  <td>
                    {is_teacher ? (
                      <span className="student-info">Teacher: {record.teacher_name}</span>
                    ) : (
                      <>
                        <span className="student-info">Student: {record.student_name}</span>
                        <span className="teacher-info">Teacher: {record.teacher_name} ({record.advisory})</span>
                      </>
                    )}
                  </td>
                  <td>{formatDate(record.borrow_date)}</td>
                  <td>
                    <button 
                      onClick={() => handleReturn(record._id, record.book_id)}
                      className="btn-return"
                      disabled={loadingId === record._id}
                    >
                      {loadingId === record._id ? 'Processing...' : 'Return'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>No active borrowings found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </LibrarianLayout>
  );
}