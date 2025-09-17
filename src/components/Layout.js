import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useCovidData } from '../hooks/useCovidData';
import { useAutoRefresh } from '../hooks/useUtilities';
import Header from './Header';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import AutoRefreshControl from './AutoRefreshControl';
import { CSVLink } from 'react-csv';

const Layout = () => {
  const { colors } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  
  const {
    globalData,
    countriesData,
    historicalData,
    loading,
    error,
    lastUpdated,
    refreshData
  } = useCovidData();

  const autoRefresh = useAutoRefresh(refreshData, 300000); // 5 minutes

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarVisible(false);
      } else {
        setSidebarVisible(true);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Call on mount

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    // Auto-close sidebar on mobile after selection
    if (isMobile) {
      setSidebarVisible(false);
    }
  };

  // Prepare CSV data
  const csvData = selectedCountry 
    ? countriesData.filter(c => c.country === selectedCountry)
    : countriesData;

  const csvHeaders = [
    { label: 'Country', key: 'country' },
    { label: 'Total Cases', key: 'cases' },
    { label: 'New Cases Today', key: 'todayCases' },
    { label: 'Total Deaths', key: 'deaths' },
    { label: 'New Deaths Today', key: 'todayDeaths' },
    { label: 'Total Recovered', key: 'recovered' },
    { label: 'New Recovered Today', key: 'todayRecovered' },
    { label: 'Active Cases', key: 'active' },
    { label: 'Critical Cases', key: 'critical' },
    { label: 'Cases per Million', key: 'casesPerOneMillion' },
    { label: 'Deaths per Million', key: 'deathsPerOneMillion' },
    { label: 'Tests', key: 'tests' },
    { label: 'Tests per Million', key: 'testsPerOneMillion' },
    { label: 'Population', key: 'population' },
    { label: 'Continent', key: 'continent' }
  ];

  return (
    <div className="dashboard-container" style={{ backgroundColor: colors.background }}>
      {/* Mobile overlay */}
      {isMobile && sidebarVisible && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999
          }}
          onClick={() => setSidebarVisible(false)}
        />
      )}

      <Sidebar
        visible={sidebarVisible}
        countriesData={countriesData}
        onCountrySelect={handleCountrySelect}
        selectedCountry={selectedCountry}
        onExportData={() => {
          // This will be handled by the CSVLink component
          const link = document.getElementById('csv-download');
          if (link) link.click();
        }}
      />
      
      <main className={`main-content ${!sidebarVisible || isMobile ? 'full-width' : ''}`}>
        <Header
          toggleSidebar={toggleSidebar}
          sidebarVisible={sidebarVisible}
          lastUpdated={lastUpdated}
          onRefresh={refreshData}
          isLoading={loading}
        />
        
        {/* Auto-refresh control */}
        <AutoRefreshControl autoRefresh={autoRefresh} />
        
        <div className="content">
          <Dashboard
            globalData={globalData}
            countriesData={countriesData}
            historicalData={historicalData}
            selectedCountry={selectedCountry}
            loading={loading}
            error={error}
          />
        </div>
      </main>

      {/* Hidden CSV download link */}
      <CSVLink
        id="csv-download"
        data={csvData}
        headers={csvHeaders}
        filename={`covid-data-${selectedCountry || 'global'}-${new Date().toISOString().split('T')[0]}.csv`}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default Layout;