import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Head from 'next/head';

export default function ManageCategories() {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });

  // Fetch user and categories on load
  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const res = await fetch('/api/admin/categories');
    const data = await res.json();
    if (Array.isArray(data)) setCategories(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_name: newCategory })
    });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      setNewCategory('');
      setIsModalOpen(false);
      fetchCategories();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      fetchCategories();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <AdminLayout user={user} activePage="categories">
      <Head>
        <title>Manage Categories - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <div style={{ color: '#09090b', fontFamily: 'Inter, Arial, sans-serif' }}>
        <style jsx>{`
          .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 25px; }
          .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
          .header p { color: #71717a; font-size: 14px; margin-top: 4px; }
          
          .btn { background-color: #155724; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 14px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;}
          .btn:hover { background-color: #2e5c2e; }

          .table-container { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 20px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); overflow-x: auto; }
          .table-container h3 { color: #09090b; font-size: 16px; font-weight: 600; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #e4e4e7; margin-top: 0;}
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
          th { background-color: #f4f4f5; color: #09090b; font-weight: 600; font-size: 13px; }
          tr:hover { background-color: #f4f4f5; }
          
          .btn-delete { background-color: #dc2626; color: white; border: none; padding: 5px 12px; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 600; }
          .btn-delete:hover { background-color: #b91c1c; }

          .modal { display: block; position: fixed; z-index: 1000; left: 0; top: 0; width: 100%; height: 100%; background-color: rgba(0,0,0,0.5); }
          .modal-content { background: #fff; margin: 10% auto; padding: 24px; border-radius: 10px; width: 80%; max-width: 420px; box-shadow: 0 4px 8px rgba(0,0,0,0.2); position: relative;}
          .close { color: #71717a; position: absolute; top: 15px; right: 15px; font-size: 28px; font-weight: bold; cursor: pointer; line-height: 1; }
          .close:hover { color: #09090b; }
          .form-group { margin-bottom: 15px; }
          .form-group label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; color: #09090b; }
          .form-group input { width: 100%; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; }
          .form-group input:focus { border-color: #155724; }
          .btn-submit { background-color: #155724; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 14px; width: 100%; }
          .btn-submit:hover { background-color: #2e5c2e; }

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
            <h1>Manage Categories</h1>
            <p>Book subjects and classifications</p>
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <button className="btn" onClick={() => setIsModalOpen(true)}>
            <i className="fas fa-plus"></i> Add New Category
          </button>
        </div>

        {isModalOpen && (
          <div className="modal">
            <div className="modal-content">
              <span className="close" onClick={() => setIsModalOpen(false)}>&times;</span>
              <h3 style={{ marginBottom: '15px', color: '#09090b', marginTop: 0 }}>Add New Category</h3>
              <form onSubmit={handleAdd}>
                <div className="form-group">
                  <label>Category Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g., History, Science" 
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    required 
                  />
                </div>
                <button type="submit" className="btn-submit">Save Category</button>
              </form>
            </div>
          </div>
        )}

        <div className="table-container">
          <h3>Existing Categories ({categories.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Books Count</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <tr key={cat._id}>
                    <td><strong>{cat.category_name}</strong></td>
                    <td>{cat.book_count}</td>
                    <td>
                      <button onClick={() => handleDelete(cat._id)} className="btn-delete">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', color: '#71717a' }}>No categories yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}