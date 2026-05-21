import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// 1. Create specialized Axios API instance with automatic JWT interception
export const api = axios.create({
  baseURL: '/api',
});

// Configure Axios to automatically attach Bearer token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('de_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('de_token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const setAuthError = (msg) => {
    setError(msg);
    setTimeout(() => setError(null), 5000);
  };

  // Sync user profile with database to keep wallet balance up to date
  const refreshUser = async () => {
    if (!token) return;
    try {
      const response = await api.get('/auth/profile');
      setUser(response.data);
    } catch (err) {
      console.error('Session verification failed:', err);
      logout();
    }
  };

  // Check token validity on startup
  useEffect(() => {
    const verifySession = async () => {
      if (token) {
        try {
          const response = await api.get('/auth/profile');
          setUser(response.data);
        } catch (err) {
          console.error('Token invalid or session expired. Logging out.');
          logout();
        }
      }
      setLoading(false);
    };

    verifySession();
  }, [token]);

  // Login handler
  const login = async (email, password, latitude = null, longitude = null) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const data = response.data;
      
      localStorage.setItem('de_token', data.token);
      setToken(data.token);
      
      let finalUser = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        balance: data.balance,
        licenseNumber: data.licenseNumber,
        profilePicture: data.profilePicture,
        latitude: data.latitude || latitude,
        longitude: data.longitude || longitude,
      };

      // If coordinates are provided on login, update profile immediately
      if (latitude !== null && longitude !== null) {
        try {
          const updateResponse = await api.put('/auth/profile', {
            latitude,
            longitude
          }, {
            headers: { Authorization: `Bearer ${data.token}` }
          });
          finalUser = updateResponse.data;
        } catch (updateErr) {
          console.error('Failed to update location on login:', updateErr);
        }
      }

      setUser(finalUser);
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      setAuthError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Registration handler
  const register = async (name, email, password, role, licenseNumber, latitude = null, longitude = null) => {
    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password, role, licenseNumber, latitude, longitude });
      // Log in immediately upon successful registration
      return await login(email, password, latitude, longitude);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed. Try again.';
      setAuthError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Profile update handler
  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      setUser(response.data);
      return { success: true, user: response.data };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to update profile' };
    }
  };

  // Wallet top-up simulator
  const topUpWallet = async (amount) => {
    try {
      const response = await api.post('/auth/topup', { amount });
      setUser((prevUser) => ({
        ...prevUser,
        balance: response.data.balance,
      }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Top-up failed' };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('de_token');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    refreshUser,
    topUpWallet,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
