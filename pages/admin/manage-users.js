import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Head from 'next/head';

export default function ManageUsers() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [sections, setSections] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Form states
  const [editingId, setEditingId] = useState(null);
  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Librarian');
  const [selectedSectionId, setSelectedSectionId] = useState('');

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    fetchUsers();
    fetchSections();
  }, []);

  const fetchUsers = async () => {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    if (Array.isArray(data)) setUsers(data);
  };

  const fetchSections = async () => {
    const res = await fetch('/api/admin/sections');
    const data = await res.json();
    if (Array.isArray(data)) setSections(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    let advisory_grade = null;
    let advisory_section = null;

    // If role is Teacher and a section is selected, find the grade and section name
    if (role === 'Teacher' && selectedSectionId) {
      const sec = sections.find(s => s._id === selectedSectionId);
      if (sec) {
        advisory_grade = sec.grade_level;
        advisory_section = sec.section_name;
      }
    }

    const isEditing = !!editingId;
    const url = '/api/admin/users';
    const method = isEditing ? 'PUT' : 'POST';
    
    const body = {
      id: editingId,
      fullname,
      username,
      password,
      role,
      advisory_grade,
      advisory_section
    };

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      resetForm();
      fetchUsers();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  const handleEdit = (u) => {
    setEditingId(u._id);
    setFullname(u.fullname);
    setUsername(u.username);
    setPassword(''); // Don't show old password
    setRole(u.role);
    
    // Find the section ID based on the user's advisory text
    if (u.role === 'Teacher' && u.advisory_grade && u.advisory_section) {
      const sec = sections.find(s => s.grade_level === u.advisory_grade && s.section_name === u.advisory_section);
      if (sec) setSelectedSectionId(sec._id);
    } else {
      setSelectedSectionId('');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFullname('');
    setUsername('');
    setPassword('');
    setRole('Librarian');
    setSelectedSectionId('');
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this user?')) return;
    
    const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      fetchUsers();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <AdminLayout user={user} activePage="users">
      <Head>
        <title>Manage Users - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <div style={{ color: '#09090b', fontFamily: 'Inter, Arial, sans-serif' }}>
        <style jsx>{`
          .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 25px; }
          .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
          .header p { color: #71717a; font-size: 14px; margin-top: 4px; }
          
          .form-section { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 24px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); margin-bottom: 20px; }
          .form-section h3 { color: #09090b; font-size: 16px; font-weight: 600; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #e4e4e7; margin-top: 0; display: flex; align-items: center; gap: 8px;}
          
          .form-row { display: flex; gap: 15px; margin-bottom: 15px; flex-wrap: wrap; }
          .form-group { flex: 1; min-width: 160px; }
          .form-group label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; color: #09090b; }
          .form-group input, .form-group select { width: 100%; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; }
          .form-group input:focus, .form-group select:focus { border-color: #155724; }
          
          .btn { background-color: #155724; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 14px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;}
          .btn:hover { background-color: #2e5c2e; }
          .btn-cancel { background-color: #71717a; }
          .btn-cancel:hover { background-color: #52525b; }
          .btn-edit { background-color: #ffc107; color: #09090b; padding: 5px 12px; border-radius: 4px; text-decoration: none; font-size: 12px; font-weight: 600; display: inline-block; border: none; cursor: pointer; margin-right: 5px;}
          .btn-edit:hover { background-color: #e0a800; }

          .table-container { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 20px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); overflow-x: auto; }
          .table-container h3 { color: #09090b; font-size: 16px; font-weight: 600; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #e4e4e7; margin-top: 0;}
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
          th { background-color: #f4f4f5; color: #09090b; font-weight: 600; font-size: 13px; }
          tr:hover { background-color: #f4f4f5; }
          
          .badge { padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 700; }
          .active-badge { background-color: #d4edda; color: #155724; }
          .role-badge { background: #e4e4e7; color: #09090b; }
          
          .btn-delete { background-color: #dc2626; color: white; border: none; padding: 5px 12px; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 600; }
          .btn-delete:hover { background-color: #b91c1c; }

          .toast { min-width: 320px; max-width: 480px; text-align: left; border-radius: 8px; padding: 18px 40px 18px 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; font-size: 14px; line-height: 1.5; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
          .toast.success { background-color: #FFFFFF; border-left: 5px solid #155724; color: #09090b;}
          .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; color: white;}
        `}</style>

        {message.text && (
          <div className={`toast ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="header">
          <div>
            <h1>Manage Users</h1>
            <p>Librarians and Teachers</p>
          </div>
        </div>

        <div className="form-section" style={editingId ? { border: '2px solid #ffc107' } : {}}>
          <h3>
            {editingId ? (
              <><i className="fas fa-pen"></i> Edit User: {fullname}</>
            ) : (
              <><i className="fas fa-user-plus"></i> Add New User</>
            )}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={fullname} onChange={(e) => setFullname(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Username</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Password {editingId && '(leave blank to keep)'}</label>
                <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} required={!editingId} />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} required>
                  <option value="Librarian">Librarian</option>
                  <option value="Teacher">Teacher</option>
                </select>
              </div>
            </div>
            
            {role === 'Teacher' && (
              <div className="form-row">
                <div className="form-group">
                  <label>Assigned Section</label>
                  <select value={selectedSectionId} onChange={(e) => setSelectedSectionId(e.target.value)}>
                    <option value="">-- Select Section --</option>
                    {sections.map(s => (
                      <option key={s._id} value={s._id}>{s.grade_level} - {s.section_name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div style={{ marginTop: '10px' }}>
              <button type="submit" className="btn">
                {editingId ? <><i className="fas fa-save"></i> Update User</> : <><i className="fas fa-plus"></i> Add User</>}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="btn btn-cancel" style={{ marginLeft: '10px' }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="table-container">
          <h3>Existing Users ({users.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Username</th>
                <th>Role</th>
                <th>Advisory</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.fullname}</strong></td>
                    <td>{u.username}</td>
                    <td><span className="badge role-badge">{u.role}</span></td>
                    <td>{u.role === 'Teacher' ? `${u.advisory_grade} - ${u.advisory_section}` : '—'}</td>
                    <td><span className="badge active-badge">{u.status}</span></td>
                    <td>
                      <button onClick={() => handleEdit(u)} className="btn-edit">Edit</button>
                      <button onClick={() => handleDelete(u._id)} className="btn-delete">Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#71717a' }}>No users yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}