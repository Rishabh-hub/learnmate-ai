import { AppError } from './AppError.js';

const invalid = (field) => new AppError(400, 'BAD_INPUT', `The value for "${field}" is missing or invalid.`);

export function str(value, field, { min = 1, max = 200, optional = false } = {}) {
  if (value == null || value === '') {
    if (optional) return '';
    throw invalid(field);
  }
  if (typeof value !== 'string') throw invalid(field);
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) throw invalid(field);
  return trimmed;
}

export function int(value, field, { min, max, fallback }) {
  if (value == null && fallback !== undefined) return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) throw invalid(field);
  return number;
}

export function number(value, field, { min, max }) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) throw invalid(field);
  return parsed;
}

export function oneOf(value, field, allowed, fallback) {
  if (value == null && fallback !== undefined) return fallback;
  if (!allowed.includes(value)) throw invalid(field);
  return value;
}

// Firestore auto-generated ids are 20 letters and digits.
export function docId(value, field = 'docId') {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{10,40}$/.test(value)) throw invalid(field);
  return value;
}

export function isoDate(value, field) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw invalid(field);
  if (Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())) throw invalid(field);
  return value;
}

export function stringList(value, field, { maxItems = 40, maxLength = 120, optional = false } = {}) {
  if (value == null && optional) return [];
  if (!Array.isArray(value) || value.length > maxItems) throw invalid(field);
  return value.map((item) => str(item, field, { max: maxLength }));
}

export function daysBetween(fromIso, toIso) {
  return Math.round((new Date(`${toIso}T00:00:00Z`) - new Date(`${fromIso}T00:00:00Z`)) / 86_400_000);
}
