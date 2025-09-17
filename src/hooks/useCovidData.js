import { useState, useEffect, useCallback } from 'react';
import { covidAPI, dataUtils } from '../services/api';

export const useCovidData = () => {
  const [globalData, setGlobalData] = useState(null);
  const [countriesData, setCountriesData] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [continentsData, setContinentsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch global data
  const fetchGlobalData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await covidAPI.getGlobalData();
      setGlobalData(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch countries data
  const fetchCountriesData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await covidAPI.getCountriesData();
      setCountriesData(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch historical data
  const fetchHistoricalData = useCallback(async (country = 'all', days = 30) => {
    try {
      setLoading(true);
      setError(null);
      const data = await covidAPI.getCountryHistoricalData(country, days);
      const transformedData = dataUtils.transformHistoricalData(data);
      setHistoricalData(transformedData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch continents data
  const fetchContinentsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await covidAPI.getContinentsData();
      setContinentsData(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all data
  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [global, countries, historical, continents] = await Promise.all([
        covidAPI.getGlobalData(),
        covidAPI.getCountriesData(),
        covidAPI.getCountryHistoricalData('all', 30),
        covidAPI.getContinentsData()
      ]);

      setGlobalData(global);
      setCountriesData(countries);
      setHistoricalData(dataUtils.transformHistoricalData(historical));
      setContinentsData(continents);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-refresh data
  const refreshData = useCallback(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Initialize data on mount
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return {
    // Data
    globalData,
    countriesData,
    historicalData,
    continentsData,
    
    // State
    loading,
    error,
    lastUpdated,
    
    // Actions
    fetchGlobalData,
    fetchCountriesData,
    fetchHistoricalData,
    fetchContinentsData,
    fetchAllData,
    refreshData
  };
};

export const useDataFilters = (initialData = []) => {
  const [filteredData, setFilteredData] = useState(initialData);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('cases');
  const [sortOrder, setSortOrder] = useState('desc');

  // Apply filters and sorting
  useEffect(() => {
    let processed = [...initialData];

    // Apply search filter
    if (searchTerm) {
      processed = dataUtils.filterCountriesData(processed, searchTerm);
    }

    // Apply sorting
    processed = dataUtils.sortCountriesData(processed, sortField, sortOrder);

    setFilteredData(processed);
  }, [initialData, searchTerm, sortField, sortOrder]);

  const updateSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  const updateSort = useCallback((field, order = 'desc') => {
    setSortField(field);
    setSortOrder(order);
  }, []);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSortField('cases');
    setSortOrder('desc');
  }, []);

  return {
    filteredData,
    searchTerm,
    sortField,
    sortOrder,
    updateSearch,
    updateSort,
    clearFilters
  };
};