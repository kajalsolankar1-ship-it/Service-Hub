import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getServiceById, createBooking, addReview } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiMapPin, FiClock, FiPhone, FiStar, FiCheckCircle, FiArrowLeft, FiCalendar } from 'react-icons/fi';
import './ServiceDetail.css';

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [service, setService]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [booking, setBooking]     = useState(false);
  const [bookDate, setBookDate]   = useState('');
  const [bookNotes, setBookNotes] = useState('');
  const [showBook, setShowBook]   = useState(false);

  const [rating, setRating]       = useState(5);
  const [comment, setComment]     = useState('');
  const [submittingR, setSubmittingR] = useState(false);

  useEffect(() => {
    setLoading(true);
    getServiceById(id)
      .then(r => setService(r.data.data))
      .catch(() => { toast.error('Service not found'); navigate('/services'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setBooking(true);
    try {
      await createBooking({ serviceId: id, date: bookDate, notes: bookNotes });
      toast.success(`🎉 Booking confirmed for "${service.name}"!`);
      setShowBook(false);
      // Refresh booking count
      const r = await getServiceById(id);
      setService(r.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmittingR(true);
    try {
      await addReview(id, { rating, comment });
      toast.success('Review submitted!');
      setComment('');
      const r = await getServiceById(id);
      setService(r.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    } finally {
      setSubmittingR(false);
    }
  };

  if (loading) return <div className="loading-screen" style={{paddingTop:80}}><div className="spinner" /><p>Loading service details...</p></div>;
  if (!service) return null;

  return (
    <div className="service-detail" style={{ paddingTop: 80 }}>
      {/* Breadcrumb */}
      <div className="breadcrumb-bar">
        <div className="container">
          <button className="back-btn" onClick={() => navigate(-1)}><FiArrowLeft /> Back to Services</button>
          <span> / {service.category} / {service.name}</span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
        <div className="detail-layout">
          {/* ── Left Column */}
          <div className="detail-main">
            {/* Hero Card */}
            <div className="detail-hero card">
              <div className="detail-hero-top">
                <div className="detail-icon">{service.icon}</div>
                <div>
                  <div className="detail-badges">
                    <span className="badge badge-primary">{service.category}</span>
                    {service.isVerified && <span className="badge badge-success"><FiCheckCircle size={11}/> Verified</span>}
                    {service.isFeatured && <span className="badge badge-warning">⭐ Featured</span>}
                  </div>
                  <h1 className="detail-title">{service.name}</h1>
                  <p className="detail-provider">By <strong>{service.provider}</strong> · {service.providerExperience} experience</p>
                  <div className="detail-rating">
                    {[...Array(5)].map((_, i) => (
                      <FiStar key={i} className={i < Math.round(service.rating) ? 'star-filled' : 'star-empty'} />
                    ))}
                    <span><strong>{service.rating?.toFixed(1)}</strong> ({service.reviewCount} reviews)</span>
                    <span className="dot">·</span>
                    <span>{service.bookingCount} bookings</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="card" style={{ padding: 28, marginTop: 20 }}>
              <h2>About This Service</h2>
              <p style={{ marginTop: 12, lineHeight: 1.8, color: 'var(--text)' }}>{service.description}</p>

              {service.features?.length > 0 && (
                <div className="features-grid" style={{ marginTop: 20 }}>
                  <h3 style={{ marginBottom: 12 }}>What's Included</h3>
                  <div className="features-list">
                    {service.features.map((f, i) => (
                      <div key={i} className="feature-item">
                        <FiCheckCircle className="check-icon" /> {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {service.tags?.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <h3 style={{ marginBottom: 10 }}>Tags</h3>
                  <div className="tags-wrap">
                    {service.tags.map((t, i) => <span key={i} className="tag">#{t}</span>)}
                  </div>
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="card" style={{ padding: 28, marginTop: 20 }}>
              <h2>Customer Reviews ({service.reviewCount})</h2>

              {/* Add Review Form */}
              {user ? (
                <form className="review-form" onSubmit={handleReview}>
                  <h4>Write a Review</h4>
                  <div className="star-select">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button" onClick={() => setRating(s)} className={s <= rating ? 'star-on' : 'star-off'}>★</button>
                    ))}
                    <span>{rating}/5</span>
                  </div>
                  <textarea
                    placeholder="Share your experience..."
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    required
                    rows={3}
                  />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submittingR}>
                    {submittingR ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p style={{ color: 'var(--text-muted)', margin: '16px 0' }}>
                  <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</Link> to write a review.
                </p>
              )}

              {/* Reviews List */}
              {service.reviews?.length > 0 ? (
                <div className="reviews-list">
                  {service.reviews.slice().reverse().map((rev, i) => (
                    <div key={i} className="review-item">
                      <div className="review-header">
                        <div className="review-avatar">{rev.name?.[0]?.toUpperCase()}</div>
                        <div>
                          <strong>{rev.name}</strong>
                          <div className="stars">{'★'.repeat(rev.rating)}{'☆'.repeat(5-rev.rating)}</div>
                        </div>
                        <span className="review-date">{new Date(rev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <p className="review-text">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : <p style={{ color: 'var(--text-muted)', marginTop: 12 }}>No reviews yet. Be the first!</p>}
            </div>
          </div>

          {/* ── Right Column — Booking Card */}
          <div className="detail-sidebar">
            <div className="booking-card card">
              <div className="price-header">
                <span className="big-price">₹{service.price?.toLocaleString()}</span>
                <span className="big-unit">/ {service.priceUnit?.replace('per ', '')}</span>
              </div>

              <div className="service-info-list">
                <div className="info-row"><FiMapPin /> <span><strong>Location:</strong> {service.location}</span></div>
                <div className="info-row"><FiClock /> <span><strong>Available:</strong> {service.availability}</span></div>
                {service.providerPhone && <div className="info-row"><FiPhone /> <span>{service.providerPhone}</span></div>}
                <div className="info-row"><FiCalendar /> <span><strong>Response:</strong> {service.responseTime}</span></div>
              </div>

              {!showBook ? (
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                  onClick={() => user ? setShowBook(true) : navigate('/login')}>
                  {user ? '📅 Book This Service' : '🔐 Login to Book'}
                </button>
              ) : (
                <form className="booking-form" onSubmit={handleBook}>
                  <h4>Confirm Booking</h4>
                  <div className="input-group">
                    <label>Preferred Date</label>
                    <input type="date" value={bookDate} onChange={e => setBookDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="input-group">
                    <label>Notes (optional)</label>
                    <textarea placeholder="Describe your requirements..." value={bookNotes} onChange={e => setBookNotes(e.target.value)} rows={2} />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={booking} style={{ flex: 1, justifyContent: 'center' }}>
                      {booking ? 'Booking...' : 'Confirm'}
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowBook(false)}>Cancel</button>
                  </div>
                </form>
              )}

              {service.isVerified && (
                <div className="trust-badge">
                  <FiCheckCircle style={{ color: '#27AE60' }} />
                  <span>Verified & Background Checked Provider</span>
                </div>
              )}
            </div>

            {/* Provider Card */}
            <div className="card" style={{ padding: 20, marginTop: 16 }}>
              <h4 style={{ marginBottom: 12 }}>Provider Details</h4>
              <div className="provider-avatar">{service.provider?.[0]?.toUpperCase()}</div>
              <strong style={{ display: 'block', marginTop: 10 }}>{service.provider}</strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {service.providerExperience} of experience
              </p>
              {service.providerEmail && <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>{service.providerEmail}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}