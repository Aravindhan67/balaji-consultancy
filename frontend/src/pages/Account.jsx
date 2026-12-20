import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Loader2, AlertCircle, CheckCircle2, LogOut, ShieldCheck, Navigation } from 'lucide-react';
import { useUserAuth } from '../context/UserAuthContext';
import {
  validateName,
  validateEmail,
  validateIndianPhone,
  validatePassword,
  normalizeIndianPhone,
  hasFormErrors
} from '../utils/formValidation';

const detectBrowserLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported on this browser/device.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let city = '';
        let state = '';
        let address = '';

        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
              latitude
            )}&lon=${encodeURIComponent(longitude)}&zoom=14&addressdetails=1`,
            { headers: { Accept: 'application/json' } }
          );
          if (resp.ok) {
            const data = await resp.json();
            const addr = data.address || {};
            city = addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
            state = addr.state || '';
            address = data.display_name || [city, state].filter(Boolean).join(', ');
          }
        } catch (_) {
          // Reverse geocoding fallback — still keep lat/lng coordinates
          address = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        }

        resolve({
          lat: Number(latitude.toFixed(6)),
          lng: Number(longitude.toFixed(6)),
          city,
          state,
          address: address || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission denied. Please allow location access in your browser settings.'));
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          reject(new Error('Live location is currently unavailable. Please enter your city manually.'));
        } else {
          reject(new Error('Location request timed out. Please try again.'));
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });

export const Account = () => {
  const { user, loading, isUserAuthenticated, login, register, saveLocation, logout } = useUserAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  });
  const [location, setLocation] = useState({
    address: '',
    city: '',
    state: '',
    lat: null,
    lng: null
  });

  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [locSuccess, setLocSuccess] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCaptureLocation = async (saveToProfile = false) => {
    setLocLoading(true);
    setLocError('');
    setLocSuccess('');
    try {
      const detected = await detectBrowserLocation();
      setLocation(detected);
      if (saveToProfile && isUserAuthenticated) {
        const res = await saveLocation(detected);
        if (res && res.success) {
          setLocSuccess('Live location updated on your account.');
        } else {
          setLocError(res?.message || 'Could not save location to your profile.');
        }
      } else {
        setLocSuccess(
          detected.city
            ? `Detected: ${[detected.city, detected.state].filter(Boolean).join(', ')}`
            : 'Live GPS coordinates captured.'
        );
      }
    } catch (err) {
      setLocError(err.message || 'Unable to detect your live location.');
    } finally {
      setLocLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const errors = {
      email: validateEmail(loginForm.email, true),
      password: validatePassword(loginForm.password, 6)
    };
    if (hasFormErrors(errors)) {
      setFieldErrors(errors);
      setFormError('Please enter a valid email address and password.');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');
    const res = await login({
      email: loginForm.email.trim().toLowerCase(),
      password: loginForm.password,
      location: location.lat !== null || location.city ? location : undefined
    });
    if (!res || !res.success) {
      setFormError(res?.message || 'Invalid email or password.');
    }
    setSubmitting(false);
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const errors = {
      name: validateName(signupForm.name, 'Full Name'),
      phone: validateIndianPhone(signupForm.phone, true),
      email: validateEmail(signupForm.email, true),
      password: validatePassword(signupForm.password, 6)
    };
    if (hasFormErrors(errors)) {
      setFieldErrors(errors);
      setFormError('Please fix the highlighted fields before creating your account.');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError('');
    const res = await register({
      name: signupForm.name.trim(),
      phone: normalizeIndianPhone(signupForm.phone),
      email: signupForm.email.trim().toLowerCase(),
      password: signupForm.password,
      location
    });
    if (!res || !res.success) {
      setFormError(res?.message || 'Could not create account. Please try again.');
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F1EB] text-xs font-semibold text-[#6B665F]">
        Loading account...
      </div>
    );
  }

  // Signed-in Profile View
  if (isUserAuthenticated && user) {
    const locLabel = [user.location?.city, user.location?.state].filter(Boolean).join(', ');
    return (
      <div className="min-h-[75vh] bg-[#F5F1EB] py-10 sm:py-14 px-4 sm:px-8">
        <div className="w-full max-w-2xl mx-auto space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-heading font-bold text-3xl text-[#111111] tracking-tight">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-[#6B665F]">
              Manage your Sri Balaji Auto Consulting account and saved live location.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3DBD0] p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B665F]">Full Name</div>
                <div className="font-semibold text-[#111111] mt-0.5">{user.name}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B665F]">Mobile Number</div>
                <div className="font-semibold text-[#111111] mt-0.5 notranslate">{user.phone}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B665F]">Email Address</div>
                <div className="font-semibold text-[#111111] mt-0.5 notranslate">{user.email}</div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F0EBE3] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#111111]">Saved Live Location</div>
                    <div className="text-xs text-[#6B665F] break-words">
                      {locLabel || user.location?.address || 'No live location saved yet.'}
                    </div>
                    {user.location?.lat !== null && user.location?.lat !== undefined && (
                      <div className="text-[10px] text-[#8C857B] mt-0.5 notranslate">
                        GPS: {Number(user.location.lat).toFixed(5)}, {Number(user.location.lng).toFixed(5)}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCaptureLocation(true)}
                  disabled={locLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#EAF3EB] hover:bg-[#D8EBD9] text-[#2E7D32] text-xs font-semibold border border-[#C8E0CD] transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {locLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                  <span>{locLoading ? 'Detecting...' : 'Update Live Location'}</span>
                </button>
              </div>

              {locError && (
                <p className="text-xs text-red-600 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {locError}
                </p>
              )}
              {locSuccess && (
                <p className="text-xs text-[#2E7D32] flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {locSuccess}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="px-5 py-2.5 rounded-xl bg-[#2E7D32] hover:bg-[#236628] text-white text-xs font-semibold transition-colors"
            >
              Browse Available Stock
            </Link>
            <Link
              to="/quotation"
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#FAF8F5] text-[#111111] text-xs font-semibold border border-[#E3DBD0] transition-colors"
            >
              Get Quotation / Sell
            </Link>
            <button
              type="button"
              onClick={logout}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Clean Editorial Sign in / Create Account View (matched to Warm Linen + Farmer Green theme)
  return (
    <div className="min-h-[75vh] bg-[#F5F1EB] py-10 sm:py-16 px-4 sm:px-8 lg:px-14">
      <div className="w-full space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#111111] tracking-tight">
            {mode === 'login' ? 'Sign in to Sri Balaji' : 'Create your account'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F]">
            Track your enquiries, save vehicle valuations, or share your live location for faster yard &amp; delivery assistance.
          </p>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setFieldErrors({});
              setFormError('');
            }}
            className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[#2E7D32] text-white'
                : 'bg-transparent text-[#6B665F] hover:text-[#111111]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setFieldErrors({});
              setFormError('');
            }}
            className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#2E7D32] text-white'
                : 'bg-transparent text-[#6B665F] hover:text-[#111111]'
            }`}
          >
            Create account
          </button>
        </div>

        {formError && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-xs flex items-center gap-2 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {formError}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={loginForm.email}
                onChange={(e) => {
                  setLoginForm((p) => ({ ...p, email: e.target.value }));
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                className={`w-full bg-white border rounded-md px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:ring-1 ${
                  fieldErrors.email
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-[#E3DBD0] focus:border-[#2E7D32] focus:ring-[#2E7D32]'
                }`}
              />
              {fieldErrors.email && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter your password"
                value={loginForm.password}
                onChange={(e) => {
                  setLoginForm((p) => ({ ...p, password: e.target.value }));
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                className={`w-full bg-white border rounded-md px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:ring-1 ${
                  fieldErrors.password
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-[#E3DBD0] focus:border-[#2E7D32] focus:ring-[#2E7D32]'
                }`}
              />
              {fieldErrors.password && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#2E7D32] hover:bg-[#236628] disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-md transition-colors cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Karthik Raja"
                  value={signupForm.name}
                  onChange={(e) => {
                    setSignupForm((p) => ({ ...p, name: e.target.value }));
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  className={`w-full bg-white border rounded-md px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:ring-1 ${
                    fieldErrors.name
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-[#E3DBD0] focus:border-[#2E7D32] focus:ring-[#2E7D32]'
                  }`}
                />
                {fieldErrors.name && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Mobile number
                </label>
                <input
                  type="tel"
                  required
                  maxLength={14}
                  placeholder="e.g. 9865899228"
                  value={signupForm.phone}
                  onChange={(e) => {
                    setSignupForm((p) => ({ ...p, phone: e.target.value }));
                    if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className={`w-full bg-white border rounded-md px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:ring-1 ${
                    fieldErrors.phone
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-[#E3DBD0] focus:border-[#2E7D32] focus:ring-[#2E7D32]'
                  }`}
                />
                {fieldErrors.phone && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={signupForm.email}
                  onChange={(e) => {
                    setSignupForm((p) => ({ ...p, email: e.target.value }));
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`w-full bg-white border rounded-md px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:ring-1 ${
                    fieldErrors.email
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-[#E3DBD0] focus:border-[#2E7D32] focus:ring-[#2E7D32]'
                  }`}
                />
                {fieldErrors.email && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 characters"
                  value={signupForm.password}
                  onChange={(e) => {
                    setSignupForm((p) => ({ ...p, password: e.target.value }));
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`w-full bg-white border rounded-md px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:ring-1 ${
                    fieldErrors.password
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-[#E3DBD0] focus:border-[#2E7D32] focus:ring-[#2E7D32]'
                  }`}
                />
                {fieldErrors.password && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.password}</p>}
              </div>
            </div>

            {/* Live Location Detection Block */}
            <div className="bg-[#EFEAE2] border border-[#E3DBD0] rounded-lg p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111111]">
                  <MapPin className="w-4 h-4 text-[#2E7D32] shrink-0" />
                  <span>Your Live Location (City / District / State)</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCaptureLocation(false)}
                  disabled={locLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-white hover:bg-[#EAF3EB] border border-[#DCD4C7] text-[#2E7D32] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {locLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                  <span>{locLoading ? 'Detecting location...' : 'Use My Live Location'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="City / District (e.g. Erode)"
                  value={location.city}
                  onChange={(e) => setLocation((p) => ({ ...p, city: e.target.value }))}
                  className="w-full bg-white border border-[#E3DBD0] rounded-md px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#2E7D32]"
                />
                <input
                  type="text"
                  placeholder="State (e.g. Tamil Nadu)"
                  value={location.state}
                  onChange={(e) => setLocation((p) => ({ ...p, state: e.target.value }))}
                  className="w-full bg-white border border-[#E3DBD0] rounded-md px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#2E7D32]"
                />
              </div>

              {locError && (
                <p className="text-[11px] text-red-600 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {locError}
                </p>
              )}
              {locSuccess && (
                <p className="text-[11px] text-[#2E7D32] flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {locSuccess}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#2E7D32] hover:bg-[#236628] disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-md transition-colors cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}

        {/* Staff / Admin Access Panel (matches clean bottom card in reference) */}
        <div className="bg-[#EFEAE2] border border-[#E3DBD0] rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4">
          <div className="flex items-center gap-2.5 text-xs text-[#5C564F]">
            <ShieldCheck className="w-4 h-4 text-[#2E7D32] shrink-0" />
            <span>Are you Sri Balaji staff or yard management?</span>
          </div>
          <Link
            to="/admin/login"
            className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-white hover:bg-[#FAF8F5] border border-[#DCD4C7] text-[#111111] text-xs font-semibold transition-colors shrink-0"
          >
            Staff / Admin Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Account;
