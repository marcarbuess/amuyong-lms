import { useState, useEffect } from 'react';
import LibrarianLayout from '../../components/LibrarianLayout';
import Head from 'next/head';

export default function AddBook() {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    category_id: '',
    quantity: 1
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    
    // Fetch categories for the dropdown
    fetch('/api/librarian/add-book')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCategories(data);
      });
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    const res = await fetch('/api/librarian/add-book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      setFormData({ title: '', author: '', isbn: '', category_id: '', quantity: 1 });
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <LibrarianLayout user={user} activePage="add-book">
      <Head>
        <title>Add Book - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .main-content { flex: 1; padding: 40px; height: 100vh; overflow-y: auto; display: flex; flex-direction: column; align-items: center; }
        .header { display: flex; justify-content: center; align-items: center; margin-bottom: 30px; width: 100%; max-width: 600px; }
        .header h1 { color: #09090b; font-size: 30px; font-weight: 900; letter-spacing: 1px; margin-top: 50px; }
        .form-section { background-color: #ffffff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 30px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); width: 100%; max-width: 600px; }
        .form-row { display: flex; gap: 15px; margin-bottom: 15px; flex-wrap: wrap; }
        .form-group { flex: 1; min-width: 200px; margin-bottom: 10px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; font-size: 13px; color: #09090b; }
        .form-group input, .form-group select { width: 100%; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; transition: border-color 0.2s; }
        .form-group input:focus, .form-group select:focus { border-color: #18181b; }
        .btn { background-color: #155724; color: white; border: none; padding: 12px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; width: 100%; font-size: 14px; transition: background-color 0.2s; margin-top: 10px; }
        .btn:hover { background-color: #333; }
        .btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .toast { min-width: 350px; background-color: #333; color: #333; text-align: left; border-radius: 8px; padding: 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; opacity: 1; transition: opacity 0.5s, top 0.5s; }
        .toast.success { background-color: #fff; border-left: 5px solid #155724; }
        .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; }
      `}</style>

      {message.text && (
        <div className={`toast ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="header">
        <h1>Add New Book</h1>
      </div>

      <div className="form-section">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Book Title *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Author *</label>
              <input type="text" name="author" value={formData.author} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>ISBN *</label>
              <input type="text" name="isbn" value={formData.isbn} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select name="category_id" value={formData.category_id} onChange={handleChange} required>
                <option value="">-- Select --</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.category_name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Quantity *</label>
              <input type="number" name="quantity" min="1" value={formData.quantity} onChange={handleChange} required />
            </div>
          </div>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Saving...' : 'Save Book'}
          </button>
        </form>
      </div>
    </LibrarianLayout>
  );
}