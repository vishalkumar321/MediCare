import jwt from 'jsonwebtoken';

const getAccessSecret = () => process.env.JWT_ACCESS_SECRET;
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET;

export const generateAccessToken = (payload) => {
  return jwt.sign(payload, getAccessSecret(), { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' });
};

export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, getRefreshSecret(), { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, getAccessSecret());
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, getRefreshSecret());
};

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
};
