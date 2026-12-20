import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { DataStore } from '../data/store.js';
import { publicPostLimiter, loginLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const getUserJwtSecret = () =>
  process.env.JWT_SECRET || 'balaji_consultancy_super_secure_jwt_secret_key_2026';

const signUserToken = (user) =>
  jwt.sign(
    { id: String(user._id), email: user.email, role: 'customer' },
    getUserJwtSecret(),
    { expiresIn: '7d' }
  );

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
};

const verifyUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getUserJwtSecret());
    if (decoded.role !== 'customer') {
      return res.status(403).json({ success: false, message: 'Invalid user token' });
    }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
  }
};

// POST /api/users/register
router.post('/register', publicPostLimiter, async (req, res) => {
  try {
    const { name, email, phone, password, location } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').toLowerCase().trim();
    const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);

    if (cleanName.length < 2) {
      return res.status(400).json({ success: false, message: 'Full name must be at least 2 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existing = await DataStore.findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists. Please sign in.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const cleanLocation = location && typeof location === 'object'
      ? {
          address: String(location.address || '').trim().slice(0, 200),
          city: String(location.city || '').trim().slice(0, 80),
          state: String(location.state || '').trim().slice(0, 80),
          lat: Number.isFinite(Number(location.lat)) ? Number(location.lat) : null,
          lng: Number.isFinite(Number(location.lng)) ? Number(location.lng) : null,
          updatedAt: new Date().toISOString()
        }
      : { address: '', city: '', state: '', lat: null, lng: null, updatedAt: null };

    const created = await DataStore.createUser({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash,
      location: cleanLocation
    });

    const token = signUserToken(created);
    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: sanitizeUser(created)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users/login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password, location } = req.body || {};
    const cleanEmail = String(email || '').toLowerCase().trim();
    if (!cleanEmail || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await DataStore.findUserByEmail(cleanEmail);
    if (!user || !user.passwordHash) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const matches = await bcrypt.compare(String(password), user.passwordHash);
    if (!matches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    let finalUser = user;
    if (location && typeof location === 'object' && (location.city || location.lat !== null)) {
      const updated = await DataStore.updateUserLocation(String(user._id), {
        address: String(location.address || '').trim().slice(0, 200),
        city: String(location.city || '').trim().slice(0, 80),
        state: String(location.state || '').trim().slice(0, 80),
        lat: Number.isFinite(Number(location.lat)) ? Number(location.lat) : null,
        lng: Number.isFinite(Number(location.lng)) ? Number(location.lng) : null,
        updatedAt: new Date().toISOString()
      });
      if (updated) finalUser = updated;
    }

    const token = signUserToken(finalUser);
    res.json({
      success: true,
      message: 'Signed in successfully!',
      token,
      user: sanitizeUser(finalUser)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/me
router.get('/me', verifyUser, async (req, res) => {
  try {
    const user = await DataStore.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/location
router.put('/location', verifyUser, async (req, res) => {
  try {
    const { address, city, state, lat, lng } = req.body || {};
    const updated = await DataStore.updateUserLocation(req.user.id, {
      address: String(address || '').trim().slice(0, 200),
      city: String(city || '').trim().slice(0, 80),
      state: String(state || '').trim().slice(0, 80),
      lat: Number.isFinite(Number(lat)) ? Number(lat) : null,
      lng: Number.isFinite(Number(lng)) ? Number(lng) : null,
      updatedAt: new Date().toISOString()
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    res.json({ success: true, message: 'Location updated', user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
