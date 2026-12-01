import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Head from 'next/head';

export default function ManageSections() {
  const [user, setUser] = useState(null);
  const [sections, setSections] = useState([]);
  
  // Form states
  const [gradeLevel, setGradeLevel] = useState('Grade 1');
  const [sectionName, setSectionName] = useState('');
  const [editingId, setEditingId] = useState(null);
  
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    fetchSections();
  }, []);

  const fetchSections = async () => {
    const res = await fetch('/api/admin/sections');
    const data = await res.json();
    if (Array.isArray(data)) setSections(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    const isEditing = !!editingId;
    const url = '/api/admin/sections';
    const method = isEditing ? 'PUT' : 'POST';
    const body = isEditing 
      ? { id: editingId, grade_level: gradeLevel, section_name: sectionName }
      : { grade_level: gradeLevel, section_name: sectionName };

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      setSectionName('');
      setEditingId(null);
      fetchSections();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  const handleEdit = (section) => {
    setEditingId(section._id);
    setGradeLevel(section.grade_level);
    setSectionName(section.section_name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setSectionName('');
    setGradeLevel('Grade 1');
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this section?')) return;
    
    const res = await fetch(`/api/admin/sections?id=${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      fetchSections();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <AdminLayout user={user} activePage="sections">
      <Head>
        <title>Manage Sections - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <div style={{ color: '#09090b', fontFamily: 'Inter, Arial, sans-serif' }}>
        <style jsx>{`
          .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 25px; }
          .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
          .header p { color: #71717a; font-size: 14px; margin-top: 4px; }
          
          .form-section { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 24px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); margin-bottom: 20px; }
          .form-section h3 { color: #09090b; font-size: 16px; font-weight: 600; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #e4e4e7; margin-top: 0; display: flex; align-items: center; gap: 8px;}
          
          .form-row { display: flex; gap: 15px; align-items: flex-end; flex-wrap: wrap; }
          .form-group { flex: 1; min-width: 180px; }
          .form-group label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; color: #09090b; }
          .form-group select, .form-group input { width: 100%; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; }
          .form-group select:focus, .form-group input:focus { border-color: #155724; }
          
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
            <h1>Manage Grade Levels & Sections</h1>
            <p>Advisory classes assigned to teachers</p>
          </div>
        </div>

        <div className="form-section" style={editingId ? { border: '2px solid #ffc107' } : {}}>
          <h3>
            {editingId ? (
              <><i className="fas fa-pen"></i> Edit Section</>
            ) : (
              <>Add New Section</>
            )}
          </h3>
          <form onSubmit={handleSubmit} className="form-row">
            <div className="form-group">
              <label>Grade Level</label>
              <select value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} required>
                <option value="Grade 1">Grade 1</option>
                <option value="Grade 2">Grade 2</option>
                <option value="Grade 3">Grade 3</option>
                <option value="Grade 4">Grade 4</option>
                <option value="Grade 5">Grade 5</option>
                <option value="Grade 6">Grade 6</option>
              </select>
            </div>
            <div className="form-group">
              <label>Section Name</label>
              <input 
                type="text" 
                placeholder="e.g., Sampaguita" 
                value={sectionName}
                onChange={(e) => setSectionName(e.target.value)}
                required 
              />
            </div>
            <button type="submit" className="btn">
              {editingId ? <><i className="fas fa-save"></i> Update Section</> : <><i className="fas fa-plus"></i> Add Section</>}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="btn btn-cancel">
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="table-container">
          <h3>Existing Sections ({sections.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Grade Level</th>
                <th>Section Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sections.length > 0 ? (
                sections.map((sec) => (
                  <tr key={sec._id}>
                    <td><strong>{sec.grade_level}</strong></td>
                    <td>{sec.section_name}</td>
                    <td>
                      <button onClick={() => handleEdit(sec)} className="btn-edit">Edit</button>
                      <button onClick={() => handleDelete(sec._id)} className="btn-delete">Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', color: '#71717a' }}>No sections yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}