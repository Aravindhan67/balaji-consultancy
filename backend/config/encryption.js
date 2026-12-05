import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const keyFilePath = path.join(__dirname, '..', 'data', '.encryption.key');

const ENC_PREFIX = 'enc:v1:';
let cachedKey = null;

/**
 * Returns a 32-byte AES-256 key derived from DATA_ENCRYPTION_KEY env var,
 * or persists a locally generated 32-byte key in backend/data/.encryption.key.
 */
const getEncryptionKey = () => {
  if (cachedKey) return cachedKey;

  const envSecret = (process.env.DATA_ENCRYPTION_KEY || process.env.ENCRYPTION_KEY || '').trim();
  if (envSecret) {
    cachedKey = /^[a-f0-9]{64}$/i.test(envSecret)
      ? Buffer.from(envSecret, 'hex')
      : crypto.createHash('sha256').update(envSecret).digest();
    return cachedKey;
  }

  try {
    if (fs.existsSync(keyFilePath)) {
      const hex = fs.readFileSync(keyFilePath, 'utf8').trim();
      if (/^[a-f0-9]{64}$/i.test(hex)) {
        cachedKey = Buffer.from(hex, 'hex');
        return cachedKey;
      }
    }
    const generated = crypto.randomBytes(32);
    const dataDir = path.dirname(keyFilePath);
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(keyFilePath, generated.toString('hex'), { encoding: 'utf8', mode: 0o600 });
    cachedKey = generated;
    return cachedKey;
  } catch (err) {
    // Fallback deterministic per-process key if filesystem is read-only
    cachedKey = crypto.randomBytes(32);
    console.warn('⚠️  Could not persist encryption key file:', err.message);
    return cachedKey;
  }
};

/**
 * Encrypts a string with AES-256-GCM. Already-encrypted values are returned unchanged.
 */
export const encryptText = (value) => {
  if (value === undefined || value === null || value === '') return value;
  const str = String(value);
  if (str.startsWith(ENC_PREFIX)) return str;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(str, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${ENC_PREFIX}${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
};

/**
 * Decrypts an AES-256-GCM encrypted string. Legacy plaintext values are returned as-is.
 */
export const decryptText = (value) => {
  if (value === undefined || value === null || value === '') return value;
  const str = String(value);
  if (!str.startsWith(ENC_PREFIX)) return str;

  try {
    const parts = str.slice(ENC_PREFIX.length).split(':');
    if (parts.length !== 3) return str;

    const [ivB64, tagB64, dataB64] = parts;
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64')),
      decipher.final()
    ]);
    return decrypted.toString('utf8');
  } catch (err) {
    return '[Encrypted]';
  }
};

export const encryptFields = (obj, fields = []) => {
  if (!obj || typeof obj !== 'object') return obj;
  const copy = typeof obj.toObject === 'function' ? obj.toObject() : { ...obj };
  fields.forEach((f) => {
    if (copy[f]) copy[f] = encryptText(copy[f]);
  });
  return copy;
};

export const decryptFields = (obj, fields = []) => {
  if (!obj || typeof obj !== 'object') return obj;
  const copy = typeof obj.toObject === 'function' ? obj.toObject() : { ...obj };
  fields.forEach((f) => {
    if (copy[f]) copy[f] = decryptText(copy[f]);
  });
  return copy;
};
