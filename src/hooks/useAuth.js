'use client';
import { useState, useCallback, useEffect } from 'react';

export function useAuth(addToast) {
  const [user, setUser] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setUser(data.user);
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Failed to fetch user', err);
        setUser(null);
      } finally {
        setIsInitialized(true);
      }
    };
    
    fetchUser();
  }, []);

  const [churchInfo, setChurchInfo] = useState({
    name: 'Shine Community Church',
    logo: '/logo.png',
    primaryColor: '#D4A843',
  });

  const login = useCallback(
    async (email, password) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        
        if (data.success) {
          setUser(data.user);
          // Success is handled by the login page calling addToast('Welcome Back!')
          return { success: true, role: data.role };
        } else {
          return { success: false, error: data.error };
        }
      } catch (err) {
        return { success: false, error: 'Network error' };
      }
    },
    [addToast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    }
    setUser(null);
    addToast('Logged out successfully', 'info');
  }, [addToast]);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, ...updates };
    });
  }, []);

  const updateChurchInfo = useCallback(
    (info) => {
      setChurchInfo((prev) => ({ ...prev, ...info }));
      addToast('Church information updated', 'success');
    },
    [addToast]
  );

  return {
    user,
    isInitialized,
    setUser,
    updateUser,
    login,
    logout,
    churchInfo,
    setChurchInfo,
    updateChurchInfo,
  };
}
