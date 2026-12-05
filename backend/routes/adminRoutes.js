import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { DataStore } from '../data/store.js';
import { verifyAdmin } from '../middleware/auth.js';
import { issueTokenPair, rotateRefreshToken, revokeSession, getReplacedSessionDevice } from '../config/authConfig.js';
import { loginLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const parseDeviceNameFromUA = (ua = '', hintModel = '') => {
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

  const cleanHint = String(hintModel || '').replace(/^"|"$/g, '').trim();
  if (cleanHint && cleanHint.toUpperCase() !== 'K') {
    return `${browser} on ${cleanHint}`;
  }

  const androidMatch = ua.match(/Android\s[^;]+;\s*([^;)]+?)(?:\s+Build\/|\))/i);
  if (androidMatch && androidMatch[1] && androidMatch[1].trim().toUpperCase() !== 'K') {
    return `${browser} on ${androidMatch[1].trim()}`;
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

// Admin Login (Issues opaque Access Token + Refresh Token)
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password, deviceName } = req.body;
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@balajiconsultancy.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
    let passwordMatches = false;
    if (adminPasswordHash) {
      passwordMatches = await bcrypt.compare(password, adminPasswordHash);
    } else {
      const a = crypto.createHash('sha256').update(String(password)).digest();
      const b = crypto.createHash('sha256').update(String(adminPassword)).digest();
      passwordMatches = crypto.timingSafeEqual(a, b);
    }

    if (email.toLowerCase().trim() !== adminEmail.toLowerCase().trim() || !passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const resolvedDeviceName =
      typeof deviceName === 'string' && deviceName.trim()
        ? deviceName.trim().slice(0, 80)
        : parseDeviceNameFromUA(req.headers['user-agent'] || '', req.headers['sec-ch-ua-model'] || '');

    const adminInfo = {
      email: adminEmail,
      name: 'Balaji Management',
      role: 'Super Admin',
      deviceName: resolvedDeviceName
    };

    const tokens = issueTokenPair({ email: adminEmail, role: 'admin' }, { deviceName: resolvedDeviceName });

    res.json({
      success: true,
      message: 'Login successful',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      accessExpiresIn: tokens.accessExpiresIn,
      refreshExpiresIn: tokens.refreshExpiresIn,
      sessionIdleTimeoutSec: tokens.sessionIdleTimeoutSec,
      token: tokens.accessToken,
      admin: adminInfo
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Rotate Refresh Token -> New Access Token + Refresh Token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'Refresh token is required' });
    }

    const rotated = rotateRefreshToken(refreshToken);
    if (!rotated) {
      const replacedByDevice = getReplacedSessionDevice(refreshToken);
      if (replacedByDevice) {
        return res.status(401).json({
          success: false,
          code: 'SESSION_REPLACED',
          replacedByDevice,
          message: `Signed out because this admin account logged in on ${replacedByDevice}.`
        });
      }
      return res.status(401).json({ success: false, message: 'Refresh token invalid or expired. Please sign in again.' });
    }

    res.json({
      success: true,
      accessToken: rotated.accessToken,
      refreshToken: rotated.refreshToken,
      accessExpiresIn: rotated.accessExpiresIn,
      refreshExpiresIn: rotated.refreshExpiresIn,
      sessionIdleTimeoutSec: rotated.sessionIdleTimeoutSec,
      token: rotated.accessToken,
      admin: {
        email: rotated.admin.email,
        name: 'Balaji Management',
        role: 'Super Admin'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Logout (Revokes Access + Refresh tokens)
router.post('/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  const accessToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  const { refreshToken } = req.body || {};
  revokeSession({ accessToken, refreshToken });
  res.json({ success: true, message: 'Logged out successfully' });
});

// Admin Profile verification
router.get('/me', verifyAdmin, (req, res) => {
  res.json({
    success: true,
    admin: {
      email: req.admin.email,
      name: 'Balaji Management',
      role: 'Super Admin'
    }
  });
});

// Dashboard stats
router.get('/stats', verifyAdmin, async (req, res) => {
  try {
    const stats = await DataStore.getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sold Product Audit & Backup Records
router.get('/sold-audit', verifyAdmin, async (req, res) => {
  try {
    const audits = await DataStore.syncAndGetSoldAudits(req.admin?.email);
    const totalSoldValue = audits.reduce((sum, a) => sum + (Number(a.soldPrice) || 0), 0);
    res.json({
      success: true,
      count: audits.length,
      totalSoldValue,
      backupFile: 'backend/data/sold-audit-backup.json',
      data: audits
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
