import axios from 'axios';

const BASE_URL = 'https://disease.sh/v3/covid-19';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// API service functions
export const covidAPI = {
  // Get global COVID data
  getGlobalData: async () => {
    try {
      const response = await api.get('/all');
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch global data: ' + error.message);
    }
  },

  // Get data for all countries
  getCountriesData: async () => {
    try {
      const response = await api.get('/countries');
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch countries data: ' + error.message);
    }
  },

  // Get historical data for a specific country
  getCountryHistoricalData: async (country = 'all', days = 30) => {
    try {
      const endpoint = country === 'all' 
        ? `/historical/all?lastdays=${days}`
        : `/historical/${country}?lastdays=${days}`;
      const response = await api.get(endpoint);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch historical data for ${country}: ` + error.message);
    }
  },

  // Get continent data
  getContinentsData: async () => {
    try {
      const response = await api.get('/continents');
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch continents data: ' + error.message);
    }
  },

  // Get vaccine data
  getVaccineData: async () => {
    try {
      const response = await api.get('/vaccine/coverage/countries?lastdays=1');
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch vaccine data: ' + error.message);
    }
  }
};

// Data transformation utilities
export const dataUtils = {
  // Transform historical data for chart consumption
  transformHistoricalData: (data) => {
    if (!data.cases || !data.deaths || !data.recovered) {
      return [];
    }

    const dates = Object.keys(data.cases);
    return dates.map(date => ({
      date,
      cases: data.cases[date],
      deaths: data.deaths[date],
      recovered: data.recovered[date],
      active: data.cases[date] - data.deaths[date] - data.recovered[date]
    }));
  },

  // Sort countries data by specified field
  sortCountriesData: (data, field = 'cases', order = 'desc') => {
    return [...data].sort((a, b) => {
      if (order === 'desc') {
        return b[field] - a[field];
      }
      return a[field] - b[field];
    });
  },

  // Filter countries data by search term
  filterCountriesData: (data, searchTerm) => {
    if (!searchTerm) return data;
    return data.filter(country =>
      country.country.toLowerCase().includes(searchTerm.toLowerCase())
    );
  },

  // Calculate percentage change
  calculatePercentageChange: (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  },

  // Format large numbers
  formatNumber: (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  },

  // Format date for display
  formatDate: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
};

export default api;