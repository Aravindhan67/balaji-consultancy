import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const USER_TOKEN_KEY = 'balaji_user_token';

const UserAuthContext = createContext(null);

export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(USER_TOKEN_KEY) || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem(USER_TOKEN_KEY);
      if (!storedToken) {
        setLoading(false);
        return;
      }
      const res = await api.getUserMe(storedToken);
      if (res && res.success && res.user) {
        setUser(res.user);
        setToken(storedToken);
      } else {
        localStorage.removeItem(USER_TOKEN_KEY);
        setUser(null);
        setToken('');
      }
      setLoading(false);
    };
    restoreSession();
  }, []);

  const login = async ({ email, password, location }) => {
    const res = await api.userLogin({ email, password, location });
    if (res && res.success && res.token && res.user) {
      localStorage.setItem(USER_TOKEN_KEY, res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async ({ name, email, phone, password, location }) => {
    const res = await api.userRegister({ name, email, phone, password, location });
    if (res && res.success && res.token && res.user) {
      localStorage.setItem(USER_TOKEN_KEY, res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const saveLocation = async (location) => {
    if (!token) return { success: false };
    const res = await api.updateUserLocation(token, location);
    if (res && res.success && res.user) {
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem(USER_TOKEN_KEY);
    setToken('');
    setUser(null);
  };

  return (
    <UserAuthContext.Provider
      value={{
        user,
        token,
        loading,
        isUserAuthenticated: Boolean(user),
        login,
        register,
        saveLocation,
        logout
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};

export const useUserAuth = () => useContext(UserAuthContext);
