import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = (key: string) => {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing env variable : ${key}`);
  }

  return value;
};

const environment = requiredEnv('ENVIRONMENT');
if (environment !== 'dev' && environment !== 'production') {
  throw new Error('ENVIRONMENT must be dev or production');
}

const isProduction = environment === 'production';
const port = Number(requiredEnv('PORT'));
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

const client = new URL(requiredEnv('CLIENT_URL'));
if (
  !['http:', 'https:'].includes(client.protocol) ||
  client.username ||
  client.password ||
  client.pathname !== '/' ||
  client.search ||
  client.hash
) {
  throw new Error('CLIENT_URL must be an HTTP or HTTPS origin without a path');
}
if (isProduction && client.protocol !== 'https:') {
  throw new Error('CLIENT_URL must use HTTPS in production');
}

const sameSite = process.env.COOKIE_SAME_SITE ?? 'lax';
if (sameSite !== 'lax' && sameSite !== 'none') {
  throw new Error('COOKIE_SAME_SITE must be lax or none');
}
if (sameSite === 'none' && !isProduction) {
  throw new Error('COOKIE_SAME_SITE=none requires secure production cookies');
}

export const env = {
  PORT: port,
  ENVIRONMENT: environment,
  IS_PRODUCTION: isProduction,
  COOKIE_SAME_SITE: sameSite,
  JWT_SECRET_ACCESS: requiredEnv('JWT_SECRET_ACCESS'),
  JWT_SECRET_REFRESH: requiredEnv('JWT_SECRET_REFRESH'),
  DATABASE_URL: requiredEnv('DATABASE_URL'),
  CLIENT_URL: client.origin,
} as const;
