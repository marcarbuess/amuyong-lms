import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import LibrarianLayout from '../../components/LibrarianLayout';
import Head from 'next/head';

export default function LibrarianReports() {
  const router = useRouter();
  const { report } = router.query; // 'analytics', 'borrowing', or 'books'
  const currentTab = report || 'analytics';

  const [user, setUser] = useState(null);
  const [data, setData] = useState({ week: [], weekMax: 1, topBooks: [], topStudents: [], records: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
  }, []);

  useEffect(() => {
    if (user && currentTab) {
      setLoading(true);
      fetch(`/api/librarian/reports?report=${currentTab}`)
        .then(res => res.json())
        .then(resData => {
          setData(prev => ({ ...prev, ...resData }));
          setLoading(false);
        });
    }
  }, [user, currentTab]);

  const handlePrint = () => window.print();

  const formatDate = (dateString) => {
    if (!dateString || dateString === '0000-00-00') return '—';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  if (!user || !router.isReady) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <LibrarianLayout user={user} activePage="reports">
      <Head>
        <title>Analytics - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; }
        .header h1 { color: #09090b; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .header p { color: #71717a; font-size: 13px; margin-top: 2px; }

        .filters { display: flex; gap: 10px; margin-bottom: 20px; align-items: center; }
        .filter-btn { background: #fff; border: 1px solid #e4e4e7; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 13px; transition: 0.2s; color: #71717a; text-decoration: none;}
        .filter-btn.active { background: #155724; color: white; border-color: #155724; }
        .filter-btn:hover:not(.active) { background: #f4f4f5; }
        
        .btn-print { background: #f4f4f5; color: #09090b; border: 1px solid #e4e4e7; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 14px; display: inline-flex; align-items: center; gap: 6px; margin-left: auto; }
        .btn-print:hover { background: #e4e4e7; }

        .row { display: grid; grid-template-columns: 2fr 1fr; gap: 18px; margin-bottom: 18px; }
        @media (max-width: 900px) { .row { grid-template-columns: 1fr; } }
        
        .panel { background: #fff; border: 1px solid #e4e4e7; border-radius: 14px; padding: 22px 24px; min-width: 0; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
        .panel h2 { font-size: 15px; font-weight: 600; margin-bottom: 16px; margin-top: 0; color: #09090b; }
        
        .bars { display: flex; align-items: flex-end; gap: 14px; height: 180px; border-bottom: 1px solid #e4e4e7; padding-bottom: 2px;}
        .bar-col { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: stretch; gap: 2px; }
        .pair { height: 100%; display: flex; align-items: flex-end; justify-content: center; gap: 4px; }
        .seg { border-radius: 5px 5px 0 0; min-height: 0; width: 38%; max-width: 22px; }
        .seg.t { background: #2e7d32; }
        .seg.s { background: #f59e0b; }
        .bar-labels { display: flex; gap: 14px; margin-top: 8px; color: #71717a; font-size: 12px; }
        .bar-labels span { flex: 1; text-align: center; }
        .legend { display: flex; gap: 18px; margin-top: 14px; color: #71717a; font-size: 13px; }
        .legend i { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }

        .snap { list-style: none; display: grid; gap: 12px; font-size: 14px; padding: 0; margin: 0; }
        .snap li { display: flex; justify-content: space-between; gap: 12px; color: #71717a; }
        .snap b { color: #09090b; }

        .top-book { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #e4e4e7; }
        .top-book:last-child { border-bottom: none; }
        .rank { background: #155724; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; margin-right: 12px; flex-shrink: 0; }
        .top-book .title { flex: 1; font-size: 14px; font-weight: 500; color: #09090b; }
        .top-book .count { font-size: 12px; color: #71717a; font-weight: 600; }

        .table-container { background-color: #fff; border-radius: 14px; border: 1px solid #e4e4e7; overflow-x: auto; box-shadow: 0 1px 2px rgba(0,0,0,.05); margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 14px 16px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; color: #09090b; vertical-align: top; }
        th { color: #52525b; background: #f4f4f5; font-weight: 600; font-size: 11.5px; text-transform: uppercase; letter-spacing: .1em; }
        tbody tr:last-child td { border-bottom: 0; }
        .table-container tbody tr:hover { background-color: #f4f4f5; }

        .student-info { font-size: 13px; color: #09090b; font-weight: 600; display: block; }
        .teacher-info { font-size: 12px; color: #71717a; display: block; margin-top: 2px; }
        .badge { padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: 700; background: #e4e4e7; color: #09090b; }
        .status-borrowed { color: orange; font-weight: 600; }
        .status-returned { color: green; font-weight: 600; }

        @media print {
          @page { size: A4 landscape; margin: 12mm; }
          body { background: #fff; color: #000; height: auto; overflow: visible; display: block; }
          .sidebar, .main-content > .header, .filters { display: none !important; }
          .main-content { padding: 0 !important; overflow: visible !important; height: auto !important; }
          .table-container { border: none; box-shadow: none; padding: 0; margin: 0;}
          .table-container table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          .table-container th, .table-container td { border: 1px solid #000; padding: 8px; font-size: 11px; }
          .table-container th { background-color: #eee !important; color: black !important; }
        }
      `}</style>

      <div style={{ color: '#09090b', fontFamily: "'Inter', Arial, sans-serif" }}>
        <div className="header">
          <div>
            <h1>Library Reports</h1>
            <p>Analytics and historical data</p>
          </div>
        </div>

        <div className="filters">
          <a href="/librarian/reports?report=analytics" className={`filter-btn ${currentTab === 'analytics' ? 'active' : ''}`}>Analytics</a>
          <a href="/librarian/reports?report=borrowing" className={`filter-btn ${currentTab === 'borrowing' ? 'active' : ''}`}>Borrowing History</a>
          <a href="/librarian/reports?report=books" className={`filter-btn ${currentTab === 'books' ? 'active' : ''}`}>Book History</a>
          
          {currentTab !== 'analytics' && (
            <button className="btn-print" onClick={handlePrint}>
              <i className="fas fa-print"></i> Print Report
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>Loading data...</div>
        ) : (
          <>
            {currentTab === 'analytics' && (
              <>
                <div className="row">
                  <div className="panel">
                    <h2>Last 7 Days <span style={{color: '#71717a', fontWeight: 500}}>&middot; Borrowed books and visitors</span></h2>
                    <div className="bars">
                      {data.week.map((w, idx) => (
                        <div className="bar-col" key={idx} title={`${w.label}: ${w.b} borrowed, ${w.v} visitors`}>
                          <div className="pair">
                            <div className="seg t" style={{ height: `${(w.b / data.weekMax) * 100}%` }}></div>
                            <div className="seg s" style={{ height: `${(w.v / data.weekMax) * 100}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="bar-labels">
                      {data.week.map((w, idx) => <span key={idx}>{w.label}</span>)}
                    </div>
                    <div className="legend">
                      <span><i style={{ background: '#2e7d32' }}></i>Borrowed</span>
                      <span><i style={{ background: '#f59e0b' }}></i>Visitors</span>
                    </div>
                  </div>
                  
                  <div className="panel">
                    <h2>Top 5 Most Borrowed</h2>
                    {data.topBooks.length > 0 ? data.topBooks.map((book, idx) => (
                      <div className="top-book" key={idx}>
                        <div className="rank">{idx + 1}</div>
                        <div className="title">{book.title}</div>
                        <div className="count">{book.count}x</div>
                      </div>
                    )) : <p style={{color:'#71717a', fontSize:'14px'}}>No data yet.</p>}
                  </div>
                </div>

                <div className="row">
                  <div className="panel">
                    <h2>Top 5 Student Borrowers</h2>
                    {data.topStudents.length > 0 ? (
                      <ul className="snap">
                        {data.topStudents.map((s, idx) => (
                          <li key={idx} style={{ alignItems: 'center', borderBottom: '1px solid #f4f4f5', paddingBottom: '10px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span className="rank">{idx + 1}</span>
                              <b style={{ color: '#09090b' }}>{s._id}</b>
                            </span>
                            <span style={{ background: '#fef3c7', color: '#92400e', padding: '3px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}>{s.total_borrowed} books</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p style={{color:'#71717a', fontSize:'14px'}}>No student data yet.</p>}
                  </div>
                </div>
              </>
            )}

            {currentTab === 'borrowing' && (
              <div className="table-container">
                <table>
                  <thead><tr><th>Book Title</th><th>Borrower</th><th>Borrow Date</th><th>Due Date</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.records.length > 0 ? data.records.map(r => (
                      <tr key={r._id}>
                        <td><strong>{r.title}</strong> <span style={{color:'#71717a', fontSize:'12px'}}>(Copy {r.copy_number})</span></td>
                        <td>
                          {r.student_name ? (
                            <>
                              <span className="student-info">Student: {r.student_name}</span>
                              <span className="teacher-info">Teacher: {r.teacher_name} ({r.advisory})</span>
                            </>
                          ) : (
                            <span className="student-info">Teacher: {r.teacher_name}</span>
                          )}
                        </td>
                        <td>{formatDate(r.borrow_date)}</td>
                        <td>{formatDate(r.due_date)}</td>
                        <td>
                          <span className={r.status === 'Borrowed' ? 'status-borrowed' : 'status-returned'}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    )) : <tr><td colSpan="5" style={{textAlign:'center'}}>No borrowing records found.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}

            {currentTab === 'books' && (
              <div className="table-container">
                <table>
                  <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Total Qty</th><th>Available</th><th>Borrowed</th></tr></thead>
                  <tbody>
                    {data.records.map(r => (
                      <tr key={r._id}>
                        <td><strong>{r.title}</strong></td>
                        <td>{r.author}</td>
                        <td><span className="badge">{r.category_name}</span></td>
                        <td>{r.total_quantity}</td>
                        <td>{r.available_quantity}</td>
                        <td>{r.total_quantity - r.available_quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </LibrarianLayout>
  );
}