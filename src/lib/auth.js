import { SignJWT, jwtVerify } from 'jose';
import { serialize } from 'cookie';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-super-secret-key-change-in-prod';
const secretKey = new TextEncoder().encode(JWT_SECRET);
const JWT_EXPIRES_IN = '7d';

/**
 * Sign a JWT token with user payload
 * @param {Object} payload 
 * @returns {Promise<string>} jwt token
 */
export async function signToken(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(secretKey);
}

/**
 * Verify a JWT token
 * @param {string} token 
 * @returns {Promise<Object|null>} payload or null if invalid
 */
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload;
  } catch (error) {
    return null;
  }
}

/**
 * Generate a Set-Cookie header string for the JWT token
 * @param {string} token 
 * @returns {string} Set-Cookie header
 */
export function generateAuthCookie(token) {
  return serialize('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  });
}

/**
 * Generate a Set-Cookie header string to clear the JWT token
 * @returns {string} Set-Cookie header
 */
export function clearAuthCookie() {
  return serialize('auth_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: -1,
    path: '/',
  });
}
