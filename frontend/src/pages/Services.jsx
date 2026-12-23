import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getServices, getCategories } from '../services/api';
import ServiceList from '../components/ServiceList';
import { FiSearch, FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import './Services.css';

const SORT_OPTIONS = [
  { value: 'newest',    label: 'Newest First' },
  { value: 'rating',    label: 'Highest Rated' },
  { value: 'popular',   label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc',label: 'Price: High to Low' },
];

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [services, setServices]         = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [pagination, setPagination]     = useState({});
  const [showFilters, setShowFilters]   = useState(false);

  const [filters, setFilters] = useState({
    search:   searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    sort:     'newest',
    page:     1,
    limit:    12,
    minPrice: '',
    maxPrice: '',
  });

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const res = await getServices(params);
      setServices(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  useEffect(() => {
    getCategories().then(r => setCategories(r.data.data)).catch(console.error);
  }, []);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    if (key === 'search') setSearchParams({ search: value });
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', sort: 'newest', page: 1, limit: 12, minPrice: '', maxPrice: '' });
    setSearchParams({});
  };

  const hasActiveFilters = filters.search || filters.category || filters.minPrice || filters.maxPrice;

  return (
    <div className="services-page" style={{ paddingTop: 80 }}>
      {/* ── Page Header */}
      <div className="services-header">
        <div className="container">
          <h1 className="page-title">Explore Services</h1>
          <p className="text-muted">
            {pagination.total ? `${pagination.total} services found` : 'Find the perfect service for your needs'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
        <div className="services-layout">
          {/* ── Sidebar Filters */}
          <aside className={`filters-sidebar ${showFilters ? 'open' : ''}`}>
            <div className="filters-header">
              <h3>Filters</h3>
              {hasActiveFilters && (
                <button className="clear-btn" onClick={clearFilters}><FiX size={14}/> Clear All</button>
              )}
            </div>

            {/* Search */}
            <div className="filter-group">
              <label>Search</label>
              <div className="filter-search">
                <FiSearch className="fs-icon" />
                <input
                  type="text"
                  placeholder="Service name, keyword..."
                  value={filters.search}
                  onChange={e => updateFilter('search', e.target.value)}
                />
              </div>
            </div>

            {/* Category */}
            <div className="filter-group">
              <label>Category</label>
              <div className="category-list">
                <button
                  className={`cat-filter-btn ${!filters.category ? 'active' : ''}`}
                  onClick={() => updateFilter('category', '')}
                >All Categories</button>
                {categories.map((cat, i) => (
                  <button
                    key={i}
                    className={`cat-filter-btn ${filters.category === cat._id ? 'active' : ''}`}
                    onClick={() => updateFilter('category', cat._id)}
                  >
                    {cat._id} <span>({cat.count})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="filter-group">
              <label>Price Range (₹)</label>
              <div className="price-range">
                <input type="number" placeholder="Min" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} />
                <span>—</span>
                <input type="number" placeholder="Max" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} />
              </div>
            </div>
          </aside>

          {/* ── Main Content */}
          <div className="services-main">
            {/* Toolbar */}
            <div className="services-toolbar">
              <button className="filter-toggle-btn" onClick={() => setShowFilters(!showFilters)}>
                <FiFilter /> Filters {hasActiveFilters && <span className="filter-dot" />}
              </button>
              <div className="sort-select">
                <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}>
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <FiChevronDown className="select-arrow" />
              </div>
            </div>

            {/* Active filter tags */}
            {hasActiveFilters && (
              <div className="active-filters">
                {filters.search   && <span className="filter-tag">{filters.search} <button onClick={() => updateFilter('search', '')}>×</button></span>}
                {filters.category && <span className="filter-tag">{filters.category} <button onClick={() => updateFilter('category', '')}>×</button></span>}
                {filters.minPrice && <span className="filter-tag">Min ₹{filters.minPrice} <button onClick={() => updateFilter('minPrice', '')}>×</button></span>}
                {filters.maxPrice && <span className="filter-tag">Max ₹{filters.maxPrice} <button onClick={() => updateFilter('maxPrice', '')}>×</button></span>}
              </div>
            )}

            <ServiceList services={services} loading={loading} />

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button disabled={filters.page <= 1} onClick={() => setFilters(p => ({...p, page: p.page-1}))}>← Prev</button>
                {[...Array(pagination.pages)].map((_, i) => (
                  <button
                    key={i}
                    className={filters.page === i+1 ? 'active' : ''}
                    onClick={() => setFilters(p => ({...p, page: i+1}))}
                  >{i+1}</button>
                ))}
                <button disabled={filters.page >= pagination.pages} onClick={() => setFilters(p => ({...p, page: p.page+1}))}>Next →</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}