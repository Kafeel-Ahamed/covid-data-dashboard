import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const Sidebar = ({ visible, countriesData, onCountrySelect, selectedCountry, onExportData }) => {
  const { colors } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('cases');
  const [sortOrder, setSortOrder] = useState('desc');

  const filteredCountries = countriesData
    .filter(country => 
      country.country.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const aVal = a[sortBy] || 0;
      const bVal = b[sortBy] || 0;
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    })
    .slice(0, 50); // Limit to top 50 for performance

  const handleCountrySelect = (country) => {
    onCountrySelect(country === selectedCountry ? null : country);
  };

  return (
    <aside 
      className={`sidebar ${visible ? 'visible' : 'hidden'}`}
      style={{ 
        backgroundColor: colors.surface,
        borderRightColor: colors.border,
        color: colors.text.primary
      }}
    >
      <div className="mb-6">
        <h2 className="text-lg font-bold mb-4" style={{ color: colors.text.primary }}>
          Filters & Controls
        </h2>
        
        {/* Global Data Button */}
        <button
          onClick={() => handleCountrySelect(null)}
          className={`btn w-full mb-4 ${!selectedCountry ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            backgroundColor: !selectedCountry ? colors.primary : 'transparent',
            color: !selectedCountry ? 'white' : colors.text.primary,
            borderColor: colors.border
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M2 12h20"/>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
          </svg>
          Global Data
        </button>

        {/* Export Button */}
        <button
          onClick={onExportData}
          className="btn btn-secondary w-full mb-4"
          style={{
            backgroundColor: 'transparent',
            color: colors.text.primary,
            borderColor: colors.border
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7,10 12,15 17,10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export CSV
        </button>
      </div>

      {/* Search */}
      <div className="form-group">
        <label className="form-label" style={{ color: colors.text.secondary }}>
          Search Countries
        </label>
        <input
          type="text"
          className="form-input"
          placeholder="Type country name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            backgroundColor: colors.card,
            borderColor: colors.border,
            color: colors.text.primary
          }}
        />
      </div>

      {/* Sort Controls */}
      <div className="form-group">
        <label className="form-label" style={{ color: colors.text.secondary }}>
          Sort By
        </label>
        <select
          className="form-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            backgroundColor: colors.card,
            borderColor: colors.border,
            color: colors.text.primary
          }}
        >
          <option value="cases">Total Cases</option>
          <option value="deaths">Deaths</option>
          <option value="recovered">Recovered</option>
          <option value="active">Active Cases</option>
          <option value="todayCases">Today's Cases</option>
          <option value="todayDeaths">Today's Deaths</option>
          <option value="casesPerOneMillion">Cases per Million</option>
          <option value="deathsPerOneMillion">Deaths per Million</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label" style={{ color: colors.text.secondary }}>
          Order
        </label>
        <select
          className="form-select"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          style={{
            backgroundColor: colors.card,
            borderColor: colors.border,
            color: colors.text.primary
          }}
        >
          <option value="desc">Highest First</option>
          <option value="asc">Lowest First</option>
        </select>
      </div>

      {/* Countries List */}
      <div className="mt-6">
        <h3 className="form-label mb-2" style={{ color: colors.text.secondary }}>
          Countries ({filteredCountries.length})
        </h3>
        
        <div 
          className="countries-list"
          style={{ 
            maxHeight: '400px', 
            overflowY: 'auto',
            border: `1px solid ${colors.border}`,
            borderRadius: '8px',
            backgroundColor: colors.card
          }}
        >
          {filteredCountries.map((country) => (
            <button
              key={country.country}
              onClick={() => handleCountrySelect(country.country)}
              className={`country-item ${selectedCountry === country.country ? 'active' : ''}`}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: 'none',
                borderBottom: `1px solid ${colors.border}`,
                backgroundColor: selectedCountry === country.country ? colors.primary : 'transparent',
                color: selectedCountry === country.country ? 'white' : colors.text.primary,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => {
                if (selectedCountry !== country.country) {
                  e.target.style.backgroundColor = colors.surface;
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCountry !== country.country) {
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
            >
              <div>
                <div className="font-semibold">{country.country}</div>
                <div className="text-xs" style={{ 
                  color: selectedCountry === country.country ? 'rgba(255,255,255,0.8)' : colors.text.secondary 
                }}>
                  {country.cases?.toLocaleString()} cases
                </div>
              </div>
              {country.countryInfo?.flag && (
                <img 
                  src={country.countryInfo.flag} 
                  alt={`${country.country} flag`}
                  style={{ width: '24px', height: '16px', objectFit: 'cover', borderRadius: '2px' }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-6">
        <h3 className="form-label mb-2" style={{ color: colors.text.secondary }}>
          Quick Stats
        </h3>
        <div 
          className="quick-stats"
          style={{ 
            padding: '1rem',
            backgroundColor: colors.card,
            borderRadius: '8px',
            border: `1px solid ${colors.border}`
          }}
        >
          <div className="stat-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span className="text-sm" style={{ color: colors.text.secondary }}>Countries:</span>
            <span className="font-semibold text-sm" style={{ color: colors.text.primary }}>
              {countriesData.length}
            </span>
          </div>
          <div className="stat-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span className="text-sm" style={{ color: colors.text.secondary }}>Filtered:</span>
            <span className="font-semibold text-sm" style={{ color: colors.text.primary }}>
              {filteredCountries.length}
            </span>
          </div>
          <div className="stat-row" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="text-sm" style={{ color: colors.text.secondary }}>Selected:</span>
            <span className="font-semibold text-sm" style={{ color: colors.primary }}>
              {selectedCountry || 'Global'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;