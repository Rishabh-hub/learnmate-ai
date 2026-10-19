import { auth } from './firebase';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

// Calls the LearnMate server. Authenticated calls attach the student's
// Firebase ID token; the server verifies it before doing anything.
export async function apiRequest(path, { method = 'GET', body, authenticated = true } = {}) {
  if (!BASE_URL) {
    throw new ApiError('The server address is missing. Set VITE_API_BASE_URL in client/.env.', 'CONFIG', 0);
  }

  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';

  if (authenticated) {
    const user = auth.currentUser;
    if (!user) throw new ApiError('Please log in again.', 'AUTH_REQUIRED', 401);
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Could not reach the LearnMate server. Check your connection and make sure the server is running.',
      'NETWORK',
      0,
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.error?.message ?? 'The request failed. Please try again.',
      data?.error?.code ?? 'UNKNOWN',
      response.status,
    );
  }

  return data;
}
