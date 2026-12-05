import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sessionsFilePath = path.join(__dirname, '..', 'data', 'sessions.json');

const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const getIdleTimeoutMs = () => {
  const mins = Number(process.env.ADMIN_IDLE_TIMEOUT_MINUTES);
  if (Number.isFinite(mins) && mins > 0) return mins * 60 * 1000;
  return 4 * 60 * 60 * 1000; // Default: 4 hours of inactivity
};

export const getIdleTimeoutSeconds = () => Math.floor(getIdleTimeoutMs() / 1000);

const accessStore = new Map(); // hash(accessToken) -> { admin, refreshHash, expiresAt, lastActivityAt }
const refreshStore = new Map(); // hash(refreshToken) -> { admin, accessHash, expiresAt, lastActivityAt }
const replacedTokens = new Map(); // hash(token) -> expiresAt (tracks tokens displaced by a newer login)

const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
const generateOpaqueToken = () => crypto.randomBytes(32).toString('hex');

const isExpiredOrIdle = (entry, now = Date.now()) => {
  if (!entry) return true;
  if (now > entry.expiresAt) return true;
  const lastActivity = entry.lastActivityAt || now;
  if (now - lastActivity > getIdleTimeoutMs()) return true;
  return false;
};

const pruneReplacedTokens = (now = Date.now()) => {
  for (const [k, entry] of replacedTokens.entries()) {
    if (!entry || now > entry.expiresAt) replacedTokens.delete(k);
  }
};

const loadSessions = () => {
  try {
    if (!fs.existsSync(sessionsFilePath)) return;
    const raw = JSON.parse(fs.readFileSync(sessionsFilePath, 'utf8'));
    const now = Date.now();
    (raw.access || []).forEach(([k, v]) => {
      if (!isExpiredOrIdle(v, now)) accessStore.set(k, v);
    });
    (raw.refresh || []).forEach(([k, v]) => {
      if (!isExpiredOrIdle(v, now)) refreshStore.set(k, v);
    });
  } catch (err) {
    console.warn('Could not load persisted auth sessions:', err.message);
  }
};

const persistSessions = () => {
  try {
    const now = Date.now();
    for (const [k, v] of accessStore.entries()) {
      if (isExpiredOrIdle(v, now)) accessStore.delete(k);
    }
    for (const [k, v] of refreshStore.entries()) {
      if (isExpiredOrIdle(v, now)) refreshStore.delete(k);
    }
    pruneReplacedTokens(now);
    fs.writeFileSync(
      sessionsFilePath,
      JSON.stringify({
        access: Array.from(accessStore.entries()),
        refresh: Array.from(refreshStore.entries())
      }),
      'utf8'
    );
  } catch (err) {
    console.warn('Could not persist auth sessions:', err.message);
  }
};

loadSessions();

/**
 * Revokes all existing sessions for the given admin email (enforces 1 user/device at a time).
 */
const revokeExistingAdminSessions = (email, newDeviceName = 'another device') => {
  if (!email) return;
  const normalized = email.toLowerCase().trim();
  const markerExpiry = Date.now() + 60 * 60 * 1000; // Remember displacement for 1 hour

  for (const [k, v] of accessStore.entries()) {
    if (v?.admin?.email?.toLowerCase().trim() === normalized) {
      replacedTokens.set(k, { expiresAt: markerExpiry, deviceName: newDeviceName });
      accessStore.delete(k);
    }
  }
  for (const [k, v] of refreshStore.entries()) {
    if (v?.admin?.email?.toLowerCase().trim() === normalized) {
      replacedTokens.set(k, { expiresAt: markerExpiry, deviceName: newDeviceName });
      refreshStore.delete(k);
    }
  }
};

/**
 * Checks whether a token was invalidated because the admin logged in on another device,
 * and returns the displacing device name (or null if not replaced).
 */
export const getReplacedSessionDevice = (token) => {
  if (!token || typeof token !== 'string') return null;
  const h = hashToken(token);
  const entry = replacedTokens.get(h);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    replacedTokens.delete(h);
    return null;
  }
  return entry.deviceName || 'another device';
};

export const wasTokenReplaced = (token) => Boolean(getReplacedSessionDevice(token));

/**
 * Issues a new opaque Access Token (15m) + Refresh Token (7d) pair.
 * Enforces single active session per admin unless singleSession=false (used by rotation).
 */
export const issueTokenPair = (adminPayload, { singleSession = true, deviceName = 'another device' } = {}) => {
  if (singleSession && adminPayload?.email) {
    revokeExistingAdminSessions(adminPayload.email, deviceName);
  }

  const accessToken = generateOpaqueToken();
  const refreshToken = generateOpaqueToken();
  const accessHash = hashToken(accessToken);
  const refreshHash = hashToken(refreshToken);
  const now = Date.now();

  accessStore.set(accessHash, {
    admin: adminPayload,
    refreshHash,
    expiresAt: now + ACCESS_TOKEN_TTL_MS,
    lastActivityAt: now
  });

  refreshStore.set(refreshHash, {
    admin: adminPayload,
    accessHash,
    expiresAt: now + REFRESH_TOKEN_TTL_MS,
    lastActivityAt: now
  });

  persistSessions();

  return {
    accessToken,
    refreshToken,
    accessExpiresIn: Math.floor(ACCESS_TOKEN_TTL_MS / 1000),
    refreshExpiresIn: Math.floor(REFRESH_TOKEN_TTL_MS / 1000),
    sessionIdleTimeoutSec: getIdleTimeoutSeconds()
  };
};

/**
 * Verifies an opaque Access Token (checking both TTL and idle timeout) and refreshes lastActivityAt.
 */
export const verifyAccessToken = (accessToken) => {
  if (!accessToken || typeof accessToken !== 'string') return null;
  const accessHash = hashToken(accessToken);
  const entry = accessStore.get(accessHash);
  const now = Date.now();

  if (isExpiredOrIdle(entry, now)) {
    if (entry?.refreshHash) refreshStore.delete(entry.refreshHash);
    accessStore.delete(accessHash);
    persistSessions();
    return null;
  }

  entry.lastActivityAt = now;
  const pairedRefresh = entry.refreshHash ? refreshStore.get(entry.refreshHash) : null;
  if (pairedRefresh) pairedRefresh.lastActivityAt = now;

  return entry.admin;
};

/**
 * Validates a Refresh Token (checking both TTL and idle timeout), rotates it, and issues a fresh pair.
 */
export const rotateRefreshToken = (refreshToken) => {
  if (!refreshToken || typeof refreshToken !== 'string') return null;
  const refreshHash = hashToken(refreshToken);
  const entry = refreshStore.get(refreshHash);
  const now = Date.now();

  refreshStore.delete(refreshHash);
  if (entry?.accessHash) {
    accessStore.delete(entry.accessHash);
  }

  if (isExpiredOrIdle(entry, now)) {
    persistSessions();
    return null;
  }

  const nextPair = issueTokenPair(entry.admin, { singleSession: false });
  return {
    ...nextPair,
    admin: entry.admin
  };
};

/**
 * Revokes access and/or refresh tokens on logout.
 */
export const revokeSession = ({ accessToken, refreshToken } = {}) => {
  if (accessToken) {
    const accessHash = hashToken(accessToken);
    const entry = accessStore.get(accessHash);
    if (entry?.refreshHash) refreshStore.delete(entry.refreshHash);
    accessStore.delete(accessHash);
  }
  if (refreshToken) {
    const refreshHash = hashToken(refreshToken);
    const entry = refreshStore.get(refreshHash);
    if (entry?.accessHash) accessStore.delete(entry.accessHash);
    refreshStore.delete(refreshHash);
  }
  persistSessions();
};
