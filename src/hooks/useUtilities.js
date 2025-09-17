import { useEffect, useRef, useState } from 'react';

export const useAutoRefresh = (callback, interval = 300000) => { // 5 minutes default
  const [isEnabled, setIsEnabled] = useState(false);
  const [countdown, setCountdown] = useState(interval / 1000);
  const intervalRef = useRef(null);
  const countdownRef = useRef(null);

  const startAutoRefresh = () => {
    setIsEnabled(true);
    setCountdown(interval / 1000);
  };

  const stopAutoRefresh = () => {
    setIsEnabled(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  };

  const resetTimer = () => {
    if (isEnabled) {
      setCountdown(interval / 1000);
    }
  };

  useEffect(() => {
    if (isEnabled) {
      // Main refresh interval
      intervalRef.current = setInterval(() => {
        callback();
        setCountdown(interval / 1000);
      }, interval);

      // Countdown timer
      countdownRef.current = setInterval(() => {
        setCountdown(prev => Math.max(0, prev - 1));
      }, 1000);

      return () => {
        clearInterval(intervalRef.current);
        clearInterval(countdownRef.current);
      };
    }
  }, [isEnabled, callback, interval]);

  useEffect(() => {
    return () => {
      stopAutoRefresh();
    };
  }, []);

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return {
    isEnabled,
    countdown: formatCountdown(countdown),
    startAutoRefresh,
    stopAutoRefresh,
    resetTimer
  };
};

export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
};

export const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};