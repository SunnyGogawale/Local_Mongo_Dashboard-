
import jwt from 'jsonwebtoken';
import { z } from 'zod';

export const roles = {
  viewer: 1,
  operator: 2,
  admin: 3
};

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ')
    ? header.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      error: 'Authentication required'
    });
  }

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ['HS256'],
        issuer: 'mongopulse',
        audience: 'mongopulse-api'
      }
    );

    if (!roles[payload.role] || !payload.sub) {
      throw new Error('Invalid claims');
    }

    req.user = {
      id: payload.sub,
      role: payload.role
    };

    next();
  } catch {
    res.status(401).json({
      error: 'Invalid or expired token'
    });
  }
}

export function requireRole(minimum) {
  return (req, res, next) => {
    if (roles[req.user?.role] < roles[minimum]) {
      return res.status(403).json({
        error: 'Insufficient permissions'
      });
    }

    next();
  };
}

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: 'Invalid request',
        details: z.flattenError(result.error)
      });
    }

    req.validatedBody = result.data;
    next();
  };
}

export function asyncHandler(fn) {
  return (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);
}
