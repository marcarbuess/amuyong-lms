import { useState, useEffect } from 'react';
import TeacherLayout from '../../components/TeacherLayout';
import Head from 'next/head';

export default function AdvisoryLogbook() {
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [years, setYears] = useState([]);
  
  // Form states
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeIn, setTimeIn] = useState(new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }));
  const [rows, setRows] = useState([{ name: '', book_id: '0', custom_book: '' }]);
  
  // Modal/Calendar states
  const [showPanel, setShowPanel] = useState(false);
  const [panelView, setPanelView] = useState('years'); // 'years', 'months', 'calendar', 'table'
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [dailyRecords, setDailyRecords] = useState([]);
  
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  useEffect(() => {
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.user) setUser(data.user);
    });
    fetchBooks();
    fetchYears();
  }, []);

  const fetchBooks = () => {
    fetch('/api/teacher/advisory-logbook?action=books').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setBooks(data);
    });
  };

  const fetchYears = () => {
    fetch('/api/teacher/advisory-logbook?action=years').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setYears(data);
    });
  };

  const handleAddRow = () => setRows([...rows, { name: '', book_id: '0', custom_book: '' }]);
  const handleRemoveRow = (index) => {
    if (rows.length > 1) {
      const newRows = [...rows];
      newRows.splice(index, 1);
      setRows(newRows);
    }
  };

  const handleRowChange = (index, field, value) => {
    const newRows = [...rows];
    newRows[index][field] = value;
    setRows(newRows);
  };

  const handleLoadAdvisory = async () => {
    const res = await fetch(`/api/teacher/advisory-logbook?action=students&date=${logDate}`);
    const students = await res.json();
    
    if (!Array.isArray(students) || students.length === 0) {
      alert('No new students to load. They may already be logged on this date.');
      return;
    }
    
    const newRows = students.map(s => ({ name: s, book_id: '0', custom_book: '' }));
    setRows(newRows);
  };

  const handleSaveLogs = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    const validRows = rows.filter(r => r.name.trim() !== '');
    if (validRows.length === 0) {
      setMessage({ text: 'Please enter at least one student name.', type: 'error' });
      setLoading(false);
      return;
    }

    const res = await fetch('/api/teacher/advisory-logbook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_logs',
        payload: { students: validRows, log_date: logDate, time_in: timeIn }
      })
    });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setMessage({ text: data.message, type: 'success' });
      setRows([{ name: '', book_id: '0', custom_book: '' }]);
      fetchYears();
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } else {
      setMessage({ text: data.error, type: 'error' });
    }
  };

  // Calendar Logic
  const openMonths = (year) => {
    setSelectedYear(year);
    setPanelView('months');
    setShowPanel(true);
  };

  const openCalendar = (monthIdx, monthName) => {
    setSelectedMonth({ idx: monthIdx, name: monthName });
    setPanelView('calendar');
  };

  const fetchDailyRecords = async (dateStr, displayDate) => {
    setSelectedDate({ str: dateStr, display: displayDate });
    setPanelView('table');
    
    const res = await fetch(`/api/teacher/advisory-logbook?action=daily_logs&date=${dateStr}`);
    const data = await res.json();
    if (Array.isArray(data)) setDailyRecords(data);
  };

  const handleEditRecord = async (log) => {
    const newName = prompt("Edit Student Name:", log.student_name);
    if (newName !== null && newName.trim() !== "") {
      const newBook = prompt("Enter Book ID number (or 0 for none):", log.book_id || '0');
      if (newBook !== null) {
        let newCustom = '';
        if (newBook === '0') {
          newCustom = prompt("Enter custom book title (leave blank if none):", log.custom_book_title || '');
          if (newCustom === null) newCustom = '';
        }
        
        await fetch('/api/teacher/advisory-logbook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'edit_log',
            payload: { log_id: log._id, student_name: newName, book_id: newBook, custom_book_title: newCustom }
          })
        });
        fetchDailyRecords(selectedDate.str, selectedDate.display);
      }
    }
  };

  const handleDeleteRecords = async (logIds) => {
    if (!confirm('Delete selected records?')) return;
    await fetch('/api/teacher/advisory-logbook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_logs', payload: { log_ids: logIds } })
    });
    fetchDailyRecords(selectedDate.str, selectedDate.display);
  };

  if (!user) return <div style={{ padding: '40px' }}>Loading...</div>;

  return (
    <TeacherLayout user={user} activePage="advisory-logbook">
      <Head>
        <title>Mini Library Borrowers - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        /* (Reused CSS from your PHP) */
        .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 25px; }
        .header h1 { color: #09090b; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; margin: 0; }
        
        .form-section { background: #fff; border-radius: 8px; border: 1px solid #e4e4e7; padding: 24px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); margin-bottom: 40px; max-width: 900px; margin-left: auto; margin-right: auto; }
        .form-section h3 { color: #09090b; font-size: 16px; font-weight: 600; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #e4e4e7; display: flex; justify-content: space-between; align-items: center; margin-top: 0;}
        
        .input-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        .input-table th, .input-table td { padding: 10px; text-align: left; border-bottom: 1px solid #e4e4e7; vertical-align: top;}
        .input-table th { background: #f8f9fa; color: #71717a; font-size: 13px; text-transform: uppercase; }
        .input-table input, .input-table select { width: 100%; padding: 8px 12px; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 14px; outline: none; margin-bottom: 5px;}
        .input-table input:focus, .input-table select:focus { border-color: #155724; }
        .input-table input[readonly] { background-color: #f4f4f5; color: #71717a; cursor: not-allowed; }
        
        .btn-add-row { background: #f4f4f5; border: 1px dashed #a1a1aa; padding: 10px; border-radius: 6px; cursor: pointer; font-weight: 600; color: #71717a; width: 100%; transition: 0.2s; margin-bottom: 15px; display: flex; justify-content: center; align-items: center; gap: 8px; }
        .btn-add-row:hover { background: #e4e4e7; color: #09090b; }
        .btn-remove { background: none; border: none; color: #dc2626; cursor: pointer; font-size: 16px; padding: 5px; transition: 0.2s;}
        .btn-remove:hover { transform: scale(1.1); }
        .btn { background-color: #155724; color: white; border: none; padding: 12px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 15px; width: 100%; transition: 0.2s; }
        .btn:hover { background-color: #2e5c2e; }
        
        .action-bar { margin-bottom: 15px; padding: 12px; background: #f0f7f0; border: 1px solid #cfe8cf; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
        .action-bar-left { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        .btn-clear { background: #dc3545; color: white; border: none; padding: 10px 18px; border-radius: 6px; cursor: pointer; font-weight: 600; transition: 0.2s; }
        
        .section-title { text-align: center; color: #71717a; font-size: 14px; font-weight: 600; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px;}
        .year-grid { display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; }
        .year-card { background: #fff; padding: 20px 40px; border-radius: 8px; border: 1px solid #e4e4e7; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); cursor: pointer; transition: 0.2s; text-align: center; }
        .year-card:hover { border-color: #155724; transform: translateY(-3px); box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .year-card h4 { color: #09090b; font-size: 24px; font-weight: 700; margin-bottom: 5px; margin-top: 0;}
        .year-card p { color: #71717a; font-size: 12px; }

        .floating-panel { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: #fff; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); width: 90%; max-width: 600px; z-index: 100; border: 1px solid #e4e4e7; }
        .floating-panel.large { max-width: 950px; } 
        .panel-header { padding: 15px 20px; border-bottom: 1px solid #e4e4e7; display: flex; justify-content: space-between; align-items: center; background: #f8f9fa; border-radius: 12px 12px 0 0; }
        .panel-header h3 { margin: 0; color: #09090b; font-size: 18px; font-weight: 600; }
        .close-btn { background: none; border: none; font-size: 24px; color: #71717a; cursor: pointer; line-height: 1; }
        .panel-body { padding: 20px; max-height: 65vh; overflow-y: auto; }

        .months-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .month-btn { background: #f4f4f5; border: 1px solid #e4e4e7; padding: 15px; border-radius: 6px; cursor: pointer; font-weight: 500; color: #09090b; text-align: center; transition: 0.2s; }
        .month-btn:hover { background: #155724; color: white; border-color: #155724; }

        .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; text-align: center; }
        .day-name { font-size: 12px; font-weight: 600; color: #71717a; margin-bottom: 5px; }
        .day-btn { background: #fff; border: 1px solid #e4e4e7; padding: 10px 0; border-radius: 6px; cursor: pointer; font-weight: 500; color: #09090b; transition: 0.2s; }
        .day-btn:hover { background: #155724; color: white; border-color: #155724; }
        .day-empty { padding: 10px 0; }

        .data-table { width: 100%; border-collapse: collapse; font-size: 14px; }
        .data-table th, .data-table td { padding: 12px; text-align: left; border-bottom: 1px solid #e4e4e7; }
        .data-table th { background: #f4f4f5; color: #09090b; font-weight: 600; }
        .data-table tr:hover { background: #f8f9fa; }
        
        .btn-edit { background: #ffc107; color: #000; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 12px; }
        .btn-delete-bulk { background: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 13px; }
        .btn-print-icon { background: #f4f4f5; border: 1px solid #e4e4e7; padding: 8px 12px; border-radius: 6px; cursor: pointer; color: #09090b; font-size: 16px; transition: 0.2s; display: flex; align-items: center; gap: 8px; font-weight: 600; text-decoration: none; }

        .toast { min-width: 320px; background-color: #333; color: #fff; border-radius: 8px; padding: 18px 40px 18px 20px; position: fixed; z-index: 9999; right: 30px; top: 30px; font-size: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
        .toast.success { background-color: #28a745; border-left: 5px solid #155724; }
        .toast.error { background-color: #dc3545; border-left: 5px solid #721c24; }
      `}</style>

      {message.text && <div className={`toast ${message.type}`}>{message.text}</div>}

      <div style={{ color: '#09090b', fontFamily: "'Inter', Arial, sans-serif" }}>
        <div className="header">
          <h1>Mini Library Borrowers</h1>
        </div>

        {/* 1. FAST INPUT FORM */}
        <div className="form-section">
          <h3><i className="fas fa-user-plus"></i> Add Students to Today's Log</h3>

          <div className="action-bar">
            <div className="action-bar-left">
              <button type="button" onClick={handleLoadAdvisory} className="btn" style={{ width: 'auto', padding: '10px 18px', background: '#2e5c2e' }}>
                <i className="fas fa-users"></i> Load Advisory Class
              </button>
              <button type="button" onClick={() => setRows([{ name: '', book_id: '0', custom_book: '' }])} className="btn-clear">
                <i className="fas fa-eraser"></i> Clear All
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#155724' }}>
              <i className="fas fa-info-circle"></i> Duplicates on selected date are skipped.
            </div>
          </div>

          <form onSubmit={handleSaveLogs}>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '15px', background: '#f8f9fa', padding: '10px', borderRadius: '6px', border: '1px solid #e4e4e7' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#333' }}>Date:</label>
                <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} required style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#333' }}>Time:</label>
                <input type="time" value={timeIn} onChange={(e) => setTimeIn(e.target.value)} required style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
              </div>
            </div>

            <table className="input-table">
              <thead>
                <tr>
                  <th style={{ width: '35%' }}>Student Name</th>
                  <th style={{ width: '20%' }}>Grade & Section</th>
                  <th style={{ width: '40%' }}>Book Borrowed</th>
                  <th style={{ width: '5%' }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={idx}>
                    <td><input type="text" value={row.name} onChange={(e) => handleRowChange(idx, 'name', e.target.value)} placeholder="Enter student name" required /></td>
                    <td><input type="text" value={`${user.advisory_grade} - ${user.advisory_section}`} readOnly /></td>
                    <td>
                      <select value={row.book_id} onChange={(e) => handleRowChange(idx, 'book_id', e.target.value)}>
                        <option value="0">Choose/Input Book</option>
                        {books.map(b => <option key={b._id} value={b._id}>{b.title}</option>)}
                        <option value="custom" style={{ fontWeight: 'bold', color: '#155724' }}>+ Type Custom Book...</option>
                      </select>
                      {row.book_id === 'custom' && (
                        <input type="text" value={row.custom_book} onChange={(e) => handleRowChange(idx, 'custom_book', e.target.value)} placeholder="Type book title here..." required />
                      )}
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <button type="button" className="btn-remove" onClick={() => handleRemoveRow(idx)}><i className="fas fa-times-circle"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button type="button" className="btn-add-row" onClick={handleAddRow}>
              <i className="fas fa-plus-circle"></i> Add Another Student Row
            </button>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Saving...' : <><i className="fas fa-save"></i> Save Log</>}
            </button>
          </form>
        </div>

        {/* 2. YEAR CONTAINERS */}
        <div className="section-title">Select a Year to View Records</div>
        <div className="year-grid">
          {years.map(yr => (
            <div className="year-card" key={yr} onClick={() => openMonths(yr)}>
              <h4>{yr}</h4>
              <p>View Months</p>
            </div>
          ))}
        </div>

        {/* 3. FLOATING PANEL (MODAL) */}
        {showPanel && (
          <div className="floating-panel large" style={panelView === 'table' ? {} : { maxWidth: '600px' }}>
            <div className="panel-header">
              <h3>
                {panelView === 'years' && 'Select Year'}
                {panelView === 'months' && `Year ${selectedYear} - Select Month`}
                {panelView === 'calendar' && `${selectedMonth.name} ${selectedYear}`}
                {panelView === 'table' && `Records for ${selectedDate.display}`}
              </h3>
              <button className="close-btn" onClick={() => setShowPanel(false)}>&times;</button>
            </div>
            <div className="panel-body">
              
              {panelView === 'months' && (
                <div className="months-grid">
                  {months.map((m, idx) => (
                    <div className="month-btn" key={m} onClick={() => openCalendar(idx + 1, m)}>
                      {m}
                    </div>
                  ))}
                </div>
              )}

              {panelView === 'calendar' && (
                <div>
                  <div style={{ marginBottom: '15px' }}>
                    <button className="close-btn" style={{ fontSize: '14px' }} onClick={() => setPanelView('months')}><i className="fas fa-arrow-left"></i> Back to Months</button>
                  </div>
                  <div className="calendar-grid">
                    <div className="day-name">Sun</div><div className="day-name">Mon</div><div className="day-name">Tue</div><div className="day-name">Wed</div><div className="day-name">Thu</div><div className="day-name">Fri</div><div className="day-name">Sat</div>
                    
                    {(() => {
                      const daysInMonth = new Date(selectedYear, selectedMonth.idx, 0).getDate();
                      const firstDay = new Date(selectedYear, selectedMonth.idx - 1, 1).getDay();
                      const cells = [];
                      
                      for (let i = 0; i < firstDay; i++) {
                        cells.push(<div className="day-empty" key={`empty-${i}`}></div>);
                      }
                      for (let d = 1; d <= daysInMonth; d++) {
                        const dateStr = `${selectedYear}-${selectedMonth.idx.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
                        const displayDate = `${selectedMonth.name} ${d}, ${selectedYear}`;
                        cells.push(
                          <div className="day-btn" key={d} onClick={() => fetchDailyRecords(dateStr, displayDate)}>
                            {d}
                          </div>
                        );
                      }
                      return cells;
                    })()}
                  </div>
                </div>
              )}

              {panelView === 'table' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #e4e4e7' }}>
                    <button className="close-btn" style={{ fontSize: '14px' }} onClick={() => setPanelView('calendar')}><i className="fas fa-arrow-left"></i> Back to Calendar</button>
                    <button className="btn-print-icon" onClick={() => window.print()}><i className="fas fa-print"></i> Print Report</button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                    <button 
                      className="btn-delete-bulk" 
                      onClick={() => {
                        const checkboxes = document.querySelectorAll('input[name="delete_log"]:checked');
                        const ids = Array.from(checkboxes).map(cb => cb.value);
                        if (ids.length > 0) handleDeleteRecords(ids);
                        else alert('Select records to delete.');
                      }}
                    >
                      <i className="fas fa-trash"></i> Delete Selected
                    </button>
                  </div>

                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '30px' }}><input type="checkbox" onChange={(e) => {
                          const checkboxes = document.querySelectorAll('input[name="delete_log"]');
                          checkboxes.forEach(cb => cb.checked = e.target.checked);
                        }} /></th>
                        <th>Student Name</th>
                        <th>Grade & Section</th>
                        <th>Book Borrowed</th>
                        <th>Time In</th>
                        <th style={{ width: '60px' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dailyRecords.length > 0 ? dailyRecords.map(row => (
                        <tr key={row._id}>
                          <td><input type="checkbox" name="delete_log" value={row._id} /></td>
                          <td><strong>{row.student_name}</strong></td>
                          <td>{row.grade} - {row.section}</td>
                          <td>{row.book_title || row.custom_book_title || 'No Book'}</td>
                          <td>{row.time_in_formatted}</td>
                          <td><button type="button" className="btn-edit" onClick={() => handleEditRecord(row)}><i className="fas fa-edit"></i></button></td>
                        </tr>
                      )) : (
                        <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No records found for this date.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}