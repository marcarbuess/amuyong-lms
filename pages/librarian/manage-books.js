import { useState, useEffect } from 'react';
import LibrarianLayout from '../../components/LibrarianLayout';
import Head from 'next/head';

export default function ManageBooks() {
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    fetchBooks();
    fetchCategories();
  }, []);

  const fetchBooks = async () => {
    const res = await fetch('/api/librarian/manage-books');
    const data = await res.json();
    if (Array.isArray(data)) setBooks(data);
  };

  const fetchCategories = async () => {
    const res = await fetch('/api/librarian/add-book'); // Reusing the category fetch
    const data = await res.json();
    if (Array.isArray(data)) setCategories(data);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this book?')) return;
    
    const res = await fetch(`/api/librarian/manage-books?id=${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      fetchBooks();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    }
  };

  const handleEditClick = (book) => {
    setEditBook({ ...book });
    setIsModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/librarian/manage-books', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editBook)
    });
    const data = await res.json();

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      setIsModalOpen(false);
      fetchBooks();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      alert(data.error);
    }
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(search.toLowerCase()) || 
    b.author.toLowerCase().includes(search.toLowerCase()) || 
    b.isbn.includes(search) ||
    b.category_name.toLowerCase().includes(search.toLowerCase())
  );

  // Helper to format author string
  const formatAuthors = (authorString) => {
    if (!authorString) return '';
    return authorString.split(',').map(a => a.trim()).join(', ');
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <LibrarianLayout user={user} activePage="manage-books">
      <Head>
        <title>Book Inventory - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        .header { display: flex; justify-content: center; align-items: center; margin-bottom: 30px; }
        .header h1 { color: #09090b; font-size: 24px; font-weight: 700; letter-spacing: 1px; margin-top: 30px; }
        
        .table-container { background-color: #ffffff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 20px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); overflow-x: auto; }
        .search-bar { display: flex; gap: 10px; margin-bottom: 20px; }
        .search-bar input { flex: 1; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none;}
        .search-bar input:focus { border-color: #155724; }
        
        .btn { background-color: #155724; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; text-decoration: none; display: inline-block; font-size: 14px; }
        .btn:hover { background-color: #333; }
        .btn-clear { background-color: #71717a; }
        .btn-clear:hover { background-color: #52525b; }
        
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
        th { background-color: #f4f4f5; color: #09090b; font-weight: 600; }
        tr:hover { background-color: #f4f4f5; }
        
        .stock-badge { padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }
        .in-stock { background-color: #d4edda; color: #155724; }
        .out-stock { background-color: #f8d7da; color: #721c24; }
        
        .btn-edit { background-color: #18181b; color: white; padding: 5px 10px; border-radius: 4px; text-decoration: none; font-size: 12px; font-weight: 500; transition: 0.2s; border: none; cursor: pointer; margin-right: 5px;}
        .btn-edit:hover { background-color: #333; }
        .btn-delete { background-color: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 500; transition: 0.2s; }
        .btn-delete:hover { background-color: #a71d2a; }
        
        /* Modal */
        .modal { display: block; position: fixed; z-index: 1000; left: 0; top: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.5); }
        .modal-content { background-color: #fefefe; margin: 5% auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 8px; width: 80%; max-width: 600px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); }
        .close { color: #aaa; float: right; font-size: 28px; font-weight: bold; cursor: pointer; }
        .close:hover { color: black; }
        .form-row { display: flex; gap: 15px; margin-bottom: 15px; flex-wrap: wrap; }
        .form-group { flex: 1; min-width: 200px; margin-bottom: 10px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; font-size: 13px; color: #09090b; }
        .form-group input, .form-group select { width: 100%; padding: 10px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; }
        
        .toast { min-width: 350px; background-color: #333; color: #333; text-align: left; border-radius: 8px; padding: 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; opacity: 1; transition: opacity 0.5s, top 0.5s; }
        .toast.success { background-color: #fff; border-left: 5px solid #155724; }
        .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; }
        .author-list { font-size: 12px; color: #52525b; line-height: 1.4; }
      `}</style>

      {message.text && (
        <div className={`toast ${message.type}`}>
          {message.text}
        </div>
      )}

      {isModalOpen && editBook && (
        <div className="modal">
          <div className="modal-content">
            <span className="close" onClick={() => setIsModalOpen(false)}>&times;</span>
            <h3 style={{ marginBottom: '15px', color: '#09090b' }}>Edit Book: {editBook.title}</h3>
            <form onSubmit={handleUpdate}>
              <div className="form-row">
                <div className="form-group">
                  <label>Book Title *</label>
                  <input type="text" value={editBook.title} onChange={e => setEditBook({...editBook, title: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Author(s) *</label>
                  <input type="text" value={editBook.author} onChange={e => setEditBook({...editBook, author: e.target.value})} placeholder="Separate multiple authors with commas" required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>ISBN *</label>
                  <input type="text" value={editBook.isbn} onChange={e => setEditBook({...editBook, isbn: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select value={editBook.category_id} onChange={e => setEditBook({...editBook, category_id: e.target.value})} required>
                    <option value="">-- Select Category --</option>
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.category_name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Total Quantity *</label>
                  <input type="number" value={editBook.total_quantity} onChange={e => setEditBook({...editBook, total_quantity: e.target.value})} min="1" required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Availability Status *</label>
                  <select value={editBook.available_quantity > 0 ? 'Available' : 'Out of Stock'} onChange={e => setEditBook({...editBook, available_quantity: e.target.value === 'Available' ? editBook.total_quantity : 0})} required>
                    <option value="Available">Available</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn" style={{ width: '100%', marginTop: '10px' }}>Update Book</button>
            </form>
          </div>
        </div>
      )}

      <div className="header">
        <h1>Book Inventory</h1>
      </div>

      <div className="table-container">
        <div className="search-bar">
          <input 
            type="text" 
            placeholder="Search by title, author, ISBN, or subject..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="btn btn-clear" onClick={() => setSearch('')}>Clear</button>
          )}
        </div>

        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>Total Qty</th>
              <th>Available</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.length > 0 ? (
              filteredBooks.map(book => {
                const isAvailable = book.available_quantity > 0;
                return (
                  <tr key={book._id}>
                    <td><strong>{book.title}</strong></td>
                    <td><div className="author-list">{formatAuthors(book.author)}</div></td>
                    <td>{book.category_name}</td>
                    <td>{book.total_quantity}</td>
                    <td>{book.available_quantity}</td>
                    <td>
                      <span className={`stock-badge ${isAvailable ? 'in-stock' : 'out-stock'}`}>
                        {isAvailable ? 'Available' : 'Out of Stock'}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => handleEditClick(book)} className="btn-edit">Edit</button>
                      <button onClick={() => handleDelete(book._id)} className="btn-delete">Delete</button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>No books found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </LibrarianLayout>
  );
}