"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CryptoService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../config/env");
const ENVELOPE_PREFIX = 'enc:v1:';
const IV_BYTES = 12; // 96-bit nonce recommended by NIST SP 800-38D for AES-GCM
const AUTH_TAG_BYTES = 16;
const AES_KEY_BYTES = 32;
/**
 * Parse a 32-byte key from either 64-character hex or 44-character base64.
 * Failing fast on invalid key lengths prevents silent weak-key misconfiguration.
 */
function parseKeyMaterial(raw, envVarName) {
    const trimmed = raw.trim();
    if (!trimmed) {
        throw new Error(`[CryptoService] ${envVarName} is not configured. Generate one with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`);
    }
    if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
        return Buffer.from(trimmed, 'hex');
    }
    const b64 = Buffer.from(trimmed, 'base64');
    if (b64.length === AES_KEY_BYTES) {
        return b64;
    }
    throw new Error(`[CryptoService] ${envVarName} must decode to exactly ${AES_KEY_BYTES} bytes (64 hex chars or 32-byte base64).`);
}
class CryptoService {
    static getMasterKey() {
        return parseKeyMaterial(env_1.config.system.encryptionKey, 'SYSTEM_ENCRYPTION_KEY');
    }
    static getBlindIndexKey() {
        return parseKeyMaterial(env_1.config.system.blindIndexKey, 'SYSTEM_BLIND_INDEX_KEY');
    }
    /**
     * Verify key configuration without throwing during public-route boot.
     */
    static isConfigured() {
        try {
            this.getMasterKey();
            this.getBlindIndexKey();
            return true;
        }
        catch {
            return false;
        }
    }
    /**
     * Validate encryption keys explicitly at /system startup or during tests.
     */
    static assertConfigured() {
        this.getMasterKey();
        this.getBlindIndexKey();
    }
    static isEncryptedEnvelope(value) {
        return typeof value === 'string' && value.startsWith(ENVELOPE_PREFIX);
    }
    /**
     * Encrypt a UTF-8 string using AES-256-GCM with a fresh random 12-byte IV.
     * Never reusing an IV under the same key is critical to preserve GCM confidentiality and tag integrity.
     */
    static encryptField(plaintext) {
        if (!plaintext)
            return '';
        const key = this.getMasterKey();
        const iv = crypto_1.default.randomBytes(IV_BYTES);
        const cipher = crypto_1.default.createCipheriv('aes-256-gcm', key, iv, { authTagLength: AUTH_TAG_BYTES });
        const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
        const authTag = cipher.getAuthTag();
        return `${ENVELOPE_PREFIX}${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
    }
    /**
     * Decrypt a versioned `enc:v1:<iv>:<tag>:<ciphertext>` envelope.
     * Throws if ciphertext or authTag has been tampered with.
     */
    static decryptField(envelope) {
        if (!envelope)
            return '';
        if (!this.isEncryptedEnvelope(envelope)) {
            throw new Error('[CryptoService] Refusing to decrypt value without valid enc:v1 envelope');
        }
        const parts = envelope.slice(ENVELOPE_PREFIX.length).split(':');
        if (parts.length !== 3) {
            throw new Error('[CryptoService] Malformed enc:v1 envelope structure');
        }
        const [ivB64, tagB64, dataB64] = parts;
        const iv = Buffer.from(ivB64, 'base64');
        const authTag = Buffer.from(tagB64, 'base64');
        const ciphertext = Buffer.from(dataB64, 'base64');
        if (iv.length !== IV_BYTES || authTag.length !== AUTH_TAG_BYTES) {
            throw new Error('[CryptoService] Invalid IV or GCM auth tag length');
        }
        const key = this.getMasterKey();
        const decipher = crypto_1.default.createDecipheriv('aes-256-gcm', key, iv, { authTagLength: AUTH_TAG_BYTES });
        decipher.setAuthTag(authTag);
        const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
        return decrypted.toString('utf8');
    }
    /**
     * Compute a deterministic HMAC-SHA256 blind index for exact-match queries
     * on encrypted columns (e.g., emailHash, phoneHash) without exposing plaintext.
     */
    static computeBlindIndex(value) {
        const normalized = value.trim().toLowerCase();
        if (!normalized)
            return '';
        const key = this.getBlindIndexKey();
        return crypto_1.default.createHmac('sha256', key).update(normalized, 'utf8').digest('hex');
    }
    /**
     * Hash a raw device cookie token with SHA-256 before storing in MySQL.
     * Even if database backups leak, attackers cannot forge a device cookie from tokenHash.
     */
    static hashDeviceToken(rawToken) {
        return crypto_1.default.createHash('sha256').update(rawToken, 'utf8').digest('hex');
    }
    /**
     * Generate a cryptographically random 32-byte URL-safe device token.
     */
    static generateDeviceToken() {
        return crypto_1.default.randomBytes(32).toString('base64url');
    }
    /**
     * Generate a short human-readable approval code (e.g., DEV-4821) for the pending screen.
     */
    static generateApprovalCode() {
        const num = crypto_1.default.randomInt(1000, 9999);
        return `DEV-${num}`;
    }
    /**
     * Truncate long envelopes for compact display while preserving the `enc:v1:...` prefix.
     */
    static formatCiphertextPreview(envelope, maxLength = 54) {
        if (!envelope)
            return '';
        if (envelope.length <= maxLength)
            return envelope;
        return `${envelope.slice(0, maxLength - 3)}...`;
    }
}
exports.CryptoService = CryptoService;
