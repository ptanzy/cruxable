import { deleteApp, initializeApp } from '@firebase/app';
import {
  browserPopupRedirectResolver, getIdTokenResult, GoogleAuthProvider, initializeAuth, inMemoryPersistence,
  onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut,
} from '@firebase/auth';
import type { User } from '@firebase/auth';
import { GoogleAdultAuth } from './GoogleAdultAuth';
import type { GoogleAuthPort } from './GoogleAdultAuth';
import type { readGoogleDevelopmentConfig } from './config';

async function googleSubject(user: User, project: string): Promise<string> {
  const result = await getIdTokenResult(user);
  if (result.signInProvider !== 'google.com' || result.claims.aud !== project ||
      result.claims.iss !== `https://securetoken.google.com/${project}`) {
    throw new Error('AUTH_PROVIDER_FAILED');
  }
  return user.uid;
}

export async function connectGoogleDevelopment(config: ReturnType<typeof readGoogleDevelopmentConfig>) {
  if (window.location.origin !== 'http://localhost:5175') throw new Error('AUTH_CONFIGURATION');
  // This application document owns its own lazily created SDK instance.
  const app = initializeApp(config, `cruxable-local-${crypto.randomUUID()}`);
  // Passing the resolver to each explicit popup avoids proactive iframe setup at initialization.
  try {
    const auth = initializeAuth(app, { persistence: inMemoryPersistence });
    await auth.authStateReady();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    const port: GoogleAuthPort = {
      async signIn() {
        const result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
        return googleSubject(result.user, config.projectId);
      },
      async reauthenticate(expectedSubject) {
        const user = auth.currentUser;
        if (!user || user.uid !== expectedSubject) throw { code: 'auth/user-mismatch' };
        const result = await reauthenticateWithPopup(user, provider, browserPopupRedirectResolver);
        return googleSubject(result.user, config.projectId);
      },
      signOut: () => signOut(auth),
      observe: listener => onAuthStateChanged(auth, user => listener(user?.uid ?? null)),
      dispose: () => deleteApp(app),
    };
    return new GoogleAdultAuth(port);
  } catch (error) {
    await deleteApp(app).catch(() => {});
    throw error;
  }
}
