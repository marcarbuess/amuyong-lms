import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Head from 'next/head';

export default function SystemSettings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Sample settings state (You can expand this)
  const [settings, setSettings] = useState({
    school_name: 'Amuyong Elementary School',
    system_name: 'Amuyong E-Library',
    max_borrow_days: '7'
  });

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    // In a full app, you would fetch these settings from an API here
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    // Simulate API call to save settings
    setTimeout(() => {
      setMessage({ text: 'Settings saved successfully!', type: 'success' });
      setLoading(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    }, 1000);
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <AdminLayout user={user} activePage="settings">
      <Head>
        <title>System Settings - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: space-between; align-items: center; gap: 16px 28px; flex-wrap: wrap; margin-bottom: 24px; }
        .header h1 { color: #09090b; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        .header p { color: #71717a; font-size: 13px; margin-top: 2px; }

        .panel { background: #fff; border: 1px solid #e4e4e7; border-radius: 14px; padding: 32px; max-width: 600px; box-shadow: 0 1px 2px rgba(0,0,0,.05); }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px; color: #09090b; }
        .form-group input { width: 100%; padding: 12px; border: 1px solid #e4e4e7; border-radius: 8px; font-size: 14px; outline: none; }
        .form-group input:focus { border-color: #2e7d32; box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1); }
        .form-group .hint { font-size: 12px; color: #71717a; margin-top: 6px; }

        .btn { background-color: #155724; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 14px; transition: 0.2s; display: inline-flex; align-items: center; gap: 6px; }
        .btn:hover { background-color: #2e5c2e; }
        .btn:disabled { opacity: 0.7; cursor: not-allowed; }

        .toast { min-width: 320px; max-width: 480px; text-align: left; border-radius: 8px; padding: 18px 40px 18px 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; font-size: 14px; line-height: 1.5; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
        .toast.success { background-color: #FFFFFF; border-left: 5px solid #155724; color: #09090b;}
        .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; color: white;}
      `}</style>

      <div style={{ color: '#09090b', fontFamily: "'Inter', Arial, sans-serif" }}>
        {message.text && (
          <div className={`toast ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="header">
          <div>
            <h1>System Settings</h1>
            <p>Configure global library preferences</p>
          </div>
        </div>

        <div className="panel">
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>School Name</label>
              <input 
                type="text" 
                value={settings.school_name} 
                onChange={(e) => setSettings({...settings, school_name: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label>System Name</label>
              <input 
                type="text" 
                value={settings.system_name} 
                onChange={(e) => setSettings({...settings, system_name: e.target.value})}
              />
              <div className="hint">This appears in the header and login pages.</div>
            </div>

            <div className="form-group">
              <label>Default Borrowing Period (Days)</label>
              <input 
                type="number" 
                value={settings.max_borrow_days} 
                onChange={(e) => setSettings({...settings, max_borrow_days: e.target.value})}
                min="1"
              />
              <div className="hint">How many days a user can keep a book before it's overdue.</div>
            </div>

            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Saving...' : <><i className="fas fa-save"></i> Save Settings</>}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}