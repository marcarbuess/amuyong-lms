import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';

export default function TeacherLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role: 'Teacher' }),
      });

      const data = await res.json();

      if (res.ok) {
        window.location.href = '/teacher/dashboard';
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <Head>
        <title>Teacher Login - Amuyong E-Library</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <style jsx global>{`
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
        body { height: 100vh; display: flex; justify-content: center; align-items: center; background: linear-gradient(135deg, #fff 0%, #0f210f 200%); padding: 20px; }
        .login-container { display: flex; background-color: white; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); width: 100%; max-width: 900px; height: 550px; overflow: hidden; }
        .login-left { flex: 1; padding: 50px 60px; display: flex; flex-direction: column; justify-content: center; }
        .logo-container { text-align: center; margin-bottom: 20px; }
        .logo-container img { width: 100px; height: auto; object-fit: contain; }
        .login-left h2 { text-align: center; color: #1b361b; font-size: 26px; margin-bottom: 5px; }
        .login-left p.subtitle { text-align: center; color: #666; font-size: 14px; margin-bottom: 30px; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: bold; color: #333; font-size: 14px; }
        .form-group input { width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 5px; font-size: 15px; background-color: #f9f9f9; transition: 0.2s; color: #000 !important; }
        .form-group input:focus { border-color: #1b361b; outline: none; background-color: #fff; }
        .btn-submit { background-color: #1b361b; color: white; border: none; padding: 14px; width: 100%; border-radius: 5px; font-size: 16px; font-weight: bold; cursor: pointer; margin-top: 10px; transition: background-color 0.2s; }
        .btn-submit:hover { background-color: #2e5c2e; }
        .back-link { display: block; text-align: center; margin-top: 20px; color: #888; text-decoration: none; font-size: 14px; }
        .back-link:hover { color: #1b361b; text-decoration: underline; }
        .error { color: #721c24; background-color: #f8d7da; border: 1px solid #f5c6cb; padding: 10px; border-radius: 5px; margin-bottom: 20px; text-align: center; font-size: 14px; }
        .login-right { flex: 1; background-image: linear-gradient(rgba(27, 54, 27, 0.7), rgba(27, 54, 27, 0.7)), url('/images/amuyong.jpg'); background-size: cover; background-position: center; display: flex; flex-direction: column; justify-content: center; padding: 40px; color: white; position: relative; }
        .login-right h3 { font-size: 32px; margin-bottom: 15px; font-weight: 800; line-height: 1.2; }
        .login-right p { font-size: 16px; line-height: 1.6; margin-bottom: 20px; }
        .login-right .feature-list { list-style: none; margin-top: 20px; }
        .login-right .feature-list li { margin-bottom: 15px; font-size: 15px; display: flex; align-items: center; gap: 10px; }
        .login-right .feature-list li::before { content: "●"; color: #cfe8cf; font-size: 18px; }
        @media (max-width: 768px) { .login-container { flex-direction: column; height: auto; } .login-right { display: none; } .login-left { padding: 30px; } }
      `}</style>

      <div className="login-container">
        <div className="login-left">
          <div className="logo-container">
            <img src="/images/AMUYONG_LOGO-removebg-preview.png" alt="Amuyong Logo" />
          </div>
          <h2>Teacher Portal</h2>
          <p className="subtitle">Amuyong Elementary School E-Library</p>
          
          {error && <div className="error">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter your username" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
            </div>
            <button type="submit" className="btn-submit">Sign In</button>
          </form>
          
          <p style={{ textAlign: 'center', fontSize: '12px', color: '#888', marginTop: '12px' }}>
            Use your <strong>teacher email</strong> (e.g. nenita.sarabia@deped.gov.ph).
          </p>

          <Link href="/" className="back-link">← Back to Home</Link>
        </div>

        <div className="login-right">
          <h3>Organized Books.<br/>Efficient Learning.</h3>
          <p>A centralized library management system designed to support teachers in accessing educational resources seamlessly.</p>
          <ul className="feature-list">
            <li>Search and borrow books easily</li>
            <li>Track your advisory class records</li>
          </ul>
        </div>
      </div>
    </>
  );
}