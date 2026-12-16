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

    const normalizedEmail = String(email).toLowerCase().trim();
    const isPrimaryEmail = normalizedEmail === adminEmail.toLowerCase().trim();

    let authenticatedAdmin = null;

    if (isPrimaryEmail) {
      const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
      let passwordMatches = false;
      if (adminPasswordHash) {
        passwordMatches = await bcrypt.compare(password, adminPasswordHash);
      } else {
        const a = crypto.createHash('sha256').update(String(password)).digest();
        const b = crypto.createHash('sha256').update(String(adminPassword)).digest();
        passwordMatches = crypto.timingSafeEqual(a, b);
      }
      if (passwordMatches) {
        authenticatedAdmin = {
          email: adminEmail,
          name: 'Balaji Management',
          role: 'Super Admin'
        };
      }
    } else {
      const dbAdmin = await DataStore.findAdminUserByEmail(normalizedEmail);
      if (dbAdmin && dbAdmin.passwordHash) {
        const matches = await bcrypt.compare(password, dbAdmin.passwordHash);
        if (matches) {
          authenticatedAdmin = {
            email: dbAdmin.email,
            name: dbAdmin.name,
            role: dbAdmin.role || 'Admin'
          };
        }
      }
    }

    if (!authenticatedAdmin) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const resolvedDeviceName =
      typeof deviceName === 'string' && deviceName.trim()
        ? deviceName.trim().slice(0, 80)
        : parseDeviceNameFromUA(req.headers['user-agent'] || '', req.headers['sec-ch-ua-model'] || '');

    const adminInfo = {
      ...authenticatedAdmin,
      deviceName: resolvedDeviceName
    };

    const tokens = issueTokenPair(
      { email: authenticatedAdmin.email, name: authenticatedAdmin.name, role: authenticatedAdmin.role },
      { deviceName: resolvedDeviceName }
    );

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
        name: rotated.admin.name || 'Balaji Management',
        role: rotated.admin.role || 'Super Admin'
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
      name: req.admin.name || 'Balaji Management',
      role: req.admin.role || 'Super Admin'
    }
  });
});

// List Admin Users (Admin)
router.get('/users', verifyAdmin, async (req, res) => {
  try {
    const primaryEmail = process.env.ADMIN_EMAIL || 'admin@balajiconsultancy.com';
    const dbUsers = await DataStore.getAdminUsers();
    const users = [
      {
        _id: 'primary_super_admin',
        name: 'Balaji Management',
        email: primaryEmail,
        role: 'Super Admin',
        isPrimary: true
      },
      ...dbUsers
    ];
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create Admin User (Admin)
router.post('/users', verifyAdmin, async (req, res) => {
  try {
    const { name, email, password, role = 'Admin' } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').toLowerCase().trim();
    const primaryEmail = (process.env.ADMIN_EMAIL || 'admin@balajiconsultancy.com').toLowerCase().trim();

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }
    if (!['Admin', 'Staff'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be Admin or Staff.' });
    }

    if (cleanEmail === primaryEmail || (await DataStore.findAdminUserByEmail(cleanEmail))) {
      return res.status(409).json({ success: false, message: 'An admin user with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const created = await DataStore.createAdminUser({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role,
      createdBy: req.admin.email
    });

    res.status(201).json({ success: true, message: 'Admin user created successfully', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete Admin User (Admin)
router.delete('/users/:id', verifyAdmin, async (req, res) => {
  try {
    if (req.params.id === 'primary_super_admin') {
      return res.status(400).json({ success: false, message: 'Primary Super Admin cannot be removed.' });
    }
    const deleted = await DataStore.deleteAdminUser(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Admin user not found.' });
    }
    res.json({ success: true, message: 'Admin user removed.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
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
