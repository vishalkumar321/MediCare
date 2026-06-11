import crypto from 'crypto';

/**
 * Generates a cryptographically secure random token for share links
 * @returns {string} 64-character hex string
 */
export const generateShareToken = () => {
  return crypto.randomBytes(32).toString('hex');
};
