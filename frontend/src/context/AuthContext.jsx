import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  api,
  getStoredAccessToken,
  getStoredRefreshToken,
  setStoredTokens,
  clearStoredTokens
} from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(getStoredAccessToken() || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const hasAccess = getStoredAccessToken();
      const hasRefresh = getStoredRefreshToken();
      if (hasAccess || hasRefresh) {
        try {
          const res = await api.getAdminMe();
          if (res.success) {
            setAdmin(res.admin);
            setToken(getStoredAccessToken());
          } else {
            clearStoredTokens();
            setToken(null);
            setAdmin(null);
          }
        } catch (err) {
          clearStoredTokens();
          setToken(null);
          setAdmin(null);
        }
      }
      setLoading(false);
    };
    verifySession();
  }, []);

  const login = async (email, password) => {
    const res = await api.adminLogin(email, password);
    const accessToken = res.accessToken || res.token;
    if (res.success && accessToken) {
      setStoredTokens({
        accessToken,
        refreshToken: res.refreshToken
      });
      setToken(accessToken);
      setAdmin(res.admin);
      return { success: true };
    }
    return { success: false, message: res.message || 'Login failed' };
  };

  const logout = async () => {
    await api.adminLogout();
    setToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, token, isAuthenticated: !!admin, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
