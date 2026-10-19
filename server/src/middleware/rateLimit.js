import rateLimit from 'express-rate-limit';

const tooMany = (message) => ({ error: { code: 'RATE_LIMITED', message } });

// Broad protection against floods, per IP.
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Too many requests. Please wait a minute and try again.'),
});

// AI calls cost money and quota, so limit them per signed-in student.
// Must run after verifyToken so req.user exists.
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.uid,
  message: tooMany('You are generating content too quickly. Please wait a minute and try again.'),
});
