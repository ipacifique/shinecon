'use client';
import { useState, useCallback, useEffect } from 'react';

export function useUI() {
  const [theme, setTheme] = useState('dark');
  const [language, setLanguage] = useState('en');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    // Ensure dark mode is active by default
    const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('theme') || 'dark' : 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const addToast = useCallback((payload, type = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    const title =
      typeof payload === 'string'
        ? type === 'error'
          ? 'Error'
          : type === 'success'
            ? 'Success'
            : 'Notice'
        : payload.title;
    const message = typeof payload === 'string' ? payload : payload.message;
    setToasts((prev) => [...prev, { id, message, title, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  useEffect(() => {
    const handleOffline = () => {
      addToast('You are currently offline. Please check your internet connection.', 'error');
    };
    const handleOnline = () => {
      addToast('You are back online.', 'success');
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      handleOffline();
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [addToast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', next);
      }
      return next;
    });
  }, []);

  const updateGlobalSettings = useCallback((newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  return {
    theme,
    toggleTheme,
    language,
    setLanguage,
    sidebarOpen,
    setSidebarOpen,
    toasts,
    addToast,
    settings,
    setSettings,
    updateGlobalSettings,
  };
}
