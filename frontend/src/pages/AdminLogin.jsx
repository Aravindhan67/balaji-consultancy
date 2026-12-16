import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { Lock, Mail, AlertCircle, Shield } from 'lucide-react';
import { validateEmail, validatePassword, hasFormErrors } from '../utils/formValidation';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, sessionExpired, sessionExpiredDevice, clearSessionExpired } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {
      email: validateEmail(email, true),
      password: validatePassword(password, 6)
    };
    if (hasFormErrors(errors)) {
      setFieldErrors(errors);
      setErrorMsg('Please enter a valid staff email and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setFieldErrors({});

    const res = await login(email.trim(), password);
    if (res.success) {
      navigate('/admin');
    } else {
      setErrorMsg(res.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-[#F8FAFC]">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl shadow-slate-200/60 space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center mb-2">
            <Logo size="normal" asLink={false} />
          </div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-900">
            Consultancy Staff Portal
          </h2>
          <p className="text-xs text-slate-500">
            Secure login for Balaji management to manage inventory, leads, and customer quotations.
          </p>
        </div>

        {sessionExpired && !errorMsg && (
          <div className="p-3 bg-amber-50 text-amber-800 rounded-xl text-xs flex items-center justify-between gap-2 border border-amber-200">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {sessionExpired === 'SESSION_REPLACED' ? (
                <span>
                  Signed out because this admin account logged in on{' '}
                  <strong>{sessionExpiredDevice || 'another device'}</strong>.
                </span>
              ) : (
                'Your admin session expired due to inactivity. Please sign in again.'
              )}
            </span>
            <button
              type="button"
              onClick={clearSessionExpired}
              className="text-amber-900 font-bold hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-2 border border-red-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Staff Email</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="Enter staff email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                className={`w-full text-xs bg-slate-50 border rounded-xl pl-9 pr-3.5 py-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 ${
                  fieldErrors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-orange-500'
                }`}
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            </div>
            {fieldErrors.email && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                className={`w-full text-xs bg-slate-50 border rounded-xl pl-9 pr-3.5 py-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 ${
                  fieldErrors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:ring-orange-500'
                }`}
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            </div>
            {fieldErrors.password && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-3.5 rounded-xl shadow-md shadow-orange-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <Shield className="w-4 h-4 text-white" />
            {loading ? 'Authenticating...' : 'Sign In to Admin Panel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
