import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import LibrarianLayout from '../../components/LibrarianLayout';
import Head from 'next/head';

export default function LibrarianDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalBooks: 0, availableBooks: 0, onLoan: 0, activeBorrowings: 0, overdue: 0, borrowedToday: 0,
    visitorsToday: 0, insideNow: 0, mostBorrowed: { title: 'None yet', count: 0 }, topStudents: [], week: [], weekMax: 1
  });
  const router = useRouter();

  useEffect(() => {
    fetch('/api/librarian/dashboard')
      .then(res => res.json())
      .then(data => {
        if (data.error) router.push('/librarian/login');
        else {
          setUser(data.user);
          setStats(data.stats);
        }
      });
  }, [router]);

  if (!user) return <div style={{ backgroundColor: '#f4f6f9', height: '100vh' }}></div>;

  const availPct = stats.totalBooks > 0 ? Math.round((stats.availableBooks / stats.totalBooks) * 100) : 0;

  return (
    <LibrarianLayout user={user} activePage="dashboard">
      <Head>
        <title>Librarian Dashboard - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: center; gap: 16px 28px; flex-wrap: wrap; margin-bottom: 24px; }
        .header h1 { color: #09090b; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .header p { color: #71717a; font-size: 13px; margin-top: 2px; }

        .analytics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 18px; margin-bottom: 18px; }
        .stat-card { background: #fff; border: 1px solid #e4e4e7; border-radius: 14px; padding: 22px 24px; box-shadow: 0 1px 2px rgba(0,0,0,.05); text-decoration: none; color: inherit; display: block; transition: 0.15s; }
        .stat-card:hover { border-color: #2e7d32; box-shadow: 0 4px 14px rgba(0,0,0,.08); }
        .stat-card.glow { background: linear-gradient(135deg, #fef2f2, #ffffff); }
        .stat-card h3 { font-size: 11.5px; color: #71717a; text-transform: uppercase; margin-bottom: 8px; font-weight: 600; letter-spacing: .14em; margin-top: 0;}
        .stat-card .number { font-size: 38px; font-weight: 700; color: #09090b; line-height: 1.15; }
        .stat-card .number.orange { color: #d97706; }
        .stat-card .number.green { color: #15803d; }
        .stat-card .number.red { color: #dc2626; }
        .stat-card .cap { color: #71717a; font-size: 13px; margin-top: 8px; }
        
        .kpi-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .kpi-top h3 { margin: 0; }
        .kpi-ico { color: #a1a1aa; font-size: 15px; }

        .row { display: grid; grid-template-columns: 2fr 1fr; gap: 18px; margin-bottom: 18px; }
        .panel { background: #fff; border: 1px solid #e4e4e7; border-radius: 14px; padding: 22px 24px; min-width: 0; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
        .panel h2 { font-size: 15px; font-weight: 600; margin-bottom: 16px; margin-top: 0; color: #09090b;}
        .panel h2 span { color: #71717a; font-weight: 500; }
        .panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 12px; }
        .panel-head h2 { margin: 0; }
        .panel-head a { font-size: 13px; color: #155724; font-weight: 600; text-decoration: none; white-space: nowrap; }
        .panel-head a:hover { text-decoration: underline; }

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
        .meter { height: 8px; background: #e4e4e7; border-radius: 99px; overflow: hidden; margin-top: 16px; }
        .meter div { height: 100%; background: #2e7d32; border-radius: 99px; }

        .most { display: flex; gap: 18px; align-items: center; }
        .star { width: 54px; height: 54px; border-radius: 50%; background: #e8f3e6; color: #1b361b; display: grid; place-items: center; font-size: 20px; flex: none; }
        .most h3 { font-size: 20px; font-weight: 700; color: #1b361b; line-height: 1.25; margin: 0; }
        .most p { color: #71717a; font-size: 14px; margin-top: 4px; }
        .most b { color: #09090b; }

        .quick { display: grid; gap: 10px; }
        .quick a { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid #e4e4e7; border-radius: 10px; color: #09090b; text-decoration: none; font-size: 14px; font-weight: 500; transition: .15s; }
        .quick a:hover { background: #f4f4f5; border-color: #2e7d32; }
        .quick i { color: #2e7d32; width: 18px; text-align: center; }
        
        .status-badge { padding: 4px 10px; border-radius: 8px; font-size: 12px; font-weight: 600; display: inline-block; background: #fef3c7; color: #92400e;}
      `}</style>

      <div style={{ color: '#09090b', fontFamily: "'Inter', Arial, sans-serif" }}>
        <div className="header">
          <div>
            <h1>Dashboard</h1>
            <p>Overview of your library operations</p>
          </div>
        </div>

        <div className="analytics-grid">
          <a href="/librarian/manage-books" className="stat-card">
            <div className="kpi-top"><h3>Total Books Owned</h3><i className="fas fa-book kpi-ico"></i></div>
            <div className="number">{stats.totalBooks}</div>
            <div className="cap">{stats.availableBooks} currently available</div>
          </a>
          <a href="/librarian/reports?report=borrowing" className="stat-card">
            <div className="kpi-top"><h3>Currently Borrowed</h3><i className="fas fa-hand-holding kpi-ico"></i></div>
            <div className="number orange">{stats.activeBorrowings}</div>
            <div className="cap">{stats.borrowedToday} borrowed today</div>
          </a>
          <a href="/librarian/reports?report=borrowing" className="stat-card glow">
            <div className="kpi-top"><h3>Overdue Books</h3><i className="fas fa-triangle-exclamation kpi-ico"></i></div>
            <div className="number red">{stats.overdue}</div>
            <div className="cap">Past their due date</div>
          </a>
          <a href="/librarian/visitor-logs" className="stat-card">
            <div className="kpi-top"><h3>Visitors Today</h3><i className="fas fa-users kpi-ico"></i></div>
            <div className="number green">{stats.visitorsToday}</div>
            <div className="cap">{stats.insideNow} still inside</div>
          </a>
        </div>

        <div className="row">
          <div className="panel">
            <div className="panel-head">
              <h2>Last 7 Days <span>&middot; Borrowed books and visitors</span></h2>
              <a href="/librarian/reports?report=analytics">Full analytics &rarr;</a>
            </div>
            <div className="bars">
              {stats.week.map((w, idx) => (
                <div className="bar-col" key={idx} title={`${w.label}: ${w.b} borrowed, ${w.v} visitors`}>
                  <div className="pair">
                    <div className="seg t" style={{ height: `${(w.b / stats.weekMax) * 100}%` }}></div>
                    <div className="seg s" style={{ height: `${(w.v / stats.weekMax) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bar-labels">
              {stats.week.map((w, idx) => <span key={idx}>{w.label}</span>)}
            </div>
            <div className="legend">
              <span><i style={{ background: '#2e7d32' }}></i>Borrowed</span>
              <span><i style={{ background: '#f59e0b' }}></i>Visitors</span>
            </div>
          </div>
          
          <div className="panel">
            <h2>Book Availability</h2>
            <ul className="snap">
              <li>Total copies <b>{stats.totalBooks}</b></li>
              <li>Available now <b>{stats.availableBooks}</b></li>
              <li>On Borrow <b>{stats.onLoan}</b></li>
            </ul>
            <div className="meter"><div style={{ width: `${availPct}%` }}></div></div>
            <p style={{ marginTop: '8px', fontSize: '13px', color: '#71717a' }}>{availPct}% of copies available</p>
          </div>
        </div>

        <div className="row">
          <div className="panel">
            <h2>Most Borrowed Book</h2>
            <div className="most">
              <div className="star"><i className="fas fa-star"></i></div>
              <div>
                <h3>{stats.mostBorrowed.title}</h3>
                <p>Times borrowed: <b>{stats.mostBorrowed.count}</b></p>
              </div>
            </div>
          </div>
          
          <div className="panel">
            <h2>Top Student Borrowers</h2>
            {stats.topStudents.length > 0 ? (
              <ul className="snap">
                {stats.topStudents.map((s, idx) => (
                  <li key={idx} style={{ alignItems: 'center', borderBottom: idx !== stats.topStudents.length - 1 ? '1px solid #f4f4f5' : 'none', paddingBottom: '10px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ display: 'inline-block', width: '22px', height: '22px', background: '#e8f3e6', color: '#1b361b', borderRadius: '50%', textAlign: 'center', lineHeight: '22px', fontSize: '12px', fontWeight: '700' }}>{idx + 1}</span>
                      <b style={{ color: '#09090b' }}>{s._id.replace(/\b\w/g, c => c.toUpperCase())}</b>
                    </span>
                    <span className="status-badge">{s.total_borrowed} books</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#71717a', fontSize: '14px' }}>No student data yet.</p>
            )}
          </div>
        </div>
        
        <div className="row">
          <div className="panel" style={{ gridColumn: '1 / -1' }}>
            <h2>Quick Actions</h2>
            <div className="quick">
              <a href="/librarian/borrow?type=teacher"><i className="fas fa-hand-holding"></i> Borrow a book</a>
              <a href="/librarian/return?type=teacher"><i className="fas fa-undo"></i> Return a book</a>
              <a href="/librarian/visitor-logs"><i className="fas fa-users"></i> Log a visitor</a>
            </div>
          </div>
        </div>
      </div>
    </LibrarianLayout>
  );
}