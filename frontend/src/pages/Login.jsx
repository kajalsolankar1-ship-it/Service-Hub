import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
toast.success(`Welcome back, ${user?.name?.split(' ')[0] || 'User'}! 👋`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') setForm({ email: 'admin@servicehub.com', password: 'Admin@123456' });
    else setForm({ email: 'user@servicehub.com', password: 'User@123456' });
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <Link to="/" className="auth-logo">⚡ ServiceHub</Link>
          <h2>Welcome back!</h2>
          <p>Login to manage your bookings, track services, and get exclusive offers.</p>
        </div>
        <div className="auth-illustration">🏡</div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <h2 className="auth-title">Sign In</h2>
          <p className="auth-subtitle">Don't have an account? <Link to="/register">Create one free</Link></p>

          {/* Demo credentials */}
          <div className="demo-creds">
            <p>🚀 Quick Demo Login:</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button type="button" className="demo-btn" onClick={() => fillDemo('user')}>👤 Demo User</button>
              <button type="button" className="demo-btn" onClick={() => fillDemo('admin')}>🔧 Admin</button>
            </div>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <FiMail className="input-icon" />
                <input type="email" name="email" placeholder="you@email.com" value={form.email} onChange={handleChange} required />
              </div>
            </div>
            <div className="input-group">
              <label>Password</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input type={showPw ? 'text' : 'password'} name="password" placeholder="Your password" value={form.password} onChange={handleChange} required />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)}>
                  {showPw ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
              {loading ? 'Logging in...' : 'Login to ServiceHub'}
            </button>
          </form>

          <p className="auth-alt">New here? <Link to="/register">Create your free account →</Link></p>
        </div>
      </div>
    </div>
  );
}