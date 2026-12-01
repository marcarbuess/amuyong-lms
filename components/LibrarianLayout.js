import Link from 'next/link';
import { useRouter } from 'next/router';

export default function LibrarianLayout({ children, user, activePage }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout');
    router.push('/librarian/login');
  };

  return (
    <div style={{ display: 'flex', backgroundColor: '#f4f6f9', height: '100vh', overflow: 'hidden', fontFamily: "'Inter', Arial, sans-serif" }}>
      
      <style jsx global>{`
        .sidebar { width: 260px; background-color: #1b361b; color: white; display: flex; flex-direction: column; height: 100vh; flex-shrink: 0; }
        .sidebar-header { padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .sidebar h2 { font-size: 18px; color: #e0e0e0; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; margin-left: 20px; }
        .menu-items { flex: 1; overflow-y: auto; padding: 15px 0; }
        .menu-items::-webkit-scrollbar { width: 6px; }
        .menu-items::-webkit-scrollbar-thumb { background: #2e5c2e; border-radius: 3px; }
        .menu-category { padding: 10px 20px; font-size: 11px; color: #a0c0a0; text-transform: uppercase; font-weight: 600; margin-top: 15px; letter-spacing: 1px; }
        .sidebar a { color: #d1d1d1; text-decoration: none; padding: 10px 20px; display: flex; align-items: center; font-size: 14px; transition: background-color 0.2s; margin: 2px 10px; border-radius: 6px; font-weight: 500; }
        .sidebar a i { margin-right: 12px; width: 20px; text-align: center; font-size: 15px; }
        .sidebar a:hover, .sidebar a.active { background-color: #2e5c2e; color: white; }
        .sidebar .sub-link { padding: 8px 20px 8px 45px; font-size: 13px; color: #a0c0a0; }
        .sidebar .sub-link:hover, .sidebar .sub-link.active { color: white; background-color: #2e5c2e; }
        .sidebar-footer { padding: 15px 20px; border-top: 1px solid rgba(255,255,255,0.1); background-color: #152b15; }
        .user-info { margin-bottom: 10px; }
        .user-info .user-name { font-weight: 600; font-size: 14px; color: white; display: block; }
        .user-info .user-role { font-size: 12px; color: #a0c0a0; display: block; margin-top: 2px; }
        .sidebar .logout { color: #ff6b6b; background-color: transparent; margin: 0; padding: 8px 0; cursor: pointer; border: none; width: 100%; text-align: left; font-size: 14px; }
        .sidebar .logout:hover { background-color: #ff6b6b; color: white; }
        .main-content { flex: 1; padding: 40px; height: 100vh; overflow-y: auto; }
      `}</style>

      <div className="sidebar">
        <div className="sidebar-header"><h2>Librarian Panel</h2></div>
        <div className="menu-items">
          <Link href="/librarian/dashboard" className={activePage === 'dashboard' ? 'active' : ''}>
            <i className="fas fa-home"></i> Dashboard
          </Link>
          
          <div className="menu-category">Manage Books</div>
          <Link href="/librarian/add-book" className={`sub-link ${activePage === 'add-book' ? 'active' : ''}`}>
            <i className="fas fa-plus-circle"></i> Add Book
          </Link>
          <Link href="/librarian/add-category" className={`sub-link ${activePage === 'add-category' ? 'active' : ''}`}>
            <i className="fas fa-folder-plus"></i> Add Category
          </Link>
          <Link href="/librarian/manage-books" className={`sub-link ${activePage === 'manage-books' ? 'active' : ''}`}>
            <i className="fas fa-list"></i> Book Inventory
          </Link>
          
          <div className="menu-category">Borrow Books</div>
          <Link href="/librarian/borrow?type=teacher" className={`sub-link ${activePage === 'borrow-teacher' ? 'active' : ''}`}>
            <i className="fas fa-chalkboard-teacher"></i> Teacher
          </Link>
          <Link href="/librarian/borrow?type=student" className={`sub-link ${activePage === 'borrow-student' ? 'active' : ''}`}>
            <i className="fas fa-user-graduate"></i> Student
          </Link>
          
          <div className="menu-category">Return Books</div>
          <Link href="/librarian/return?type=teacher" className={`sub-link ${activePage === 'return-teacher' ? 'active' : ''}`}>
            <i className="fas fa-undo"></i> Teacher
          </Link>
          <Link href="/librarian/return?type=student" className={`sub-link ${activePage === 'return-student' ? 'active' : ''}`}>
            <i className="fas fa-undo"></i> Student
          </Link>
          
          <div className="menu-category">Logs</div>
          <Link href="/librarian/visitor-logs" className={activePage === 'visitor-logs' ? 'active' : ''}>
            <i className="fas fa-users"></i> Visitor Logs
          </Link>
          
          <div className="menu-category">Reports</div>
          <Link href="/librarian/reports?report=analytics" className={`sub-link ${activePage === 'reports' ? 'active' : ''}`}>
            <i className="fas fa-chart-pie"></i> Analytics
          </Link>
        </div>
        
        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name"><i className="fas fa-user-circle"></i> {user?.fullname || 'Librarian'}</span>
            <span className="user-role">Role: Librarian</span>
          </div>
          <button onClick={handleLogout} className="logout">
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      <div className="main-content">
        {children}
      </div>
    </div>
  );
}