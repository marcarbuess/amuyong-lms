import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import Head from 'next/head';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalBooks: 0, availableBooks: 0, totalUsers: 0, activeBorrowings: 0, totalCategories: 0, totalSections: 0,
    mostBorrowed: { title: 'None yet', count: 0 }, week: [], weekMax: 1
  });
  const router = useRouter();

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then(res => res.json())
      .then(data => {
        if (data.error) router.push('/admin/login');
        else {
          setUser(data.user);
          setStats(data.stats);
        }
      });
  }, [router]);

  if (!user) return <div style={{ backgroundColor: '#f4f6f9', height: '100vh' }}></div>;

  return (
    <AdminLayout user={user} activePage="dashboard">
      <Head>
        <title>Admin Dashboard - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: center; gap: 16px 28px; flex-wrap: wrap; margin-bottom: 24px; }
        .header h1 { color: #09090b; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .header p { color: #71717a; font-size: 13px; margin-top: 2px; }

        /* KPI Cards */
        .analytics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 18px; margin-bottom: 18px; }
        .stat-card { background: #fff; border: 1px solid #e4e4e7; border-radius: 14px; padding: 22px 24px; box-shadow: 0 1px 2px rgba(0,0,0,.05); text-decoration: none; color: inherit; display: block; transition: 0.15s; }
        .stat-card:hover { border-color: #2e7d32; box-shadow: 0 4px 14px rgba(0,0,0,.08); }
        .stat-card.glow { background: linear-gradient(135deg, #f0fdf4, #ffffff); border-color: #bbf7d0; }
        .stat-card.static { cursor: default; }
        .stat-card.static:hover { border-color: #e4e4e7; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
        .stat-card h3 { font-size: 11.5px; color: #71717a; text-transform: uppercase; margin-bottom: 8px; font-weight: 600; letter-spacing: .14em; margin-top: 0;}
        .stat-card .number { font-size: 38px; font-weight: 700; color: #09090b; line-height: 1.15; }
        .stat-card .number.orange { color: #d97706; }
        .stat-card .number.green { color: #15803d; }
        .stat-card .number.blue { color: #2563eb; }
        .stat-card .cap { color: #71717a; font-size: 13px; margin-top: 8px; }

        /* Panels */
        .row { display: grid; grid-template-columns: 2fr 1fr; gap: 18px; margin-bottom: 18px; }
        .panel { background: #fff; border: 1px solid #e4e4e7; border-radius: 14px; padding: 22px 24px; min-width: 0; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
        .panel h2 { font-size: 15px; font-weight: 600; margin-bottom: 16px; margin-top: 0; color: #09090b;}
        .panel h2 span { color: #71717a; font-weight: 500; }
        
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

        .btn { background-color: #155724; color: #fff; border: none; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; text-decoration: none; font-size: 14px; transition: 0.2s; display: inline-flex; align-items: center; gap: 6px; }
        .btn:hover { background-color: #2e5c2e; }
        
        .actions-panel { background: #fff; border-radius: 14px; border: 1px solid #e4e4e7; padding: 22px 24px; box-shadow: 0 1px 2px rgba(0,0,0,.05); margin-top: 20px; }
        .actions-panel h2 { color: #09090b; font-size: 16px; font-weight: 600; margin-bottom: 6px; margin-top: 0;}
        .actions-panel p { color: #71717a; font-size: 14px; margin-bottom: 15px; }

        @media (max-width: 1100px) { .row { grid-template-columns: 1fr; } }
      `}</style>

      <div style={{ color: '#09090b', fontFamily: "'Inter', Arial, sans-serif" }}>
        <div className="header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>System overview and analytics</p>
          </div>
        </div>

        <div className="analytics-grid">
          <div className="stat-card static">
            <h3>Total Books Owned</h3>
            <div className="number">{stats.totalBooks}</div>
            <div className="cap">{stats.availableBooks} currently available</div>
          </div>
          <a href="/admin/manage-users" className="stat-card">
            <h3>Total Users</h3>
            <div className="number blue">{stats.totalUsers}</div>
            <div className="cap">Librarians & Teachers</div>
          </a>
          <a href="/admin/reports" className="stat-card glow">
            <h3>Active Borrowings</h3>
            <div className="number orange">{stats.activeBorrowings}</div>
            <div className="cap">Currently out</div>
          </a>
          <a href="/admin/manage-sections" className="stat-card">
            <h3>Total Sections</h3>
            <div className="number green">{stats.totalSections}</div>
            <div className="cap">Grade-level sections</div>
          </a>
        </div>

        <div className="row">
          <div className="panel">
            <h2>Last 7 Days <span>&middot; Borrowed books and visitors</span></h2>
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
            <h2>System Snapshot</h2>
            <ul className="snap">
              <li>Total Categories <b>{stats.totalCategories}</b></li>
              <li>Total Sections <b>{stats.totalSections}</b></li>
              <li>Active Users <b>{stats.totalUsers}</b></li>
            </ul>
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
            <h2>Quick Actions</h2>
            <div className="quick">
              <a href="/admin/manage-users"><i className="fas fa-user-plus"></i> Manage Users</a>
              <a href="/admin/manage-categories"><i className="fas fa-folder-plus"></i> Manage Categories</a>
              <a href="/admin/reports"><i className="fas fa-chart-line"></i> View Reports</a>
            </div>
          </div>
        </div>

        <div className="actions-panel">
          <h2>Database Maintenance</h2>
          <p>Download a full backup of the system database (Risk Assessment R-04).</p>
          <button className="btn" onClick={() => alert('Database backup in MongoDB is handled automatically by MongoDB Atlas. You can download a backup directly from your MongoDB Atlas dashboard under "Backup".')}>
            <i className="fas fa-download"></i> Download Backup (.sql)
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}