export function readGoogleDevelopmentConfig(env: Record<string, unknown>) {
  const apiKey = env.VITE_CRUXABLE_FIREBASE_API_KEY;
  const appId = env.VITE_CRUXABLE_FIREBASE_APP_ID;
  const projectId = env.VITE_CRUXABLE_FIREBASE_PROJECT_ID;
  const authDomain = env.VITE_CRUXABLE_FIREBASE_AUTH_DOMAIN;
  if (typeof apiKey !== 'string' || !/^AIza[A-Za-z0-9_-]{35}$/.test(apiKey) ||
      typeof appId !== 'string' || !/^1:\d+:web:[a-f0-9]+$/i.test(appId) ||
      projectId !== 'cruxable-dev' || authDomain !== 'cruxable-dev.firebaseapp.com') {
    throw new Error('AUTH_CONFIGURATION');
  }
  return { apiKey, appId, projectId, authDomain };
}
