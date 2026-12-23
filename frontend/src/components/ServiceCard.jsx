import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiStar, FiClock, FiCheckCircle } from 'react-icons/fi';
import './ServiceCard.css';

export default function ServiceCard({ service }) {
  const {
    _id, name, category, icon, price, priceUnit,
    city, rating, reviewCount, shortDescription,
    isVerified, isFeatured, provider, availability
  } = service;

  return (
    <div className={`service-card fade-in ${isFeatured ? 'featured' : ''}`}>
      {/* Badges */}
      <div className="card-badges">
        {isFeatured && <span className="badge badge-warning">⭐ Featured</span>}
        {isVerified && <span className="badge badge-success"><FiCheckCircle size={10} /> Verified</span>}
      </div>

      {/* Icon + Category */}
      <div className="card-header">
        <div className="service-icon">{icon || '🔧'}</div>
        <span className="category-tag">{category}</span>
      </div>

      {/* Info */}
      <div className="card-body">
        <h3 className="service-name">{name}</h3>
        <p className="service-desc">{shortDescription || `Professional ${name.toLowerCase()} service.`}</p>

        <div className="service-meta">
          <div className="meta-item">
            <FiMapPin size={13} />
            <span>{city || 'Maharashtra'}</span>
          </div>
          <div className="meta-item">
            <FiClock size={13} />
            <span>{availability?.split(',')[0] || 'Mon-Sat'}</span>
          </div>
        </div>

        <div className="service-provider">By <strong>{provider}</strong></div>

        <div className="card-footer">
          <div className="price-block">
            <span className="price">₹{price?.toLocaleString()}</span>
            <span className="price-unit">/{priceUnit?.replace('per ', '') || 'visit'}</span>
          </div>
          <div className="rating-block">
            <FiStar className="star-icon" />
            <span>{rating?.toFixed(1)}</span>
            <span className="review-count">({reviewCount})</span>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="card-actions">
        <Link to={`/services/${_id}`} className="btn btn-primary btn-sm" style={{flex:1,justifyContent:'center'}}>
          Book Now
        </Link>
        <Link to={`/services/${_id}`} className="btn btn-outline btn-sm details-btn">
          Details
        </Link>
      </div>
    </div>
  );
}