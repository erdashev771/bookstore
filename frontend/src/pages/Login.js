import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Xato yuz berdi');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-deco"/>
      <div className="auth-card">
        <div className="auth-brand">𝔎</div>
        <h2>Xush kelibsiz</h2>
        <p>Hisobingizga kiring</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
          </div>
          <div className="form-group">
            <label>Parol</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button className="btn btn-primary auth-btn" disabled={loading} type="submit">
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </button>
        </form>
        <p className="auth-switch">Hisob yo'qmi? <Link to="/register">Ro'yxatdan o'ting</Link></p>
        <div className="auth-hint">
          <strong>Supabase Admin:</strong> Supabase Dashboard → Authentication → Users → "Make Admin" uchun profiles jadvalida role = 'admin' ga o'zgartiring
        </div>
      </div>
    </div>
  );
}

export function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      setDone(true);
    } catch (err) {
      setError(err.message || 'Xato yuz berdi');
    } finally { setLoading(false); }
  };

  if (done) return (
    <div className="auth-page">
      <div className="auth-deco"/>
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>📬</div>
        <h2>Emailni tasdiqlang</h2>
        <p style={{ color: 'var(--muted)', marginTop: 8 }}>{form.email} manziliga tasdiqlash xati yuborildi. Emailni tekshiring.</p>
        <Link to="/login" className="btn btn-primary" style={{ marginTop: 24, justifyContent: 'center', width: '100%' }}>Kirishga o'tish</Link>
      </div>
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-deco"/>
      <div className="auth-card">
        <div className="auth-brand">𝔎</div>
        <h2>Ro'yxatdan o'ting</h2>
        <p>Yangi hisob yarating</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Ism</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ism Familiya" required autoFocus />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>Parol</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Kamida 6 belgi" required minLength={6} />
          </div>
          <button className="btn btn-primary auth-btn" disabled={loading} type="submit">
            {loading ? 'Yaratilmoqda...' : "Ro'yxatdan o'tish"}
          </button>
        </form>
        <p className="auth-switch">Hisob bormi? <Link to="/login">Kiring</Link></p>
      </div>
    </div>
  );
}

export default Login;
