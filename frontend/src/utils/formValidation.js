// Shared client-side form validation helpers for Balaji Auto & Agro Consultancy

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Normalizes an Indian mobile number by removing spaces/punctuation and stripping +91 or leading 0.
 */
export const normalizeIndianPhone = (value = '') => {
  const digits = String(value).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
};

export const validateName = (value, label = 'Full Name', min = 2, max = 80) => {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < min) return `${label} must be at least ${min} characters.`;
  if (trimmed.length > max) return `${label} must be under ${max} characters.`;
  if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
    return `${label} should contain only letters and basic punctuation.`;
  }
  return '';
};

export const validateIndianPhone = (value, required = true) => {
  const raw = String(value ?? '').trim();
  if (!raw) return required ? 'Mobile number is required.' : '';
  const normalized = normalizeIndianPhone(raw);
  if (!INDIAN_MOBILE_REGEX.test(normalized)) {
    return 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }
  return '';
};

export const validateEmail = (value, required = true) => {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return required ? 'Email address is required.' : '';
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Enter a valid email address (e.g. name@example.com).';
  }
  return '';
};

export const validateText = (
  value,
  label = 'Field',
  { required = true, min = 2, max = 1000 } = {}
) => {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return required ? `${label} is required.` : '';
  if (min && trimmed.length < min) return `${label} must be at least ${min} characters.`;
  if (max && trimmed.length > max) return `${label} must be under ${max} characters.`;
  return '';
};

export const validateYear = (
  value,
  { required = false, min = 1980, max = new Date().getFullYear() + 1 } = {}
) => {
  const raw = String(value ?? '').trim();
  if (!raw) return required ? 'Manufacturing year is required.' : '';
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min || num > max) {
    return `Enter a valid year between ${min} and ${max}.`;
  }
  return '';
};

export const validatePositiveNumber = (
  value,
  label = 'Amount',
  { required = true, min = 1, max = 100000000 } = {}
) => {
  const raw = String(value ?? '').trim();
  if (!raw) return required ? `${label} is required.` : '';
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) {
    return `${label} must be between ${min.toLocaleString('en-IN')} and ${max.toLocaleString('en-IN')}.`;
  }
  return '';
};

export const validateRating = (value) => {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return 'Please select a star rating between 1 and 5.';
  }
  return '';
};

export const validatePassword = (value, min = 6) => {
  const raw = String(value ?? '');
  if (!raw.trim()) return 'Password is required.';
  if (raw.length < min) return `Password must be at least ${min} characters.`;
  return '';
};

export const hasFormErrors = (errors = {}) =>
  Object.values(errors).some((msg) => Boolean(msg));
