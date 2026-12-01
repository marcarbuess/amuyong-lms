import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import TeacherLayout from '../../components/TeacherLayout';
import Head from 'next/head';

export default function TeacherDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    my_active: 0, student_active: 0, overdue: 0, advisory_students: 0,
    chart_labels: [], chart_data: [], top_books: [], recent: []
  });
  const router = useRouter();

  useEffect(() => {
    fetch('/api/teacher/dashboard')
      .then(res => res.json())
      .then(data => {
        if (data.error) router.push('/teacher/login');
        else {
          setUser(data.user);
          setStats(data.stats);
        }
      });
  }, [router]);

  if (!user) return <div style={{ backgroundColor: '#f4f6f9', height: '100vh' }}></div>;

  const today = new Date().toISOString().split('T')[0];

  return (
    <TeacherLayout user={user} activePage="dashboard">
      <Head>
        <title>Teacher Dashboard - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 30px; }
        .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .header p { color: #71717a; font-size: 14px; margin-top: 4px; }

        .cards-container { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .card { background-color: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 24px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
        .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .card-title { color: #71717a; font-size: 13px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }
        .card-icon { color: #a1a1aa; font-size: 16px; }
        .card .number { color: #09090b; font-size: 32px; font-weight: 700; }
        .card .number.danger { color: #dc2626; }
        .card .sub-text { color: #71717a; font-size: 12px; margin-top: 4px; }

        .section { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 24px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); margin-bottom: 20px; }
        .section h2 { color: #09090b; font-size: 16px; font-weight: 600; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #e4e4e7; margin-top: 0;}
        
        .row-2 { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 20px; }
        @media (max-width: 900px) { .row-2 { grid-template-columns: 1fr; } }

        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
        th { background-color: #f4f4f5; color: #09090b; font-weight: 600; font-size: 13px; }
        tr:hover { background-color: #f4f4f5; }
        .status-borrowed { color: orange; font-weight: 600; }
        .status-returned { color: green; font-weight: 600; }
        .status-overdue { color: red; font-weight: 600; }

        .top-book { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #e4e4e7; }
        .top-book:last-child { border-bottom: none; }
        .top-book .rank { background: #155724; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; margin-right: 12px; flex-shrink: 0; }
        .top-book .title { flex: 1; font-size: 14px; font-weight: 500; color: #09090b; }
        .top-book .count { font-size: 12px; color: #71717a; font-weight: 600; }

        .chart-container { position: relative; height: 280px; width: 100%; display: flex; align-items: flex-end; gap: 10px; padding-top: 20px;}
        .bar-wrapper { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; }
        .bar { background-color: #155724; width: 100%; max-width: 40px; border-radius: 4px 4px 0 0; transition: height 0.3s; }
        .bar-label { font-size: 11px; color: #71717a; margin-top: 8px; text-align: center; }
      `}</style>

      <div style={{ color: '#09090b', fontFamily: "'Inter', Arial, sans-serif" }}>
        <div className="header">
          <div>
            <h1>Dashboard</h1>
            <p>Analytics of your advisory's library activity</p>
          </div>
        </div>

        <div className="cards-container">
          <div className="card">
            <div className="card-header"><span className="card-title">My Active Borrows</span><i className="fas fa-user card-icon"></i></div>
            <div className="number">{stats.my_active}</div>
            <div className="sub-text">{stats.my_active === 1 ? 'Book' : 'Books'} you currently have</div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Students' Active Borrows</span><i className="fas fa-user-graduate card-icon"></i></div>
            <div className="number">{stats.student_active}</div>
            <div className="sub-text">{stats.student_active === 1 ? 'Book' : 'Books'} borrowed by your advisory</div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Overdue</span><i className="fas fa-exclamation-triangle card-icon"></i></div>
            <div className="number danger">{stats.overdue}</div>
            <div className="sub-text">Past due date</div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Advisory Students Logged</span><i className="fas fa-list card-icon"></i></div>
            <div className="number">{stats.advisory_students}</div>
            <div className="sub-text">Unique {stats.advisory_students === 1 ? 'student' : 'students'} in logbook</div>
          </div>
        </div>

        <div className="row-2">
          <div className="section">
            <h2>Borrowings Trend (Last 6 Months)</h2>
            <div className="chart-container">
              {stats.chart_data.map((val, idx) => {
                const max = Math.max(...stats.chart_data, 1); // Prevent division by zero
                const heightPct = (val / max) * 100;
                return (
                  <div className="bar-wrapper" key={idx}>
                    <div className="bar" style={{ height: `${heightPct}%`, minHeight: val > 0 ? '5px' : '0' }}></div>
                    <div className="bar-label">{stats.chart_labels[idx]}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="section">
            <h2>Top 3 Most Borrowed</h2>
            {stats.top_books.length > 0 ? (
              stats.top_books.map((book, idx) => (
                <div className="top-book" key={idx}>
                  <div className="rank">{idx + 1}</div>
                  <div className="title">{book.title}</div>
                  <div className="count">{book.count}x</div>
                </div>
              ))
            ) : (
              <p style={{ color: '#71717a', fontSize: '14px' }}>No borrowings yet.</p>
            )}
          </div>
        </div>

        <div className="section">
          <h2>Recent Activity</h2>
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Borrower</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.length > 0 ? (
                stats.recent.map((row, idx) => {
                  const borrower_name = row.student_name ? row.student_name.replace(/\b\w/g, c => c.toUpperCase()) : 'Me';
                  const b_date = new Date(row.borrow_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
                  const d_date = new Date(row.due_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
                  
                  let status = <span className="status-borrowed">Borrowed</span>;
                  if (row.status === 'Returned') status = <span className="status-returned">Returned</span>;
                  else if (today > row.due_date) status = <span className="status-overdue">Overdue</span>;

                  return (
                    <tr key={idx}>
                      <td>{row.title} <small style={{color: '#71717a'}}>(Copy {row.copy_number})</small></td>
                      <td>{borrower_name}</td>
                      <td>{b_date}</td>
                      <td>{d_date}</td>
                      <td>{status}</td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan="5" style={{ textAlign: 'center', color: '#71717a' }}>No recent activity</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </TeacherLayout>
  );
}