import { config } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { parseJsonResponse } from './jsonGuard.js';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 180_000;

// Maps Gemini HTTP failures to messages that are safe to show students.
// Full details are logged on the server only.
function toAppError(status, details) {
  console.error(`Gemini API error ${status}:`, details);

  if (status === 429) {
    return new AppError(429, 'AI_RATE_LIMIT', 'The AI service is busy right now. Please try again in a moment.');
  }
  if ([400, 401, 403, 404].includes(status)) {
    return new AppError(500, 'AI_CONFIG', 'The AI service is not set up correctly. Check the server log for details.');
  }
  return new AppError(502, 'AI_UNAVAILABLE', 'The AI service is unavailable right now. Please try again shortly.');
}

// Gemini 3 models work best at their default temperature (1.0), so none is sent unless a caller asks for one.
async function callGemini({ contents, system, temperature, json, maxOutputTokens = 8192 }) {
  const body = {
    contents,
    generationConfig: {
      thinkingConfig: { thinkingLevel: 'low' },
      maxOutputTokens,
    },
  };
  if (temperature !== undefined) body.generationConfig.temperature = temperature;
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  if (json) body.generationConfig.responseMimeType = 'application/json';

  let response;
  try {
    response = await fetch(`${ENDPOINT}/${config.geminiModel}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiApiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error('Gemini request failed:', error.name, error.message);
    const timedOut = error.name === 'TimeoutError';
    throw new AppError(
      timedOut ? 504 : 502,
      timedOut ? 'AI_TIMEOUT' : 'AI_UNREACHABLE',
      timedOut
        ? 'The AI took too long to respond. Please try again.'
        : 'Could not reach the AI service. Please try again shortly.',
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) throw toAppError(response.status, data?.error?.message ?? 'No details returned');

  if (data?.promptFeedback?.blockReason) {
    throw new AppError(422, 'AI_BLOCKED', 'The AI could not process this request. Try rephrasing it.');
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!text) {
    console.error('Gemini returned no text. finishReason:', data?.candidates?.[0]?.finishReason);
    throw new AppError(502, 'AI_EMPTY', 'The AI did not return an answer. Please try again.');
  }

  return text;
}

export async function generateJson({ prompt, system, temperature, maxOutputTokens }) {
  const contents = [{ role: 'user', parts: [{ text: prompt }] }];
  const text = await callGemini({ contents, system, temperature, json: true, maxOutputTokens });
  return parseJsonResponse(text);
}

// messages: [{ role: 'user' | 'assistant', content: string }], starting and ending with 'user'.
export function generateChat({ messages, system, temperature }) {
  const contents = messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }],
  }));
  return callGemini({ contents, system, temperature, json: false });
}
