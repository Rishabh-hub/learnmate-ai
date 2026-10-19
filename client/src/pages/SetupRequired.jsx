import { missingFirebaseVars } from '../lib/firebase';

export default function SetupRequired() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-3xl font-semibold">Firebase is not configured</h1>
      <p className="mt-3 text-muted">
        LearnMate AI needs your Firebase project settings before it can start. Add these variables to{' '}
        <code className="rounded bg-chalk-50 px-1.5 py-0.5 text-sm">client/.env</code>, then restart the dev server.
      </p>
      <ul className="mt-5 space-y-2">
        {missingFirebaseVars.map((name) => (
          <li key={name} className="rounded-lg border border-line bg-white px-3 py-2 font-mono text-sm">
            {name}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted">
        Copy <code>client/.env.example</code> to <code>client/.env</code> and fill in the values from Firebase console,
        Project settings, Your apps.
      </p>
    </div>
  );
}
