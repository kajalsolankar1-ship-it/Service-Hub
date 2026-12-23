import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock, FiPhone, FiMapPin, FiEye, FiEyeOff } from 'react-icons/fi';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '', phone: '', city: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match!');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const user = await register({ name: form.name, email: form.email, password: form.password, phone: form.phone, city: form.city });
toast.success(`Welcome to ServiceHub, ${user?.name?.split(' ')[0] || 'User'}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <Link to="/" className="auth-logo">⚡ ServiceHub</Link>
          <h2>Join ServiceHub!</h2>
          <p>Create your account and get access to 500+ local services — all at your fingertips.</p>
        </div>
        <ul className="auth-benefits">
          {['Book services in 60 seconds','Verified & trusted providers','24/7 customer support','Exclusive member discounts'].map((b, i) => (
            <li key={i}>✅ {b}</li>
          ))}
        </ul>
        <div className="auth-illustration" style={{fontSize:'6rem'}}>🚀</div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Already have an account? <Link to="/login">Sign in</Link></p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Full Name *</label>
              <div className="input-with-icon">
                <FiUser className="input-icon" />
                <input type="text" name="name" placeholder="John Doe" value={form.name} onChange={handleChange} required />
              </div>
            </div>
            <div className="input-group">
              <label>Email Address *</label>
              <div className="input-with-icon">
                <FiMail className="input-icon" />
                <input type="email" name="email" placeholder="you@email.com" value={form.email} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="input-group">
                <label>Phone</label>
                <div className="input-with-icon">
                  <FiPhone className="input-icon" />
                  <input type="tel" name="phone" placeholder="+91 9876543210" value={form.phone} onChange={handleChange} />
                </div>
              </div>
              <div className="input-group">
                <label>City</label>
                <div className="input-with-icon">
                  <FiMapPin className="input-icon" />
                  <input type="text" name="city" placeholder="Pune" value={form.city} onChange={handleChange} />
                </div>
              </div>
            </div>
            <div className="input-group">
              <label>Password *</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input type={showPw ? 'text' : 'password'} name="password" placeholder="Min. 6 characters" value={form.password} onChange={handleChange} required />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)}>{showPw ? <FiEyeOff /> : <FiEye />}</button>
              </div>
            </div>
            <div className="input-group">
              <label>Confirm Password *</label>
              <div className="input-with-icon">
                <FiLock className="input-icon" />
                <input type="password" name="confirm" placeholder="Repeat password" value={form.confirm} onChange={handleChange} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
              {loading ? 'Creating Account...' : '🎉 Create Free Account'}
            </button>
          </form>
          <p className="auth-alt">Already a member? <Link to="/login">Login here →</Link></p>
        </div>
      </div>
    </div>
  );
}