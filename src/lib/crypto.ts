/**
 * @file crypto.ts
 * @description Cryptographic utilities for secure data handling
 */

/**
 * Generate a cryptographically secure unique ID
 */
export const generateSecureId = (): string => {
  // Use crypto.randomUUID if available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback: Use crypto.getRandomValues
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Last resort fallback (should not happen in modern browsers)
  console.warn('crypto API not available, using timestamp-based ID');
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
};

/**
 * Generate a random salt for password hashing
 */
const generateSalt = (): string => {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Simple hash function fallback for non-secure contexts (development only)
 * This is NOT cryptographically secure - only used when crypto.subtle is unavailable
 */
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  // Convert to positive hex string
  const positiveHash = Math.abs(hash);
  return positiveHash.toString(16).padStart(8, '0');
};

/**
 * Generate a simple salt for fallback hashing
 */
const generateSimpleSalt = (): string => {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15) +
         Date.now().toString(36);
};

/**
 * Hash password using dev fallback method (for consistency when verifying dev-format hashes)
 * This ensures passwords hashed with dev fallback can always be verified regardless of crypto.subtle availability
 * MUST be defined before hashPassword since it's used there
 */
const hashPasswordDevFallback = (password: string, salt: string): string => {
  const combined = salt + password + 'shikho_dev_salt';
  const hash1 = simpleHash(combined);
  const hash2 = simpleHash(combined + hash1);
  const hash3 = simpleHash(hash1 + hash2);
  const hash4 = simpleHash(hash2 + hash3);
  return `dev:${salt}:${hash1}${hash2}${hash3}${hash4}`;
};

/**
 * Secure password hashing using PBKDF2 with unique salt per user
 * Format: salt:hash
 * Falls back to simple hash in non-secure contexts (development over HTTP)
 */
export const hashPassword = async (password: string, providedSalt?: string): Promise<string> => {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  // Check if Web Crypto API is available (requires secure context)
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    // Fallback for development over HTTP (non-secure context)
    console.warn('⚠️ Web Crypto API not available - using fallback hash (development only)');
    const salt = providedSalt || generateSimpleSalt();
    // Use the helper function for consistency with verification
    return hashPasswordDevFallback(password, salt);
  }

  // Generate or use provided salt
  const salt = providedSalt || generateSalt();

  // Convert password and salt to buffers
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  const saltBuffer = encoder.encode(salt);

  // Import password as key
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  // Derive bits using PBKDF2
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 100000, // 100k iterations for security
      hash: 'SHA-256'
    },
    keyMaterial,
    256 // 256-bit key
  );

  // Convert to hex
  const hashArray = Array.from(new Uint8Array(derivedBits));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

  // Return salt:hash format
  return `${salt}:${hashHex}`;
};

/**
 * Verify password against hash
 * Supports: dev format (dev:salt:hash), new format (salt:hash), and legacy SHA-256 format
 */
export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  if (!password || !storedHash) return false;

  // Check if it's dev fallback format (dev:salt:hash)
  // IMPORTANT: Always use dev fallback method for dev-format hashes to ensure consistency
  if (storedHash.startsWith('dev:')) {
    const parts = storedHash.split(':');
    if (parts.length === 3) {
      const salt = parts[1];
      // Use dev fallback method directly (not hashPassword which might use crypto.subtle)
      const passwordHash = hashPasswordDevFallback(password, salt);
      return passwordHash === storedHash;
    }
    return false;
  }

  // Check if it's new format (contains colon) - PBKDF2 hash
  if (storedHash.includes(':')) {
    // Extract salt from stored hash
    const [salt] = storedHash.split(':');

    // If crypto.subtle is not available but we have a PBKDF2 hash, we cannot verify it
    // This can happen if user registered on HTTPS but is now on HTTP
    if (typeof crypto === 'undefined' || !crypto.subtle) {
      console.warn('Cannot verify PBKDF2 hash: crypto.subtle not available');
      return false;
    }

    // Hash password with the same salt
    const passwordHash = await hashPassword(password, salt);
    return passwordHash === storedHash;
  }

  // Legacy format - SHA-256 with hardcoded salt (for backward compatibility)
  // This code will be removed after all users migrate
  const legacySalt = 'shikho_teacher_portal_salt_v1';
  const textToHash = legacySalt + password;

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(textToHash);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex === storedHash;
  }

  // Fallback for legacy format in non-secure context
  const combined = legacySalt + password;
  const hash1 = simpleHash(combined);
  const hash2 = simpleHash(combined + hash1);
  const hash3 = simpleHash(hash1 + hash2);
  const hash4 = simpleHash(hash2 + hash3);
  const fallbackHash = hash1 + hash2 + hash3 + hash4;
  return fallbackHash === storedHash;
};

/**
 * Sanitize user input to prevent XSS
 */
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return '';

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number (Bangladesh format)
 * @deprecated Use isValidBangladeshPhone from validation.ts instead
 */
export const isValidBangladeshPhone = (phone: string): boolean => {
  // Bangladesh phone: 01XXXXXXXXX (11 digits starting with 01)
  const phoneRegex = /^01[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
};
