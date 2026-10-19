import { AppError } from '../utils/AppError.js';

// Gemini in JSON mode normally returns clean JSON, but models sometimes wrap it
// in a markdown fence. Strip that, parse, and fail with a clear error otherwise.
export function parseJsonResponse(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  try {
    return JSON.parse(cleaned);
  } catch {
    console.error('Gemini returned invalid JSON:', cleaned.slice(0, 300));
    throw new AppError(502, 'AI_BAD_FORMAT', 'The AI returned an unreadable answer. Please try again.');
  }
}
