import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">⚡ Service<span>Hub</span></Link>
            <p>Your one-stop platform to discover, compare, and book trusted local services — from plumbers to personal trainers.</p>
            <div className="social-links">
              <a href="#!" aria-label="Facebook">🔵</a>
              <a href="#!" aria-label="Twitter">🐦</a>
              <a href="#!" aria-label="Instagram">📸</a>
              <a href="#!" aria-label="LinkedIn">💼</a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/services">All Services</Link></li>
              <li><Link to="/register">Join Us</Link></li>
              <li><Link to="/login">Login</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Top Categories</h4>
            <ul>
              <li><Link to="/services?category=Home Repair">Home Repair</Link></li>
              <li><Link to="/services?category=Healthcare">Healthcare</Link></li>
              <li><Link to="/services?category=Cleaning">Cleaning</Link></li>
              <li><Link to="/services?category=Beauty">Beauty & Salon</Link></li>
              <li><Link to="/services?category=Automotive">Automotive</Link></li>
              <li><Link to="/services?category=Education">Education</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Contact Us</h4>
            <ul>
              <li>📍 Pune, Maharashtra, India</li>
              <li>📧 hello@servicehub.in</li>
              <li>📞 +91-800-123-4567</li>
              <li>🕘 Mon–Sat, 9AM – 7PM</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} ServiceHub. Built with ❤️ for placement projects.</p>
          <div className="footer-bottom-links">
            <a href="#!">Privacy Policy</a>
            <a href="#!">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}