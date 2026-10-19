import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', `No route for ${req.method} ${req.path}`));
}

// Last middleware. Full details go to the server log only; the student gets
// a safe message and a short code.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, _req, res, _next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { code: error.code, message: error.message } });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'The request body is not valid JSON.' } });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'TOO_LARGE', message: 'The request is too large.' } });
  }

  console.error('Unhandled error:', error);
  return res
    .status(500)
    .json({ error: { code: 'INTERNAL', message: 'Something went wrong on our side. Please try again.' } });
}
