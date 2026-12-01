import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Head from 'next/head';

export default function AuditLogs() {
  const [user, setUser] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    const res = await fetch('/api/admin/audit-logs');
    const data = await res.json();
    if (Array.isArray(data)) setLogs(data);
  };

  const formatDate = (dateString) => {
    const options = { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <AdminLayout user={user} activePage="audit">
      <Head>
        <title>Audit Logs - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <div style={{ color: '#09090b', fontFamily: 'Inter, Arial, sans-serif' }}>
        <style jsx>{`
          .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 30px; }
          .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
          .header p { color: #71717a; font-size: 14px; margin-top: 4px; }

          .table-container { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 20px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); overflow-x: auto; }
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
          th { background-color: #f4f4f5; color: #09090b; font-weight: 600; font-size: 13px; }
          tr:hover { background-color: #f4f4f5; }
          
          .badge { padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: 700; background: #e4e4e7; color: #09090b; }
        `}</style>

        <div className="header">
          <div>
            <h1>Audit Logs</h1>
            <p>Last 100 actions recorded in the system</p>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>User</th>
                <th>Role</th>
                <th>Action Performed</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log._id}>
                    <td>{formatDate(log.log_time)}</td>
                    <td><strong>{log.fullname}</strong></td>
                    <td><span className="badge">{log.role}</span></td>
                    <td>{log.action}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: '#71717a' }}>No audit logs recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}