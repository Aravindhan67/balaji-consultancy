// Dynamic API Base URL resolution (Local Vite Proxy vs Production Render Backend)
const getApiBaseUrl = () => {
  // When running locally in browser (localhost / 127.0.0.1), use the local Vite proxy '/api'
  // which forwards directly to the local Node.js backend on port 5000 and local uploads
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return '/api';
  }
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && (window.location.hostname.includes('vercel.app') || window.location.hostname.includes('sribalajiautoconsulting.com'))) {
    return 'https://balaji-consultancy.onrender.com/api';
  }
  return '/api';
};

const API_BASE = getApiBaseUrl();

const ACCESS_TOKEN_KEY = 'balaji_admin_access_token';
const REFRESH_TOKEN_KEY = 'balaji_admin_refresh_token';
const LEGACY_TOKEN_KEY = 'balaji_admin_token';

export const getStoredAccessToken = () =>
  localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY);

export const getStoredRefreshToken = () =>
  localStorage.getItem(REFRESH_TOKEN_KEY);

export const setStoredTokens = ({ accessToken, refreshToken }) => {
  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(LEGACY_TOKEN_KEY, accessToken);
  }
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

export const clearStoredTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(LEGACY_TOKEN_KEY);
};

const getHeaders = (isFormData = false) => {
  const token = getStoredAccessToken();
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

let activeRefreshPromise = null;

const refreshAccessToken = async () => {
  if (activeRefreshPromise) return activeRefreshPromise;

  activeRefreshPromise = (async () => {
    const refreshToken = getStoredRefreshToken();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE}/admin/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        clearStoredTokens();
        if (errBody?.code === 'SESSION_REPLACED' && typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('balaji-session-expired', {
              detail: { reason: 'SESSION_REPLACED', deviceName: errBody?.replacedByDevice || '' }
            })
          );
        }
        return null;
      }
      const data = await res.json();
      if (data?.success && data.accessToken) {
        setStoredTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken || refreshToken
        });
        return data.accessToken;
      }
      clearStoredTokens();
      return null;
    } catch {
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
};

/**
 * Authenticated fetch wrapper: automatically refreshes the Access Token using the
 * Refresh Token on 401/403 and retries the request once.
 */
const authFetch = async (url, options = {}, isFormData = false) => {
  let res = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(isFormData),
      ...(options.headers || {})
    }
  });

  if (res.status === 401 || res.status === 403) {
    const cloned = res.clone();
    const errBody = await cloned.json().catch(() => ({}));
    if (errBody?.code === 'SESSION_REPLACED') {
      clearStoredTokens();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('balaji-session-expired', {
            detail: { reason: 'SESSION_REPLACED', deviceName: errBody?.replacedByDevice || '' }
          })
        );
      }
      return res;
    }

    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      res = await fetch(url, {
        ...options,
        headers: {
          ...getHeaders(isFormData),
          ...(options.headers || {}),
          Authorization: `Bearer ${newAccessToken}`
        }
      });
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('balaji-session-expired', { detail: { reason: 'IDLE_TIMEOUT' } }));
    }
  }

  return res;
};

const safeJson = async (res, defaultVal = { success: false }) => {
  try {
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      return { success: false, status: res.status, ...errData };
    }
    return await res.json();
  } catch (err) {
    console.warn('API JSON parse error:', err);
    return defaultVal;
  }
};

const formatHardwareModel = (rawModel = '') => {
  const m = String(rawModel || '').trim();
  if (!m || m.toUpperCase() === 'K') return '';
  if (/^RMX/i.test(m) && !/realme/i.test(m)) return `Realme ${m}`;
  if (/^(CPH|LE2|NE2|IN2|KB2|MT2|DE2|GM19|HD19|AC20)/i.test(m) && !/oneplus|oppo/i.test(m)) return `OnePlus / Oppo ${m}`;
  if (/^SM-/i.test(m) && !/samsung/i.test(m)) return `Samsung ${m}`;
  if (/^(V2\d{3}|I2\d{3}|PD\d+)/i.test(m) && !/vivo|iqoo/i.test(m)) return `Vivo / iQOO ${m}`;
  if (/^(M\d{4}|2[1-5]\d{4}|POCO|Redmi|Mi )/i.test(m) && !/xiaomi|redmi|poco/i.test(m)) return `Xiaomi ${m}`;
  if (/^XT\d+/i.test(m) && !/motorola|moto/i.test(m)) return `Motorola ${m}`;
  if (/^Nothing|^A0\d{2}/i.test(m) && !/nothing/i.test(m)) return `Nothing ${m}`;
  return m;
};

const getClientDeviceName = async () => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /OPR|Opera/i.test(ua)
    ? 'Opera'
    : /Chrome/i.test(ua)
    ? 'Chrome'
    : /Firefox/i.test(ua)
    ? 'Firefox'
    : /Safari/i.test(ua)
    ? 'Safari'
    : 'Browser';

  let rawModel = '';
  try {
    if (typeof navigator !== 'undefined' && navigator.userAgentData?.getHighEntropyValues) {
      const hints = await navigator.userAgentData.getHighEntropyValues(['model', 'platform']);
      if (hints?.model) rawModel = hints.model;
    }
  } catch (_) {}

  if (!rawModel && ua) {
    const androidMatch = ua.match(/Android\s[^;]+;\s*([^;)]+?)(?:\s+Build\/|\))/i);
    if (androidMatch && androidMatch[1] && androidMatch[1].trim().toUpperCase() !== 'K') {
      rawModel = androidMatch[1].trim();
    }
  }

  const friendlyModel = formatHardwareModel(rawModel);
  if (friendlyModel) {
    return `${browser} on ${friendlyModel}`;
  }

  const os = /iPhone/i.test(ua)
    ? 'iPhone'
    : /iPad/i.test(ua)
    ? 'iPad'
    : /Android/i.test(ua)
    ? 'Android Mobile'
    : /Windows/i.test(ua)
    ? 'Windows PC'
    : /Macintosh|Mac OS/i.test(ua)
    ? 'Mac'
    : /Linux/i.test(ua)
    ? 'Linux PC'
    : 'Another Device';

  return `${browser} on ${os}`;
};

export const api = {
  // Products
  async getProducts(params = {}) {
    try {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '' && v !== 'all') {
          query.append(k, v);
        }
      });
      const url = `${API_BASE}/products${query.toString() ? `?${query.toString()}` : ''}`;
      const res = await fetch(url, { cache: 'no-store' });
      const json = await safeJson(res, { success: false, data: [] });
      if (json && !Array.isArray(json.data)) {
        json.data = [];
      }
      return json;
    } catch (err) {
      console.error('getProducts failed:', err);
      return { success: false, data: [] };
    }
  },

  async getProductById(id) {
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, { cache: 'no-store' });
      return await safeJson(res, { success: false, data: null });
    } catch (err) {
      console.error('getProductById failed:', err);
      return { success: false, data: null };
    }
  },

  async createProduct(productData) {
    try {
      const res = await authFetch(`${API_BASE}/products`, {
        method: 'POST',
        body: JSON.stringify(productData)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('createProduct failed:', err);
      return { success: false, message: err.message };
    }
  },

  async updateProduct(id, productData) {
    try {
      const res = await authFetch(`${API_BASE}/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productData)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('updateProduct failed:', err);
      return { success: false, message: err.message };
    }
  },

  async deleteProduct(id) {
    try {
      const res = await authFetch(`${API_BASE}/products/${id}`, {
        method: 'DELETE'
      });
      return await safeJson(res);
    } catch (err) {
      console.error('deleteProduct failed:', err);
      return { success: false, message: err.message };
    }
  },

  // Upload Images to backend
  async uploadSingleImage(file) {
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await authFetch(`${API_BASE}/upload/single`, {
        method: 'POST',
        body: formData
      }, true);
      return await safeJson(res);
    } catch (err) {
      console.error('uploadSingleImage failed:', err);
      return { success: false, message: err.message };
    }
  },

  async uploadMultipleImages(files) {
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
      }
      const res = await authFetch(`${API_BASE}/upload/multiple`, {
        method: 'POST',
        body: formData
      }, true);
      return await safeJson(res, { success: false, urls: [] });
    } catch (err) {
      console.error('uploadMultipleImages failed:', err);
      return { success: false, urls: [] };
    }
  },

  // Enquiries
  async submitEnquiry(data) {
    try {
      const res = await fetch(`${API_BASE}/enquiries`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('submitEnquiry failed:', err);
      return { success: false, message: err.message };
    }
  },

  async getEnquiries() {
    try {
      const res = await authFetch(`${API_BASE}/enquiries`);
      return await safeJson(res, { success: false, data: [] });
    } catch (err) {
      console.error('getEnquiries failed:', err);
      return { success: false, data: [] };
    }
  },

  async updateEnquiryStatus(id, status) {
    try {
      const res = await authFetch(`${API_BASE}/enquiries/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      return await safeJson(res);
    } catch (err) {
      console.error('updateEnquiryStatus failed:', err);
      return { success: false, message: err.message };
    }
  },

  // Quotations
  async submitQuotation(data) {
    try {
      const res = await fetch(`${API_BASE}/quotations`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('submitQuotation failed:', err);
      return { success: false, message: err.message };
    }
  },

  async getQuotations() {
    try {
      const res = await authFetch(`${API_BASE}/quotations`);
      return await safeJson(res, { success: false, data: [] });
    } catch (err) {
      console.error('getQuotations failed:', err);
      return { success: false, data: [] };
    }
  },

  async updateQuotationStatus(id, status) {
    try {
      const res = await authFetch(`${API_BASE}/quotations/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      return await safeJson(res);
    } catch (err) {
      console.error('updateQuotationStatus failed:', err);
      return { success: false, message: err.message };
    }
  },

  // Admin Auth & Stats
  async adminLogin(email, password) {
    try {
      const deviceName = await getClientDeviceName();

      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, deviceName })
      });
      return await safeJson(res);
    } catch (err) {
      console.error('adminLogin failed:', err);
      return { success: false, message: err.message };
    }
  },

  async adminLogout() {
    try {
      const refreshToken = getStoredRefreshToken();
      await fetch(`${API_BASE}/admin/logout`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ refreshToken })
      });
    } catch (_) {
      // Ignore network errors on logout cleanup
    } finally {
      clearStoredTokens();
    }
  },

  async getAdminMe() {
    try {
      const res = await authFetch(`${API_BASE}/admin/me`);
      return await safeJson(res);
    } catch (err) {
      console.error('getAdminMe failed:', err);
      return { success: false, user: null };
    }
  },

  async getAdminStats() {
    try {
      const res = await authFetch(`${API_BASE}/admin/stats`);
      return await safeJson(res, { success: false });
    } catch (err) {
      console.error('getAdminStats failed:', err);
      return { success: false };
    }
  },

  async getSoldAudits() {
    try {
      const res = await authFetch(`${API_BASE}/admin/sold-audit`);
      return await safeJson(res, { success: false, count: 0, totalSoldValue: 0, data: [] });
    } catch (err) {
      console.error('getSoldAudits failed:', err);
      return { success: false, count: 0, totalSoldValue: 0, data: [] };
    }
  },

  async getAdminUsers() {
    try {
      const res = await authFetch(`${API_BASE}/admin/users`);
      return await safeJson(res, { success: false, data: [] });
    } catch (err) {
      console.error('getAdminUsers failed:', err);
      return { success: false, data: [] };
    }
  },

  async createAdminUser(payload) {
    try {
      const res = await authFetch(`${API_BASE}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('createAdminUser failed:', err);
      return { success: false, message: err.message };
    }
  },

  async deleteAdminUser(id) {
    try {
      const res = await authFetch(`${API_BASE}/admin/users/${id}`, {
        method: 'DELETE'
      });
      return await safeJson(res);
    } catch (err) {
      console.error('deleteAdminUser failed:', err);
      return { success: false, message: err.message };
    }
  },

  // Customer Reviews
  async getReviews(productId = null) {
    try {
      const url = productId ? `${API_BASE}/reviews?productId=${encodeURIComponent(productId)}` : `${API_BASE}/reviews`;
      const res = await fetch(url);
      const json = await safeJson(res, { success: false, data: [] });
      if (json && Array.isArray(json.data) && json.data.length > 0) {
        return json;
      }
      // Check local storage fallback
      const local = localStorage.getItem('balaji_customer_reviews');
      if (local) {
        try {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed)) {
            const filtered = productId ? parsed.filter(r => r.productId === productId || !r.productId) : parsed;
            return { success: true, data: filtered };
          }
        } catch (_) {}
      }
      return json;
    } catch (err) {
      console.warn('getReviews failed, checking local storage:', err);
      const local = localStorage.getItem('balaji_customer_reviews');
      if (local) {
        try {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed)) {
            const filtered = productId ? parsed.filter(r => r.productId === productId || !r.productId) : parsed;
            return { success: true, data: filtered };
          }
        } catch (_) {}
      }
      return { success: false, data: [] };
    }
  },

  async createReview(reviewData) {
    try {
      const res = await fetch(`${API_BASE}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('createReview failed:', err);
      return { success: false, message: err.message };
    }
  },

  // Customer User Auth & Live Location
  async userRegister(payload) {
    try {
      const res = await fetch(`${API_BASE}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('userRegister failed:', err);
      return { success: false, message: err.message };
    }
  },

  async userLogin(payload) {
    try {
      const res = await fetch(`${API_BASE}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      return await safeJson(res);
    } catch (err) {
      console.error('userLogin failed:', err);
      return { success: false, message: err.message };
    }
  },

  async getUserMe(token) {
    try {
      const res = await fetch(`${API_BASE}/users/me`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      return await safeJson(res, { success: false, user: null });
    } catch (err) {
      console.error('getUserMe failed:', err);
      return { success: false, user: null };
    }
  },

  async updateUserLocation(token, location) {
    try {
      const res = await fetch(`${API_BASE}/users/location`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(location)
      });
      return await safeJson(res, { success: false });
    } catch (err) {
      console.error('updateUserLocation failed:', err);
      return { success: false, message: err.message };
    }
  }
};
