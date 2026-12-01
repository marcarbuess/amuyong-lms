import { useState, useEffect } from 'react';
import LibrarianLayout from '../../components/LibrarianLayout';
import Head from 'next/head';

export default function VisitorLogs() {
  const [user, setUser] = useState(null);
  const [logs, setLogs] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Form state
  const [visitorName, setVisitorName] = useState('');
  const [purpose, setPurpose] = useState('');
  
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
  }, []);

  useEffect(() => {
    if (user) fetchLogs();
  }, [user, selectedDate]);

  const fetchLogs = async () => {
    const res = await fetch(`/api/librarian/visitor-logs?date=${selectedDate}`);
    const data = await res.json();
    if (Array.isArray(data)) setLogs(data);
  };

  const handleLogVisitor = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    const res = await fetch('/api/librarian/visitor-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitor_name: visitorName, purpose })
    });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      setVisitorName('');
      setPurpose('');
      fetchLogs(); // Refresh table
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  const handleCheckout = async (id) => {
    if (!confirm('Check out this visitor?')) return;

    const res = await fetch('/api/librarian/visitor-logs', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      fetchLogs();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '—';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedH = h % 12 || 12;
    return `${formattedH}:${minutes} ${ampm}`;
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <LibrarianLayout user={user} activePage="visitor-logs">
      <Head>
        <title>Visitor Logs - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 25px; }
        .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .header p { color: #71717a; font-size: 14px; margin-top: 4px; }

        .grid-layout { display: grid; grid-template-columns: 350px 1fr; gap: 20px; align-items: start; }
        @media (max-width: 900px) { .grid-layout { grid-template-columns: 1fr; } }

        .form-section { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 24px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
        .form-section h3 { margin-top: 0; margin-bottom: 15px; font-size: 16px; color: #09090b; border-bottom: 1px solid #e4e4e7; padding-bottom: 10px; }
        
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; color: #09090b; }
        .form-group input { width: 100%; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; }
        .form-group input:focus { border-color: #155724; }
        
        .btn { background-color: #155724; color: white; border: none; padding: 12px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; width: 100%; font-size: 14px; transition: 0.2s; }
        .btn:hover { background-color: #2e5c2e; }
        .btn:disabled { opacity: 0.7; cursor: not-allowed; }

        .table-container { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 20px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); overflow-x: auto; }
        
        .filter-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; gap: 10px; flex-wrap: wrap; }
        .filter-bar h3 { margin: 0; font-size: 16px; color: #09090b; }
        .filter-bar input[type="date"] { padding: 8px 12px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; color: #09090b; }

        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
        th { background-color: #f4f4f5; color: #09090b; font-weight: 600; }
        tr:hover { background-color: #f4f4f5; }

        .badge-inside { background: #d1fae5; color: #065f46; padding: 4px 8px; border-radius: 10px; font-size: 11px; font-weight: 700; }
        .badge-out { background: #f4f4f5; color: #71717a; padding: 4px 8px; border-radius: 10px; font-size: 11px; font-weight: 700; }
        
        .btn-checkout { background-color: #ff9800; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 600; transition: 0.2s; }
        .btn-checkout:hover { background-color: #e68a00; }

        .toast { min-width: 350px; background-color: #333; color: #fff; text-align: left; border-radius: 8px; padding: 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; transition: 0.4s; }
        .toast.success { background-color: #28a745; border-left: 5px solid #155724; }
        .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; }
      `}</style>

      {message.text && <div className={`toast ${message.type}`}>{message.text}</div>}

      <div className="header">
        <div>
          <h1>Visitor Logs</h1>
          <p>Track who enters and leaves the library</p>
        </div>
      </div>

      <div className="grid-layout">
        {/* Log New Visitor Form */}
        <div className="form-section">
          <h3><i className="fas fa-user-plus"></i> Log New Visitor</h3>
          <form onSubmit={handleLogVisitor}>
            <div className="form-group">
              <label>Visitor Name *</label>
              <input 
                type="text" 
                placeholder="e.g., Juan Dela Cruz" 
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                required 
              />
            </div>
            <div className="form-group">
              <label>Purpose *</label>
              <input 
                type="text" 
                placeholder="e.g., Borrow book, Study, Research" 
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                required 
              />
            </div>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Logging...' : 'Time In'}
            </button>
          </form>
        </div>

        {/* Visitor List Table */}
        <div className="table-container">
          <div className="filter-bar">
            <h3>Visitors Log ({logs.length})</h3>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Visitor Name</th>
                <th>Purpose</th>
                <th>Time In</th>
                <th>Time Out</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? (
                logs.map(log => (
                  <tr key={log._id}>
                    <td><strong>{log.visitor_name}</strong></td>
                    <td>{log.purpose}</td>
                    <td>{formatTime(log.time_in)}</td>
                    <td>
                      {log.time_out ? (
                        formatTime(log.time_out)
                      ) : (
                        <span className="badge-inside">Still Inside</span>
                      )}
                    </td>
                    <td>
                      {!log.time_out && (
                        <button onClick={() => handleCheckout(log._id)} className="btn-checkout">
                          Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No visitors logged for this date.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </LibrarianLayout>
  );
}