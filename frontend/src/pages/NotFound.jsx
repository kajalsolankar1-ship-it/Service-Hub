import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="notfound-page">
      <div className="notfound-container">
        {/* Animated 404 */}
        <div className="notfound-number">
          <span className="n4">4</span>
          <span className="n0">
            <div className="gear">⚙️</div>
          </span>
          <span className="n4">4</span>
        </div>

        <h1 className="notfound-title">Oops! Page Not Found</h1>
        <p className="notfound-desc">
          The page you're looking for doesn't exist or has been moved.
          Let's get you back on track!
        </p>

        <div className="notfound-actions">
          <button className="btn btn-outline" onClick={() => navigate(-1)}>
            ← Go Back
          </button>
          <Link to="/" className="btn btn-primary">
            🏠 Go Home
          </Link>
          <Link to="/services" className="btn btn-outline">
            Browse Services
          </Link>
        </div>

        <div className="notfound-links">
          <p>Or try one of these:</p>
          <div className="quick-links">
            <Link to="/services?category=Home Repair">🔧 Home Repair</Link>
            <Link to="/services?category=Healthcare">👨‍⚕️ Healthcare</Link>
            <Link to="/services?category=Cleaning">🧹 Cleaning</Link>
            <Link to="/services?category=Beauty">💄 Beauty</Link>
          </div>
        </div>
      </div>
    </div>
  );
}