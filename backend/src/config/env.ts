import dotenv from 'dotenv';
dotenv.config();

function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: required('DATABASE_URL', 'postgresql://localhost:5432/psk_dispatch'),
  JWT_SECRET: required('JWT_SECRET', 'dev-secret-change-me'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  TIMEZONE: 'Asia/Kolkata',
  INITIAL_HM_USER: process.env.INITIAL_HEAD_MONITOR_USERNAME ?? 'monitor',
  INITIAL_HM_PASS: process.env.INITIAL_HEAD_MONITOR_PASSWORD ?? 'ChangeMe@123',
  INITIAL_HM_NAME: process.env.INITIAL_HEAD_MONITOR_NAME ?? 'Head Monitor',
};
