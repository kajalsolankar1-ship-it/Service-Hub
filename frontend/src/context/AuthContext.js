import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // Restore user from localStorage on app boot
  useEffect(() => {
    const stored = localStorage.getItem('servicehub_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      // Verify token is still valid
      getMe()
        .then(res => setUser({ ...parsed, ...res.data.data }))
        .catch(() => { localStorage.removeItem('servicehub_user'); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    setError(null);
    const res = await loginUser({ email, password });
    const userData = res.data.data;
    localStorage.setItem('servicehub_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const register = async (formData) => {
    setError(null);
    const res = await registerUser(formData);
    const userData = res.data.data;
    localStorage.setItem('servicehub_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('servicehub_user');
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, isAdmin, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);