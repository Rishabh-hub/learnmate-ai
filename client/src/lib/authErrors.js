const MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists. Try logging in instead.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/weak-password': 'Choose a stronger password with at least 8 characters.',
  'auth/user-not-found': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/network-request-failed': 'Could not reach the server. Check your internet connection and try again.',
  'auth/operation-not-allowed':
    'Email and password sign-in is not enabled for this project. Enable it in the Firebase console.',
  'permission-denied': 'Your account was created, but your profile could not be saved. Log in again to retry.',
};

export function getAuthErrorMessage(error) {
  return MESSAGES[error?.code] ?? 'Something went wrong. Please try again.';
}
