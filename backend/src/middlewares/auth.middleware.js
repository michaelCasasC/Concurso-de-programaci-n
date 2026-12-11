import jwt from 'jsonwebtoken';
import { HttpError } from '../utils/http-error.js';

export function demoModeEnabled() {
  return process.env.NODE_ENV !== 'production' && process.env.DEMO_MODE !== 'false';
}

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new HttpError(500, 'La autenticación no está configurada correctamente');
  }
  return 'aqualink-development-only-secret-change-this';
}

export function optionalAuth(request, _response, next) {
  const header = request.get('authorization');
  if (!header) {
    request.auth = demoModeEnabled() ? { demo: true } : null;
    return next();
  }

  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Token de autenticación inválido'));
  }

  let secret;
  try {
    secret = jwtSecret();
  } catch (error) {
    return next(error);
  }
  try {
    const payload = jwt.verify(token, secret);
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId < 1 || !['CIUDADANO', 'PROVEEDOR'].includes(payload.rol)) {
      throw new Error('JWT sin identidad válida');
    }
    request.auth = { userId, rol: payload.rol, demo: false };
    return next();
  } catch {
    return next(new HttpError(401, 'Token inválido o vencido'));
  }
}

export function requireAuth(request, _response, next) {
  if (!request.auth?.userId) return next(new HttpError(401, 'Autenticación requerida'));
  return next();
}

export function requireRole(...roles) {
  return (request, _response, next) => {
    if (request.auth?.demo && demoModeEnabled()) return next();
    if (!request.auth?.userId) return next(new HttpError(401, 'Autenticación requerida'));
    if (!roles.includes(request.auth.rol)) return next(new HttpError(403, 'No tienes permiso para esta operación'));
    return next();
  };
}

export function signAccessToken(user) {
  return jwt.sign({ rol: user.rol }, jwtSecret(), {
    subject: String(user.id),
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}
