import 'dotenv/config';
import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET;

if (!secret || secret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters');
}

const token = jwt.sign(
  {
    sub: 'local-admin',
    role: process.env.MONITOR_ROLE || 'admin'
  },
  secret,
  {
    algorithm: 'HS256',
    issuer: 'mongopulse',
    audience: 'mongopulse-api',
    expiresIn: '12h'
  }
);

process.stdout.write(token + '\n');
