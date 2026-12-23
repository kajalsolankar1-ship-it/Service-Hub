import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyBookings, cancelBooking, updateProfile } from '../services/api';
import { toast } from 'react-toastify';
import { FiUser, FiBookmark, FiSettings, FiX, FiCalendar } from 'react-icons/fi';
import './Dashboard.css';

const STATUS_COLORS = { confirmed: 'badge-success', pending: 'badge-warning', cancelled: 'badge-danger', completed: 'badge-primary' };

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [tab, setTab]             = useState('bookings');
  const [bookings, setBookings]   = useState([]);
  const [loadingB, setLoadingB]   = useState(true);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '' });
  const [savingP, setSavingP]     = useState(false);

  useEffect(() => {
    getMyBookings()
      .then(r => setBookings(r.data.data))
      .catch(console.error)
      .finally(() => setLoadingB(false));
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await cancelBooking(bookingId);
      toast.success('Booking cancelled');
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: 'cancelled' } : b));
    } catch (err) {
      toast.error('Failed to cancel booking');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingP(true);
    try {
      const res = await updateProfile(profileForm);
      const updated = { ...user, ...res.data.data };
      localStorage.setItem('servicehub_user', JSON.stringify(updated));
      setUser(updated);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setSavingP(false);
    }
  };

  return (
    <div className="dashboard" style={{ paddingTop: 80 }}>
      <div className="container" style={{ paddingTop: 40, paddingBottom: 64 }}>
        {/* Header */}
        <div className="dashboard-header">
          <div className="dash-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <h1 className="page-title" style={{ marginBottom: 4 }}>Hello, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-muted">{user?.email} · {user?.city || 'Set your city'}</p>
            {user?.role === 'admin' && <Link to="/admin" className="badge badge-primary" style={{marginTop:6,display:'inline-flex'}}>⚙️ Go to Admin Panel</Link>}
          </div>
        </div>

        {/* Tabs */}
        <div className="dash-tabs">
          {[
            { key: 'bookings', label: 'My Bookings', icon: <FiCalendar /> },
            { key: 'profile',  label: 'My Profile',  icon: <FiUser /> },
          ].map(t => (
            <button key={t.key} className={`dash-tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Bookings Tab */}
        {tab === 'bookings' && (
          <div className="dash-section fade-in">
            <div className="flex-between" style={{ marginBottom: 20 }}>
              <h2>Your Bookings ({bookings.length})</h2>
              <Link to="/services" className="btn btn-primary btn-sm">+ Book a Service</Link>
            </div>
            {loadingB ? (
              <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
            ) : bookings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📅</div>
                <h3>No Bookings Yet</h3>
                <p>Browse our services and make your first booking!</p>
                <Link to="/services" className="btn btn-primary" style={{ marginTop: 16 }}>Explore Services</Link>
              </div>
            ) : (
              <div className="bookings-list">
                {bookings.map((b, i) => (
                  <div key={i} className="booking-item card">
                    <div className="booking-info">
                      <h4>{b.serviceName}</h4>
                      <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: 4 }}>
                        📅 {b.date ? new Date(b.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Date not set'}
                      </p>
                      {b.notes && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>📝 {b.notes}</p>}
                      <p style={{ marginTop: 6, fontWeight: 700, color: 'var(--primary)' }}>₹{b.totalPrice?.toLocaleString()}</p>
                    </div>
                    <div className="booking-actions">
                      <span className={`badge ${STATUS_COLORS[b.status] || 'badge-primary'}`}>{b.status}</span>
                      {b.status !== 'cancelled' && b.status !== 'completed' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancel(b._id)}>
                          <FiX size={13} /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {tab === 'profile' && (
          <div className="dash-section fade-in" style={{ maxWidth: 500 }}>
            <h2 style={{ marginBottom: 24 }}>Edit Profile</h2>
            <form onSubmit={handleSaveProfile}>
              <div className="input-group">
                <label>Full Name</label>
                <input type="text" value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="input-group">
                <label>Email (cannot change)</label>
                <input type="email" value={user?.email} disabled style={{ background: '#f7f8fc', cursor: 'not-allowed' }} />
              </div>
              <div className="input-group">
                <label>Phone</label>
                <input type="tel" value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 9876543210" />
              </div>
              <div className="input-group">
                <label>City</label>
                <input type="text" value={profileForm.city} onChange={e => setProfileForm(p => ({ ...p, city: e.target.value }))} placeholder="Pune" />
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingP}>
                {savingP ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}