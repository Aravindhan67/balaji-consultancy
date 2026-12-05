import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sessionsFilePath = path.join(__dirname, '..', 'data', 'sessions.json');

const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const accessStore = new Map(); // hash(accessToken) -> { admin, refreshHash, expiresAt }
const refreshStore = new Map(); // hash(refreshToken) -> { admin, accessHash, expiresAt }

const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
const generateOpaqueToken = () => crypto.randomBytes(32).toString('hex');

const loadSessions = () => {
  try {
    if (!fs.existsSync(sessionsFilePath)) return;
    const raw = JSON.parse(fs.readFileSync(sessionsFilePath, 'utf8'));
    const now = Date.now();
    (raw.access || []).forEach(([k, v]) => {
      if (v && v.expiresAt > now) accessStore.set(k, v);
    });
    (raw.refresh || []).forEach(([k, v]) => {
      if (v && v.expiresAt > now) refreshStore.set(k, v);
    });
  } catch (err) {
    console.warn('Could not load persisted auth sessions:', err.message);
  }
};

const persistSessions = () => {
  try {
    const now = Date.now();
    for (const [k, v] of accessStore.entries()) {
      if (v.expiresAt <= now) accessStore.delete(k);
    }
    for (const [k, v] of refreshStore.entries()) {
      if (v.expiresAt <= now) refreshStore.delete(k);
    }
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
 * Issues a new opaque Access Token (15m) + Refresh Token (7d) pair.
 */
export const issueTokenPair = (adminPayload) => {
  const accessToken = generateOpaqueToken();
  const refreshToken = generateOpaqueToken();
  const accessHash = hashToken(accessToken);
  const refreshHash = hashToken(refreshToken);
  const now = Date.now();

  accessStore.set(accessHash, {
    admin: adminPayload,
    refreshHash,
    expiresAt: now + ACCESS_TOKEN_TTL_MS
  });

  refreshStore.set(refreshHash, {
    admin: adminPayload,
    accessHash,
    expiresAt: now + REFRESH_TOKEN_TTL_MS
  });

  persistSessions();

  return {
    accessToken,
    refreshToken,
    accessExpiresIn: Math.floor(ACCESS_TOKEN_TTL_MS / 1000),
    refreshExpiresIn: Math.floor(REFRESH_TOKEN_TTL_MS / 1000)
  };
};

/**
 * Verifies an opaque Access Token and returns the admin payload or null.
 */
export const verifyAccessToken = (accessToken) => {
  if (!accessToken || typeof accessToken !== 'string') return null;
  const accessHash = hashToken(accessToken);
  const entry = accessStore.get(accessHash);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    accessStore.delete(accessHash);
    persistSessions();
    return null;
  }
  return entry.admin;
};

/**
 * Validates a Refresh Token, rotates it (revoking the old pair), and issues a fresh pair.
 */
export const rotateRefreshToken = (refreshToken) => {
  if (!refreshToken || typeof refreshToken !== 'string') return null;
  const refreshHash = hashToken(refreshToken);
  const entry = refreshStore.get(refreshHash);
  if (!entry) return null;

  // Always consume/revoke the old refresh & paired access token (rotation)
  refreshStore.delete(refreshHash);
  if (entry.accessHash) {
    accessStore.delete(entry.accessHash);
  }

  if (Date.now() > entry.expiresAt) {
    persistSessions();
    return null;
  }

  const nextPair = issueTokenPair(entry.admin);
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
