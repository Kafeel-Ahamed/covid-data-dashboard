import React, { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { dataUtils } from '../services/api';

const Dashboard = ({ 
  globalData, 
  countriesData, 
  historicalData, 
  selectedCountry, 
  loading, 
  error 
}) => {
  const { colors, isDark } = useTheme();

  // Get current country data if a specific country is selected
  const currentCountryData = useMemo(() => {
    if (!selectedCountry || !countriesData.length) return null;
    return countriesData.find(country => country.country === selectedCountry);
  }, [selectedCountry, countriesData]);

  // Display data (either global or specific country)
  const displayData = currentCountryData || globalData;

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!historicalData.length) return [];
    
    return historicalData.slice(-30).map(item => ({
      ...item,
      date: dataUtils.formatDate(item.date),
      newCases: item.cases - (historicalData[historicalData.indexOf(item) - 1]?.cases || 0),
      newDeaths: item.deaths - (historicalData[historicalData.indexOf(item) - 1]?.deaths || 0),
      newRecovered: item.recovered - (historicalData[historicalData.indexOf(item) - 1]?.recovered || 0)
    }));
  }, [historicalData]);

  // Top countries data for charts
  const topCountries = useMemo(() => {
    return dataUtils.sortCountriesData(countriesData, 'cases', 'desc').slice(0, 10);
  }, [countriesData]);

  // Pie chart data
  const pieData = useMemo(() => {
    if (!displayData) return [];
    
    return [
      { name: 'Active', value: displayData.active, color: '#f59e0b' },
      { name: 'Recovered', value: displayData.recovered, color: '#10b981' },
      { name: 'Deaths', value: displayData.deaths, color: '#ef4444' }
    ];
  }, [displayData]);

  // Chart colors
  const chartColors = {
    cases: '#3b82f6',
    deaths: '#ef4444',
    recovered: '#10b981',
    active: '#f59e0b',
    grid: isDark ? '#374151' : '#e5e7eb',
    text: colors.text.secondary
  };

  if (loading && !displayData) {
    return (
      <div className="dashboard-loading">
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-message" style={{
        backgroundColor: colors.status.error + '20',
        borderColor: colors.status.error,
        color: colors.status.error
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        Error loading data: {error}
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2" style={{ color: colors.text.primary }}>
          {selectedCountry ? `${selectedCountry} Statistics` : 'Global COVID-19 Statistics'}
        </h2>
        <p className="text-sm" style={{ color: colors.text.secondary }}>
          {selectedCountry 
            ? `Detailed statistics for ${selectedCountry}`
            : 'Worldwide COVID-19 pandemic overview'
          }
        </p>
      </div>

      {/* Stats Cards */}
      {displayData && (
        <div className="stats-grid">
          <StatCard
            title="Total Cases"
            value={displayData.cases}
            change={displayData.todayCases}
            color={chartColors.cases}
            icon="📊"
          />
          <StatCard
            title="Deaths"
            value={displayData.deaths}
            change={displayData.todayDeaths}
            color={chartColors.deaths}
            icon="💀"
          />
          <StatCard
            title="Recovered"
            value={displayData.recovered}
            change={displayData.todayRecovered}
            color={chartColors.recovered}
            icon="💚"
          />
          <StatCard
            title="Active Cases"
            value={displayData.active}
            change={displayData.active - (displayData.cases - displayData.deaths - displayData.recovered)}
            color={chartColors.active}
            icon="⚠️"
          />
        </div>
      )}

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Historical Trend Chart */}
        <ChartCard title="Historical Trend (Last 30 Days)" icon="📈">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColors.cases} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColors.cases} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDeaths" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColors.deaths} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColors.deaths} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis 
                dataKey="date" 
                stroke={chartColors.text}
                fontSize={12}
                tick={{ fill: chartColors.text }}
              />
              <YAxis 
                stroke={chartColors.text}
                fontSize={12}
                tick={{ fill: chartColors.text }}
                tickFormatter={(value) => dataUtils.formatNumber(value)}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: colors.card,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '8px',
                  color: colors.text.primary
                }}
                formatter={(value, name) => [value.toLocaleString(), name]}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="cases"
                stroke={chartColors.cases}
                fillOpacity={1}
                fill="url(#colorCases)"
                name="Total Cases"
              />
              <Area
                type="monotone"
                dataKey="deaths"
                stroke={chartColors.deaths}
                fillOpacity={1}
                fill="url(#colorDeaths)"
                name="Total Deaths"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Daily New Cases Chart */}
        <ChartCard title="Daily New Cases" icon="📊">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis 
                dataKey="date" 
                stroke={chartColors.text}
                fontSize={12}
                tick={{ fill: chartColors.text }}
              />
              <YAxis 
                stroke={chartColors.text}
                fontSize={12}
                tick={{ fill: chartColors.text }}
                tickFormatter={(value) => dataUtils.formatNumber(value)}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: colors.card,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '8px',
                  color: colors.text.primary
                }}
                formatter={(value, name) => [value.toLocaleString(), name]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="newCases"
                stroke={chartColors.cases}
                strokeWidth={2}
                dot={{ r: 4 }}
                name="New Cases"
              />
              <Line
                type="monotone"
                dataKey="newDeaths"
                stroke={chartColors.deaths}
                strokeWidth={2}
                dot={{ r: 4 }}
                name="New Deaths"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Cases Distribution Pie Chart */}
        {displayData && (
          <ChartCard title="Cases Distribution" icon="🥧">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: colors.card,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '8px',
                    color: colors.text.primary
                  }}
                  formatter={(value) => [value.toLocaleString(), 'Cases']}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* Top Countries Chart */}
        {!selectedCountry && (
          <ChartCard title="Top 10 Countries by Cases" icon="🌍">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topCountries} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis 
                  type="number"
                  stroke={chartColors.text}
                  fontSize={12}
                  tick={{ fill: chartColors.text }}
                  tickFormatter={(value) => dataUtils.formatNumber(value)}
                />
                <YAxis 
                  type="category"
                  dataKey="country"
                  stroke={chartColors.text}
                  fontSize={12}
                  tick={{ fill: chartColors.text }}
                  width={80}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: colors.card,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '8px',
                    color: colors.text.primary
                  }}
                  formatter={(value, name) => [value.toLocaleString(), name]}
                />
                <Bar dataKey="cases" fill={chartColors.cases} name="Total Cases" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, change, color, icon }) => {
  const { colors } = useTheme();
  
  const isPositiveChange = change > 0;
  const changeColor = isPositiveChange ? colors.status.warning : colors.status.success;

  return (
    <div 
      className="stat-card"
      style={{
        backgroundColor: colors.card,
        borderColor: colors.border,
        color: colors.text.primary
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 style={{ color: colors.text.secondary }}>{title}</h3>
        <span style={{ fontSize: '1.5rem' }}>{icon}</span>
      </div>
      <div className="value" style={{ color }}>
        {value ? dataUtils.formatNumber(value) : 'N/A'}
      </div>
      {change !== undefined && change !== null && (
        <div className="change" style={{ color: changeColor }}>
          <span>{isPositiveChange ? '+' : ''}{dataUtils.formatNumber(change)}</span>
          <span style={{ color: colors.text.secondary }}> today</span>
        </div>
      )}
    </div>
  );
};

// Chart Card Component
const ChartCard = ({ title, icon, children }) => {
  const { colors } = useTheme();

  return (
    <div 
      className="card"
      style={{
        backgroundColor: colors.card,
        borderColor: colors.border
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
        <h3 className="text-lg font-semibold" style={{ color: colors.text.primary }}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
};

// Loading State Component
const LoadingState = () => {
  const { colors } = useTheme();
  
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div 
        className="loading-spinner"
        style={{ borderColor: colors.border, borderTopColor: colors.primary }}
      />
      <p className="mt-4 text-lg" style={{ color: colors.text.secondary }}>
        Loading dashboard data...
      </p>
    </div>
  );
};

export default Dashboard;