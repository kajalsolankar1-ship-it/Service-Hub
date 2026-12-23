import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getFeatured, getCategories } from '../services/api';
import ServiceList from '../components/ServiceList';
import { FiSearch, FiArrowRight, FiShield, FiClock, FiStar, FiUsers } from 'react-icons/fi';
import './Home.css';

const STATS = [
  { icon: '🛠️', value: '500+', label: 'Services Listed' },
  { icon: '👨‍💼', value: '200+', label: 'Verified Providers' },
  { icon: '😊', value: '10K+', label: 'Happy Customers' },
  { icon: '🏙️', value: '15+', label: 'Cities Covered' },
];

const WHY_US = [
  { icon: <FiShield size={28}/>, title: 'Verified Providers', desc: 'All service providers are background-checked, licensed, and insured for your safety.' },
  { icon: <FiClock size={28}/>, title: 'Quick Response', desc: 'Get confirmed bookings within minutes. Most providers respond in under 1 hour.' },
  { icon: <FiStar size={28}/>, title: 'Rated & Reviewed', desc: 'Real reviews from real customers help you make the best choice every time.' },
  { icon: <FiUsers size={28}/>, title: 'Expert Professionals', desc: 'Skilled, experienced professionals across 12+ service categories.' },
];

export default function Home() {
  const [featured, setFeatured]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingF, setLoadingF]     = useState(true);
  const [search, setSearch]         = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getFeatured()
      .then(r => setFeatured(r.data.data))
      .catch(console.error)
      .finally(() => setLoadingF(false));
    getCategories()
      .then(r => setCategories(r.data.data.slice(0, 12)))
      .catch(console.error);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/services?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="home">
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-bg-shapes">
          <div className="shape shape-1" />
          <div className="shape shape-2" />
          <div className="shape shape-3" />
        </div>
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">🚀 India's #1 Local Services Platform</div>
            <h1 className="hero-title">
              Find Trusted Local<br/>
              <span className="gradient-text">Services Near You</span>
            </h1>
            <p className="hero-subtitle">
              Book plumbers, electricians, cleaners, doctors, tutors, and 50+ more services — all verified, rated, and at your doorstep.
            </p>

            {/* Search Bar */}
            <form className="hero-search" onSubmit={handleSearch}>
              <div className="search-wrapper">
                <FiSearch className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search services — AC repair, deep cleaning, doctor..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">Search</button>
              </div>
            </form>

            <div className="hero-tags">
              {['Plumber', 'Electrician', 'Cleaning', 'Doctor', 'Yoga', 'Car Wash'].map(t => (
                <button key={t} className="tag-btn" onClick={() => navigate(`/services?search=${t}`)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────────────────────────── */}
      <section className="stats-bar">
        <div className="container">
          <div className="stats-grid">
            {STATS.map((s, i) => (
              <div key={i} className="stat-item">
                <span className="stat-icon">{s.icon}</span>
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className="text-center" style={{marginBottom:48}}>
            <div className="section-badge">Browse by Category</div>
            <h2 className="section-title">What Are You Looking For?</h2>
            <p className="section-subtitle">Explore 12+ service categories with 50+ verified providers</p>
          </div>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <Link key={i} to={`/services?category=${encodeURIComponent(cat._id)}`} className="category-card">
                <span className="cat-icon">{getCategoryIcon(cat._id)}</span>
                <span className="cat-name">{cat._id}</span>
                <span className="cat-count">{cat.count} services</span>
              </Link>
            ))}
          </div>
          <div className="text-center" style={{marginTop:32}}>
            <Link to="/services" className="btn btn-outline">
              View All Services <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURED SERVICES ─────────────────────────────────────────────── */}
      <section className="section" style={{background:'var(--bg)'}}>
        <div className="container">
          <div className="text-center" style={{marginBottom:48}}>
            <div className="section-badge">Hand-picked</div>
            <h2 className="section-title">Featured Services</h2>
            <p className="section-subtitle">Top-rated services trusted by thousands of customers</p>
          </div>
          <ServiceList services={featured} loading={loadingF} />
          <div className="text-center" style={{marginTop:40}}>
            <Link to="/services" className="btn btn-primary btn-lg">
              Explore All Services <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* ── WHY US ────────────────────────────────────────────────────────── */}
      <section className="section why-section">
        <div className="container">
          <div className="text-center" style={{marginBottom:48}}>
            <div className="section-badge">Why ServiceHub</div>
            <h2 className="section-title">The Smarter Way to Book Services</h2>
          </div>
          <div className="why-grid">
            {WHY_US.map((w, i) => (
              <div key={i} className="why-card">
                <div className="why-icon">{w.icon}</div>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ────────────────────────────────────────────────────── */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>Ready to Get Started?</h2>
              <p>Join 10,000+ happy customers who trust ServiceHub for all their home and local service needs.</p>
              <div className="cta-btns">
                <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
                <Link to="/services" className="btn btn-outline btn-lg" style={{color:'#fff',borderColor:'rgba(255,255,255,0.5)'}}>Browse Services</Link>
              </div>
            </div>
            <div className="cta-illustration">🏡</div>
          </div>
        </div>
      </section>
    </div>
  );
}

function getCategoryIcon(cat) {
  const icons = {
    'Home Repair': '🔧', 'Electrical': '⚡', 'Cleaning': '🧹', 'Pest Control': '🐛',
    'Painting': '🖌️', 'Healthcare': '👨‍⚕️', 'Wellness': '🧘', 'Automotive': '🚗',
    'Beauty': '💄', 'Education': '📚', 'Pets': '🐾', 'Technology': '💻',
    'Events': '🎉', 'Finance': '💰', 'Legal': '⚖️', 'Interior Design': '🛋️',
    'Appliance Repair': '🔌', 'Laundry': '👔', 'Moving': '📦', 'Energy': '☀️',
    'Childcare': '👶', 'Domestic Help': '🍳',
  };
  return icons[cat] || '⚙️';
}