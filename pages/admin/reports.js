import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Head from 'next/head';

export default function Reports() {
  const [user, setUser] = useState(null);
  const [reportType, setReportType] = useState('borrowing');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  const [data, setData] = useState({ records: [], summary: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
  }, []);

  const fetchReport = () => {
    if (!user) return;
    setLoading(true);
    
    let url = `/api/admin/reports?type=${reportType}`;
    if (dateFrom) url += `&date_from=${dateFrom}`;
    if (dateTo) url += `&date_to=${dateTo}`;

    fetch(url)
      .then(res => res.json())
      .then(resData => {
        setData(resData);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType, user]);

  const handlePrint = () => window.print();

  const formatDate = (dateString) => {
    if (!dateString || dateString === '0000-00-00') return '—';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <AdminLayout user={user} activePage="reports">
      <Head>
        <title>Admin Reports - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: center; gap: 16px 28px; flex-wrap: wrap; margin-bottom: 24px; }
        .header h1 { color: #09090b; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .header p { color: #71717a; font-size: 13px; margin-top: 2px; }

        .analytics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 18px; margin-bottom: 18px; }
        .stat-card { background: #fff; border: 1px solid #e4e4e7; border-radius: 14px; padding: 22px 24px; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
        .stat-card.glow { background: linear-gradient(135deg, #fef2f2, #ffffff); border-color: #fecaca;}
        .stat-card h3 { font-size: 11.5px; color: #71717a; text-transform: uppercase; margin-bottom: 8px; font-weight: 600; letter-spacing: .14em; margin-top: 0;}
        .stat-card .number { font-size: 34px; font-weight: 700; color: #09090b; line-height: 1.15; }
        .stat-card .number.orange { color: #d97706; }
        .stat-card .number.green { color: #15803d; }
        .stat-card .number.red { color: #dc2626; }
        .stat-card .number.blue { color: #2563eb; }
        .stat-card .cap { color: #71717a; font-size: 13px; margin-top: 8px; }

        .filter-container { background: #fff; border-radius: 14px; border: 1px solid #e4e4e7; padding: 16px 18px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
        .filter-form { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
        .filter-form select, .filter-form input[type="date"] { padding: 9px 12px; border: 1px solid #e4e4e7; border-radius: 8px; font-size: 14px; outline: none; color: #09090b; background: #fff; color-scheme: light; }
        .filter-form select:focus, .filter-form input:focus { border-color: #2e7d32; }
        
        .btn { background-color: #155724; color: #fff; border: none; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; text-decoration: none; font-size: 14px; transition: 0.2s; display: inline-flex; align-items: center; gap: 6px; }
        .btn:hover { background-color: #2e5c2e; }
        .btn-outline { background-color: #fff; color: #09090b; border: 1px solid #e4e4e7; }
        .btn-outline:hover { background-color: #f4f4f5; }

        .table-container { background-color: #fff; border-radius: 14px; border: 1px solid #e4e4e7; overflow-x: auto; box-shadow: 0 1px 2px rgba(0,0,0,.05); margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 14px 16px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; color: #09090b; vertical-align: top; }
        th { color: #52525b; background: #f4f4f5; font-weight: 600; font-size: 11.5px; text-transform: uppercase; letter-spacing: .1em; }
        tbody tr:last-child td { border-bottom: 0; }
        .table-container tbody tr:hover { background-color: #f4f4f5; }

        .book-copy-title { font-weight: 600; color: #1b361b; font-size: 14px; }
        .copy-number { color: #71717a; font-weight: 500; font-size: 12px; }
        .student-info { font-size: 13px; color: #09090b; font-weight: 600; display: block; }
        .teacher-info { font-size: 12px; color: #71717a; display: block; margin-top: 2px; }

        @media print {
          @page { size: A4 landscape; margin: 12mm; }
          body { background: #fff; color: #000; height: auto; overflow: visible; display: block; }
          .sidebar, .main-content > .header, .filter-container, .analytics-grid { display: none !important; }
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
            <h1>System Reports</h1>
            <p>Generate and print official library reports</p>
          </div>
        </div>

        <div className="filter-container">
          <div className="filter-form">
            <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
              <option value="borrowing">Borrowing History (All Users)</option>
              <option value="inventory">Inventory</option>
              <option value="users">Users</option>
            </select>
            
            {reportType === 'borrowing' && (
              <>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="From Date" />
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="To Date" />
                <button className="btn" onClick={fetchReport}><i className="fas fa-filter"></i> Filter</button>
              </>
            )}
          </div>
          <button className="btn btn-outline" onClick={handlePrint}><i className="fas fa-print"></i> Print Report</button>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>Generating report...</div>
        ) : (
          <>
            <div className="analytics-grid">
              {reportType === 'borrowing' && (
                <>
                  <div className="stat-card"><h3>Total Records</h3><div className="number">{data.summary.total}</div><div className="cap">All borrow records</div></div>
                  <div className="stat-card"><h3>Currently Borrowed</h3><div className="number orange">{data.summary.active}</div><div className="cap">Books still out</div></div>
                  <div className="stat-card glow"><h3>Overdue</h3><div className="number red">{data.summary.overdue}</div><div className="cap">Past due date</div></div>
                  <div className="stat-card"><h3>Returned</h3><div className="number green">{data.summary.returned}</div><div className="cap">Completed returns</div></div>
                </>
              )}
              {reportType === 'inventory' && (
                <>
                  <div className="stat-card"><h3>Total Titles</h3><div className="number blue">{data.summary.titles}</div><div className="cap">Unique books</div></div>
                  <div className="stat-card"><h3>Total Copies</h3><div className="number">{data.summary.totalCopies}</div><div className="cap">All physical books</div></div>
                  <div className="stat-card"><h3>Available Copies</h3><div className="number green">{data.summary.availableCopies}</div><div className="cap">Ready to borrow</div></div>
                  <div className="stat-card"><h3>Borrowed Copies</h3><div className="number orange">{data.summary.borrowedCopies}</div><div className="cap">Currently out</div></div>
                </>
              )}
              {reportType === 'users' && (
                <>
                  <div className="stat-card"><h3>Total Users</h3><div className="number blue">{data.summary.total}</div><div className="cap">Excluding admins</div></div>
                  <div className="stat-card"><h3>Librarians</h3><div className="number">{data.summary.librarians}</div><div className="cap">Staff accounts</div></div>
                  <div className="stat-card"><h3>Teachers</h3><div className="number green">{data.summary.teachers}</div><div className="cap">Advisory accounts</div></div>
                </>
              )}
            </div>

            <div className="table-container">
              <table>
                {reportType === 'borrowing' && (
                  <>
                    <thead><tr><th>Book Title</th><th>Borrower</th><th>Borrow Date</th><th>Due Date</th><th>Return Date</th><th>Status</th></tr></thead>
                    <tbody>
                      {data.records.length > 0 ? data.records.map(r => (
                        <tr key={r._id}>
                          <td><div className="book-copy-title">{r.title} <span className="copy-number">(Copy {r.copy_number})</span></div></td>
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
                          <td>{formatDate(r.return_date)}</td>
                          <td>
                            <span style={{color: r.status === 'Borrowed' ? 'orange' : 'green', fontWeight: 600}}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      )) : <tr><td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>No records found.</td></tr>}
                    </tbody>
                  </>
                )}

                {reportType === 'inventory' && (
                  <>
                    <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Total Qty</th><th>Available</th><th>Borrowed</th></tr></thead>
                    <tbody>
                      {data.records.map(r => (
                        <tr key={r._id}>
                          <td><strong>{r.title}</strong></td>
                          <td>{r.author}</td>
                          <td>{r.category_name}</td>
                          <td>{r.total_quantity}</td>
                          <td>{r.available_quantity}</td>
                          <td>{r.total_quantity - r.available_quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}

                {reportType === 'users' && (
                  <>
                    <thead><tr><th>Full Name</th><th>Username</th><th>Role</th><th>Advisory</th><th>Status</th></tr></thead>
                    <tbody>
                      {data.records.map(r => (
                        <tr key={r._id}>
                          <td><strong>{r.fullname}</strong></td>
                          <td>{r.username}</td>
                          <td><span style={{background: '#e4e4e7', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold'}}>{r.role}</span></td>
                          <td>{r.role === 'Teacher' ? `${r.advisory_grade} - ${r.advisory_section}` : '—'}</td>
                          <td>{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </>
                )}
              </table>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}