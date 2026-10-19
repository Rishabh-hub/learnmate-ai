import 'dotenv/config';

const REQUIRED = [
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'CLIENT_ORIGIN',
];

const missing = REQUIRED.filter((name) => !process.env[name]?.trim());

if (missing.length > 0) {
  console.error('\nLearnMate server cannot start. Missing environment variables:');
  missing.forEach((name) => console.error(`  - ${name}`));
  console.error('\nCopy server/.env.example to server/.env and fill in the values.\n');
  process.exit(1);
}

export const config = Object.freeze({
  port: Number(process.env.PORT) || 5000,
  clientOrigins: process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()),
  geminiApiKey: process.env.GEMINI_API_KEY.trim(),
  geminiModel: process.env.GEMINI_MODEL.trim(),
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID.trim(),
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL.trim(),
  // .env files store newlines in the key as the two characters "\n".
  firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
});
