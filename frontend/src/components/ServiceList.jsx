import React from 'react';
import ServiceCard from './ServiceCard';
import './ServiceList.css';

export default function ServiceList({ services, loading, emptyMessage = 'No services found.' }) {
  if (loading) {
    return (
      <div className="services-grid">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-header" />
            <div className="skeleton-body">
              <div className="skeleton-line w80" />
              <div className="skeleton-line w60" />
              <div className="skeleton-line w40" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!services || services.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔍</div>
        <h3>No Results Found</h3>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="services-grid">
      {services.map(service => (
        <ServiceCard key={service._id} service={service} />
      ))}
    </div>
  );
}