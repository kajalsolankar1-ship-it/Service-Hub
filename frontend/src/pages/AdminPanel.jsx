import React, { useState, useEffect } from 'react';
import {
  getAdminStats,
  getAdminServices,
  getAdminUsers,
  createService,
  updateService,
  deleteService,
  toggleFeatured,
  toggleVerified,
  adminDeleteUser,
} from '../services/api';
import { toast } from 'react-toastify';
import {
  FiGrid, FiList, FiUsers, FiTrash2, FiEdit,
  FiPlus, FiStar, FiCheckCircle, FiSearch,
  FiTrendingUp, FiPackage, FiX, FiSave,
} from 'react-icons/fi';
import './AdminPanel.css';

// ── Empty service form ──────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: '', category: '', subcategory: '', description: '',
  shortDescription: '', price: '', priceUnit: 'per visit',
  location: '', city: '', state: 'Maharashtra',
  provider: '', providerPhone: '', providerExperience: '',
  icon: '🔧', availability: 'Mon-Sat, 9AM-6PM',
  isVerified: false, isFeatured: false, isAvailable: true,
  features: '', tags: '',
};

const PRICE_UNITS = ['per visit','per hour','per day','per month','per project','per session','per kg','per sqft'];
const CATEGORIES  = [
  'Home Repair','Electrical','Cleaning','Pest Control','Painting',
  'Healthcare','Wellness','Automotive','Beauty','Education','Pets',
  'Technology','Events','Finance','Legal','Interior Design',
  'Appliance Repair','Laundry','Moving','Energy','Childcare','Domestic Help',
];

export default function AdminPanel() {
  const [tab, setTab]         = useState('dashboard');
  const [stats, setStats]     = useState(null);
  const [services, setServices] = useState([]);
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);

  // Service modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);

  // Search/filter
  const [search, setSearch]     = useState('');
  const [catFilter, setCatFilter] = useState('');

  // ── Load data ─────────────────────────────────────────────────────────────
  useEffect(() => { loadStats(); }, []);
  useEffect(() => {
    if (tab === 'services') loadServices();
    if (tab === 'users')    loadUsers();
    if (tab === 'dashboard') loadStats();
  }, [tab]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const r = await getAdminStats();
      setStats(r.data.data);
    } catch (e) { toast.error('Failed to load stats'); }
    finally { setLoading(false); }
  };

  const loadServices = async () => {
    try {
      setLoading(true);
      const r = await getAdminServices({ search, category: catFilter, limit: 50 });
      setServices(r.data.data);
    } catch (e) { toast.error('Failed to load services'); }
    finally { setLoading(false); }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const r = await getAdminUsers();
      setUsers(r.data.data);
    } catch (e) { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  // ── Service CRUD ──────────────────────────────────────────────────────────
  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (svc) => {
    setForm({
      ...svc,
      features: Array.isArray(svc.features) ? svc.features.join(', ') : '',
      tags:     Array.isArray(svc.tags)     ? svc.tags.join(', ')     : '',
    });
    setEditingId(svc._id);
    setShowModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price:    Number(form.price),
        features: form.features ? form.features.split(',').map(f => f.trim()).filter(Boolean) : [],
        tags:     form.tags     ? form.tags.split(',').map(t => t.trim()).filter(Boolean)     : [],
        rating:   form.rating || 4.0,
        reviewCount: form.reviewCount || 0,
      };
      if (editingId) {
        await updateService(editingId, payload);
        toast.success('✅ Service updated successfully!');
      } else {
        await createService(payload);
        toast.success('✅ Service created successfully!');
      }
      setShowModal(false);
      loadServices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteService(id);
      toast.success('Service deleted');
      setServices(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const handleToggleFeatured = async (id) => {
    try {
      await toggleFeatured(id);
      toast.success('Featured status toggled');
      setServices(prev => prev.map(s => s._id === id ? { ...s, isFeatured: !s.isFeatured } : s));
    } catch { toast.error('Failed'); }
  };

  const handleToggleVerified = async (id) => {
    try {
      await toggleVerified(id);
      setServices(prev => prev.map(s => s._id === id ? { ...s, isVerified: !s.isVerified } : s));
    } catch { toast.error('Failed'); }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await adminDeleteUser(id);
      toast.success('User deleted');
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // ── Filtered services ─────────────────────────────────────────────────────
  const filteredServices = services.filter(s => {
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.provider.toLowerCase().includes(search.toLowerCase());
    const matchCat    = !catFilter || s.category === catFilter;
    return matchSearch && matchCat;
  });

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="admin-page" style={{ paddingTop: 80 }}>
      <div className="admin-layout">
        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <aside className="admin-sidebar">
          <div className="admin-brand">
            <span className="admin-brand-icon">⚡</span>
            <div>
              <strong>ServiceHub</strong>
              <small>Admin Panel</small>
            </div>
          </div>
          <nav className="admin-nav">
            {[
              { key: 'dashboard', icon: <FiGrid />,      label: 'Dashboard' },
              { key: 'services',  icon: <FiPackage />,   label: 'Services' },
              { key: 'users',     icon: <FiUsers />,     label: 'Users' },
            ].map(item => (
              <button
                key={item.key}
                className={`admin-nav-btn ${tab === item.key ? 'active' : ''}`}
                onClick={() => setTab(item.key)}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* ── Main Content ─────────────────────────────────────────────── */}
        <main className="admin-main">
          {/* ── DASHBOARD TAB ───────────────────────────────────────────── */}
          {tab === 'dashboard' && (
            <div className="fade-in">
              <div className="admin-header">
                <h1>Dashboard Overview</h1>
                <p className="text-muted">Welcome back, Admin! Here's what's happening.</p>
              </div>

              {loading ? (
                <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div>
              ) : stats && (
                <>
                  {/* Stat Cards */}
                  <div className="stat-cards">
                    {[
                      { label: 'Total Services',  value: stats.totalServices,   icon: '🛠️',  color: '#6C63FF' },
                      { label: 'Total Users',      value: stats.totalUsers,       icon: '👥',  color: '#43E97B' },
                      { label: 'Total Bookings',   value: stats.totalBookings,    icon: '📅',  color: '#FF6584' },
                      { label: 'Verified Services',value: stats.verifiedServices, icon: '✅',  color: '#F6C90E' },
                    ].map((s, i) => (
                      <div key={i} className="stat-card">
                        <div className="stat-card-icon" style={{ background: s.color + '20', color: s.color }}>{s.icon}</div>
                        <div>
                          <div className="stat-card-value">{s.value?.toLocaleString()}</div>
                          <div className="stat-card-label">{s.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Two columns */}
                  <div className="admin-two-col">
                    {/* Category Breakdown */}
                    <div className="admin-card">
                      <h3>Services by Category</h3>
                      <div className="category-breakdown">
                        {stats.categoryBreakdown?.map((c, i) => (
                          <div key={i} className="cat-row">
                            <span className="cat-name-admin">{c._id}</span>
                            <div className="cat-bar-wrap">
                              <div className="cat-bar" style={{ width: `${(c.count / stats.totalServices) * 100}%` }} />
                            </div>
                            <span className="cat-count-admin">{c.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Top Services */}
                    <div className="admin-card">
                      <h3>Top Booked Services</h3>
                      <div className="top-services">
                        {stats.topServices?.map((s, i) => (
                          <div key={i} className="top-service-row">
                            <span className="top-rank">#{i + 1}</span>
                            <span className="top-icon">{s.icon}</span>
                            <div className="top-info">
                              <strong>{s.name}</strong>
                              <small>{s.category}</small>
                            </div>
                            <div className="top-stats">
                              <span>📅 {s.bookingCount}</span>
                              <span>⭐ {s.rating?.toFixed(1)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── SERVICES TAB ─────────────────────────────────────────────── */}
          {tab === 'services' && (
            <div className="fade-in">
              <div className="admin-header flex-between">
                <div>
                  <h1>Manage Services</h1>
                  <p className="text-muted">{filteredServices.length} services found</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}>
                  <FiPlus /> Add New Service
                </button>
              </div>

              {/* Toolbar */}
              <div className="admin-toolbar">
                <div className="admin-search">
                  <FiSearch className="search-icon-admin" />
                  <input
                    type="text"
                    placeholder="Search by name or provider..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <select
                  className="admin-select"
                  value={catFilter}
                  onChange={e => setCatFilter(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button className="btn btn-outline btn-sm" onClick={loadServices}>🔄 Refresh</button>
              </div>

              {loading ? (
                <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
              ) : (
                <div className="admin-card" style={{ padding: 0 }}>
                  <div className="services-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Service</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Rating</th>
                          <th>Bookings</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredServices.map(svc => (
                          <tr key={svc._id}>
                            <td>
                              <div className="tbl-service-name">
                                <span className="tbl-icon">{svc.icon}</span>
                                <div>
                                  <strong>{svc.name}</strong>
                                  <small>{svc.provider}</small>
                                </div>
                              </div>
                            </td>
                            <td><span className="badge badge-primary">{svc.category}</span></td>
                            <td><strong style={{ color: 'var(--primary)' }}>₹{svc.price?.toLocaleString()}</strong><br/><small>{svc.priceUnit}</small></td>
                            <td>⭐ {svc.rating?.toFixed(1)} <small>({svc.reviewCount})</small></td>
                            <td>📅 {svc.bookingCount}</td>
                            <td>
                              <div className="status-badges">
                                <button
                                  title="Toggle Verified"
                                  className={`status-btn ${svc.isVerified ? 'active-green' : ''}`}
                                  onClick={() => handleToggleVerified(svc._id)}
                                >✅</button>
                                <button
                                  title="Toggle Featured"
                                  className={`status-btn ${svc.isFeatured ? 'active-yellow' : ''}`}
                                  onClick={() => handleToggleFeatured(svc._id)}
                                >⭐</button>
                              </div>
                            </td>
                            <td>
                              <div className="tbl-actions">
                                <button className="icon-btn edit-btn" title="Edit" onClick={() => openEdit(svc)}><FiEdit /></button>
                                <button className="icon-btn del-btn" title="Delete" onClick={() => handleDelete(svc._id, svc.name)}><FiTrash2 /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredServices.length === 0 && (
                          <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No services found</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── USERS TAB ────────────────────────────────────────────────── */}
          {tab === 'users' && (
            <div className="fade-in">
              <div className="admin-header">
                <h1>Manage Users</h1>
                <p className="text-muted">{users.length} registered users</p>
              </div>

              {loading ? (
                <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
              ) : (
                <div className="admin-card" style={{ padding: 0 }}>
                  <div className="services-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Email</th>
                          <th>City</th>
                          <th>Role</th>
                          <th>Joined</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u._id}>
                            <td>
                              <div className="tbl-user">
                                <div className="tbl-avatar">{u.name?.[0]?.toUpperCase()}</div>
                                <strong>{u.name}</strong>
                              </div>
                            </td>
                            <td>{u.email}</td>
                            <td>{u.city || '—'}</td>
                            <td>
                              <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-success'}`}>
                                {u.role}
                              </span>
                            </td>
                            <td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                            <td>
                              {u.role !== 'admin' && (
                                <button className="icon-btn del-btn" title="Delete User" onClick={() => handleDeleteUser(u._id, u.name)}>
                                  <FiTrash2 />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── SERVICE MODAL ──────────────────────────────────────────────────── */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <h2>{editingId ? '✏️ Edit Service' : '➕ Add New Service'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>

            <form className="modal-form" onSubmit={handleSave}>
              <div className="modal-scroll">
                <div className="form-section-title">Basic Information</div>
                <div className="modal-grid-2">
                  <div className="input-group">
                    <label>Service Name *</label>
                    <input name="name" value={form.name} onChange={handleFormChange} required placeholder="e.g. AC Deep Cleaning" />
                  </div>
                  <div className="input-group">
                    <label>Icon (emoji) *</label>
                    <input name="icon" value={form.icon} onChange={handleFormChange} placeholder="🔧" />
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="input-group">
                    <label>Category *</label>
                    <select name="category" value={form.category} onChange={handleFormChange} required>
                      <option value="">Select category</option>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Subcategory</label>
                    <input name="subcategory" value={form.subcategory} onChange={handleFormChange} placeholder="e.g. Split AC" />
                  </div>
                </div>

                <div className="input-group">
                  <label>Short Description</label>
                  <input name="shortDescription" value={form.shortDescription} onChange={handleFormChange} placeholder="One-line description shown on cards" />
                </div>

                <div className="input-group">
                  <label>Full Description *</label>
                  <textarea name="description" value={form.description} onChange={handleFormChange} required rows={4} placeholder="Detailed service description..." />
                </div>

                <div className="form-section-title">Pricing & Location</div>
                <div className="modal-grid-3">
                  <div className="input-group">
                    <label>Price (₹) *</label>
                    <input type="number" name="price" value={form.price} onChange={handleFormChange} required min="0" placeholder="999" />
                  </div>
                  <div className="input-group">
                    <label>Price Unit *</label>
                    <select name="priceUnit" value={form.priceUnit} onChange={handleFormChange}>
                      {PRICE_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>City *</label>
                    <input name="city" value={form.city} onChange={handleFormChange} required placeholder="Pune" />
                  </div>
                </div>

                <div className="modal-grid-2">
                  <div className="input-group">
                    <label>Full Location *</label>
                    <input name="location" value={form.location} onChange={handleFormChange} required placeholder="Pune, Maharashtra" />
                  </div>
                  <div className="input-group">
                    <label>Availability</label>
                    <input name="availability" value={form.availability} onChange={handleFormChange} placeholder="Mon-Sat, 9AM-6PM" />
                  </div>
                </div>

                <div className="form-section-title">Provider Details</div>
                <div className="modal-grid-3">
                  <div className="input-group">
                    <label>Provider Name *</label>
                    <input name="provider" value={form.provider} onChange={handleFormChange} required placeholder="Company / Person name" />
                  </div>
                  <div className="input-group">
                    <label>Phone</label>
                    <input name="providerPhone" value={form.providerPhone} onChange={handleFormChange} placeholder="+91-9876543210" />
                  </div>
                  <div className="input-group">
                    <label>Experience</label>
                    <input name="providerExperience" value={form.providerExperience} onChange={handleFormChange} placeholder="10 years" />
                  </div>
                </div>

                <div className="form-section-title">Tags & Features</div>
                <div className="input-group">
                  <label>Features (comma separated)</label>
                  <input name="features" value={form.features} onChange={handleFormChange} placeholder="24/7 availability, Licensed & insured, Free estimates" />
                </div>
                <div className="input-group">
                  <label>Tags (comma separated)</label>
                  <input name="tags" value={form.tags} onChange={handleFormChange} placeholder="plumbing, emergency, leak, pipe" />
                </div>

                <div className="form-section-title">Flags</div>
                <div className="checkbox-row">
                  {[
                    { name: 'isVerified',  label: '✅ Verified Provider' },
                    { name: 'isFeatured',  label: '⭐ Featured Service' },
                    { name: 'isAvailable', label: '🟢 Currently Available' },
                  ].map(cb => (
                    <label key={cb.name} className="checkbox-label">
                      <input type="checkbox" name={cb.name} checked={!!form[cb.name]} onChange={handleFormChange} />
                      {cb.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <FiSave /> {saving ? 'Saving...' : editingId ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}