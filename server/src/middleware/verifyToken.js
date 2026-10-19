import { adminAuth } from '../config/firebaseAdmin.js';
import { AppError } from '../utils/AppError.js';

// Accepts only a valid Firebase ID token. The user id always comes from the
// verified token, never from the request body.
export async function verifyToken(req, _res, next) {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Please log in to continue.');
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email ?? null };
    next();
  } catch (error) {
    console.warn('Token verification failed:', error.code ?? error.message);
    throw new AppError(401, 'AUTH_INVALID', 'Your session has expired. Please log in again.');
  }
}
