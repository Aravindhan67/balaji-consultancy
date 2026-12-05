import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  api,
  getStoredAccessToken,
  getStoredRefreshToken,
  setStoredTokens,
  clearStoredTokens
} from '../services/api';

const AuthContext = createContext(null);
const DEFAULT_IDLE_TIMEOUT_MS = 4 * 60 * 60 * 1000; // 4 hours
const IDLE_TIMEOUT_STORAGE_KEY = 'balaji_admin_idle_timeout_ms';
const SESSION_EXPIRED_KEY = 'balaji_admin_session_expired';
const SESSION_EXPIRED_DEVICE_KEY = 'balaji_admin_session_device';

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(getStoredAccessToken() || null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(
    () => sessionStorage.getItem(SESSION_EXPIRED_KEY) || ''
  );
  const [sessionExpiredDevice, setSessionExpiredDevice] = useState(
    () => sessionStorage.getItem(SESSION_EXPIRED_DEVICE_KEY) || ''
  );
  const idleTimerRef = useRef(null);

  const expireSession = useCallback(async (reason = 'IDLE_TIMEOUT', deviceName = '') => {
    sessionStorage.setItem(SESSION_EXPIRED_KEY, reason);
    setSessionExpired(reason);
    if (deviceName) {
      sessionStorage.setItem(SESSION_EXPIRED_DEVICE_KEY, deviceName);
      setSessionExpiredDevice(deviceName);
    } else {
      sessionStorage.removeItem(SESSION_EXPIRED_DEVICE_KEY);
      setSessionExpiredDevice('');
    }
    await api.adminLogout();
    setToken(null);
    setAdmin(null);
  }, []);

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

  // Listen for backend-triggered session expiration (401/refresh failure/other device login)
  useEffect(() => {
    const handleExpired = (evt) => {
      const reason = evt?.detail?.reason || 'IDLE_TIMEOUT';
      const deviceName = evt?.detail?.deviceName || '';
      expireSession(reason, deviceName);
    };
    window.addEventListener('balaji-session-expired', handleExpired);
    return () => window.removeEventListener('balaji-session-expired', handleExpired);
  }, [expireSession]);

  // Periodic & focus-based session check so single-device displacement kicks in immediately
  useEffect(() => {
    if (!admin) return;

    const checkSession = () => {
      api.getAdminMe();
    };

    const intervalId = setInterval(checkSession, 15000);
    const onFocus = () => checkSession();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkSession();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [admin]);

  // Client-side inactivity timer while admin is signed in
  useEffect(() => {
    if (!admin) {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      return;
    }

    const storedIdle = Number(localStorage.getItem(IDLE_TIMEOUT_STORAGE_KEY));
    const idleTimeoutMs = Number.isFinite(storedIdle) && storedIdle > 0 ? storedIdle : DEFAULT_IDLE_TIMEOUT_MS;

    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        expireSession();
      }, idleTimeoutMs);
    };

    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];
    activityEvents.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      activityEvents.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [admin, expireSession]);

  const login = async (email, password) => {
    const res = await api.adminLogin(email, password);
    const accessToken = res.accessToken || res.token;
    if (res.success && accessToken) {
      sessionStorage.removeItem(SESSION_EXPIRED_KEY);
      sessionStorage.removeItem(SESSION_EXPIRED_DEVICE_KEY);
      setSessionExpired('');
      setSessionExpiredDevice('');
      if (res.sessionIdleTimeoutSec) {
        localStorage.setItem(IDLE_TIMEOUT_STORAGE_KEY, String(res.sessionIdleTimeoutSec * 1000));
      }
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
    sessionStorage.removeItem(SESSION_EXPIRED_KEY);
    sessionStorage.removeItem(SESSION_EXPIRED_DEVICE_KEY);
    setSessionExpired('');
    setSessionExpiredDevice('');
    await api.adminLogout();
    setToken(null);
    setAdmin(null);
  };

  const clearSessionExpired = () => {
    sessionStorage.removeItem(SESSION_EXPIRED_KEY);
    sessionStorage.removeItem(SESSION_EXPIRED_DEVICE_KEY);
    setSessionExpired('');
    setSessionExpiredDevice('');
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: !!admin,
        sessionExpired,
        sessionExpiredDevice,
        clearSessionExpired,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
