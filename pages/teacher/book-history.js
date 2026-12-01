import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import TeacherLayout from '../../components/TeacherLayout';
import Head from 'next/head';

export default function BookHistory() {
  const router = useRouter();
  const { filter } = router.query; 
  const currentFilter = filter || 'general';

  const [user, setUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
  }, []);

  useEffect(() => {
    if (user && currentFilter) {
      fetchRecords();
    }
  }, [user, currentFilter, searchDate]); // Removed search from dependency to prevent typing lag

  const fetchRecords = () => {
    setLoading(true);
    let url = `/api/teacher/book-history?filter=${currentFilter}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (searchDate) url += `&search_date=${searchDate}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data.records)) setRecords(data.records);
        setLoading(false);
      });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRecords();
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === '0000-00-00') return '—';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  if (!user || !router.isReady) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <TeacherLayout user={user} activePage={currentFilter === 'general' ? 'my-books' : 'student-books'}>
      <Head>
        <title>Book History - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
        .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .read-only-badge { background-color: #ffc107; color: #333; padding: 4px 10px; border-radius: 10px; font-size: 12px; font-weight: 700; }

        .controls { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 15px; background: white; padding: 15px; border-radius: 8px; border: 1px solid #e4e4e7; }
        .search-bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center;}
        .search-bar input[type="text"] { padding: 9px 12px; border: 1px solid #e4e4e7; border-radius: 6px; width: 250px; font-size: 13px; outline: none; }
        .search-bar input[type="date"] { padding: 8px 12px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 13px; outline: none; color: #09090b; }
        .search-bar input:focus { border-color: #155724; }
        
        .btn-search { background-color: #155724; color: white; border: none; padding: 9px 18px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 6px;}
        .btn-search:hover { background: #2e5c2e; }
        .btn-clear { background-color: #71717a; color: white; border: none; padding: 9px 14px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
        .btn-clear:hover { background: #52525b; }

        .table-container { background: white; padding: 20px; border-radius: 8px; border: 1px solid #e4e4e7; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); overflow-x: auto; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
        th { background-color: #f4f4f5; color: #09090b; font-weight: 600; font-size: 13px; }
        tr:hover { background-color: #f4f4f5; }

        .book-copy-title { font-weight: 600; color: #09090b; font-size: 14px; }
        .category-badge { background: #e4e4e7; color: #333; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; margin-left: 5px;}
        .copy-number { color: #71717a; font-weight: 500; font-size: 12px; }
        .status-borrowed { color: orange; font-weight: 600; }
        .status-returned { color: green; font-weight: 600; }
        .status-overdue { color: red; font-weight: 600; }
      `}</style>

      <div style={{ color: '#09090b', fontFamily: "'Inter', Arial, sans-serif" }}>
        <div className="header">
          <h1>{currentFilter === 'general' ? 'My Book History' : 'Students Book History'}</h1>
          <span className="read-only-badge">View Only</span>
        </div>

        <div className="controls">
          <form onSubmit={handleSearchSubmit} className="search-bar">
            <input 
              type="text" 
              placeholder="Search student, book, or subject..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <input 
              type="date" 
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              title="Filter by specific date"
            />
            <button type="submit" className="btn-search"><i className="fas fa-search"></i> Filter</button>
            {(search || searchDate) && (
              <button type="button" className="btn-clear" onClick={() => { setSearch(''); setSearchDate(''); router.push(`/teacher/book-history?filter=${currentFilter}`); }}>
                <i className="fas fa-times"></i> Clear
              </button>
            )}
          </form>
        </div>

        <div className="table-container">
          {loading ? (
             <div style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>Loading...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Borrower</th>
                  <th>Book Details</th>
                  <th>Borrow Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.length > 0 ? (
                  records.map((row, idx) => {
                    const student_display = row.student_name ? row.student_name.replace(/\b\w/g, c => c.toUpperCase()) : <em style={{color:'#155724', fontWeight:600}}>Me</em>;
                    const formatted_borrow = formatDate(row.borrow_date);
                    const formatted_due = formatDate(row.due_date);
                    
                    let status_display;
                    const today = new Date().toISOString().split('T')[0];
                    
                    if (row.status === 'Borrowed') {
                      if (today > row.due_date) {
                        status_display = <span className="status-overdue">Overdue</span>;
                      } else {
                        status_display = <span className="status-borrowed">Borrowed</span>;
                      }
                    } else {
                      if (row.log_date > row.due_date) {
                        status_display = <span className="status-overdue">Returned Late</span>;
                      } else {
                        status_display = <span className="status-returned">Returned</span>;
                      }
                    }

                    return (
                      <tr key={idx}>
                        <td><strong>{student_display}</strong></td>
                        <td>
                          <div className="book-copy-title">
                            {row.title} <span className="copy-number">(Copy {row.copy_number})</span>
                          </div>
                          {row.category_name && <span className="category-badge">{row.category_name}</span>}
                        </td>
                        <td>{formatted_borrow}</td>
                        <td>{formatted_due}</td>
                        <td>{status_display}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: '#71717a' }}>No records found matching your filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </TeacherLayout>
  );
}