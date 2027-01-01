import type { CookieOptions } from 'express';
import { env } from './env.js';

// Clearing a cookie uses the same scope without a lifetime.
export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.IS_PRODUCTION,
  sameSite: env.COOKIE_SAME_SITE,
  path: '/',
};

export const accessTokenCookieOptions: CookieOptions = {
  ...cookieOptions,
  maxAge: 15 * 60 * 1000,
};

export const refreshTokenCookieOptions: CookieOptions = {
  ...cookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
