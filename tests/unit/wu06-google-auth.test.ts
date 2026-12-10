import { describe, expect, it, vi } from 'vitest';
import { GoogleAdultAuth } from '../../apps/elementary/src/adult-auth/GoogleAdultAuth';
import { readGoogleDevelopmentConfig } from '../../apps/elementary/src/adult-auth/config';
import { googleDevelopmentProvider } from '../../packages/identity/src/index';

function fixture() {
  let changed: (subject: string | null) => void = () => {};
  const stop = vi.fn();
  const port = {
    signIn: vi.fn(async () => 'google-adult-a'),
    reauthenticate: vi.fn(async (subject: string) => subject),
    signOut: vi.fn(async () => {}),
    observe: vi.fn((observe: typeof changed) => { changed = observe; return stop; }),
  };
  return { port, stop, changed: (subject: string | null) => changed(subject) };
}

describe('WU06 isolated Google development authentication', () => {
  it('requires valid, project-bound configuration before loading Firebase', () => {
    const env = {
      VITE_CRUXABLE_FIREBASE_API_KEY: 'AIza' + 'x'.repeat(35),
      VITE_CRUXABLE_FIREBASE_APP_ID: '1:123:web:abcd',
      VITE_CRUXABLE_FIREBASE_PROJECT_ID: 'cruxable-dev',
      VITE_CRUXABLE_FIREBASE_AUTH_DOMAIN: 'cruxable-dev.firebaseapp.com',
    };
    expect(readGoogleDevelopmentConfig(env).projectId).toBe('cruxable-dev');
    for (const invalid of [{}, { ...env, VITE_CRUXABLE_FIREBASE_API_KEY: '<placeholder>' },
      { ...env, VITE_CRUXABLE_FIREBASE_PROJECT_ID: 'unrelated' },
      { ...env, VITE_CRUXABLE_FIREBASE_AUTH_DOMAIN: 'wrong.firebaseapp.com' }]) {
      expect(() => readGoogleDevelopmentConfig(invalid)).toThrow('AUTH_CONFIGURATION');
    }
  });

  it('issues only a scoped UID and revokes stale access across account switches and idle', async () => {
    let time = 0;
    const { port, stop, changed } = fixture();
    const auth = new GoogleAdultAuth(port, () => time);
    try {
      expect(auth.state()).toEqual({ status: 'signed-out' });
      await auth.signIn();
      const previous = auth.access();
      expect(previous.identity).toEqual({ provider: googleDevelopmentProvider, subject: 'google-adult-a' });
      expect(Object.keys(previous)).toEqual(['identity', 'current', 'consumeFresh']);
      changed('unsolicited-other-account');
      expect(previous.current()).toBe(false);
      expect(auth.state()).toEqual({ status: 'signed-out' });
      expect(port.signOut).toHaveBeenCalledOnce();
      port.signIn.mockResolvedValueOnce('google-adult-b');
      await vi.waitFor(async () => { await auth.signIn(); });
      expect(auth.access().identity.subject).toBe('google-adult-b');
      time += 15 * 60_000;
      expect(auth.state()).toEqual({ status: 'signed-out' });
    } finally { auth.dispose(); }
    expect(stop).toHaveBeenCalledOnce();
  });

  it('requires fresh same-account provider reauthentication on every sensitive action', async () => {
    const { port } = fixture();
    const auth = new GoogleAdultAuth(port);
    try {
      await auth.signIn();
      const access = auth.access();
      expect(access.consumeFresh()).toBe(false);
      await auth.reauthenticate();
      expect(port.reauthenticate).toHaveBeenCalledWith('google-adult-a');
      expect(access.consumeFresh()).toBe(true);
      expect(access.consumeFresh()).toBe(false);
      await auth.reauthenticate();
      port.reauthenticate.mockRejectedValueOnce({ code: 'auth/network-request-failed', token: 'fixture-only' });
      await expect(auth.reauthenticate()).rejects.toThrow(/^AUTH_NETWORK$/);
      expect(access.consumeFresh()).toBe(false);
      port.reauthenticate.mockResolvedValueOnce('different-account');
      await expect(auth.reauthenticate()).rejects.toThrow('AUTH_ACCOUNT_CHANGED');
      expect(access.current()).toBe(false);
    } finally { auth.dispose(); }
  });

  it('handles popup cancellation, suppresses secrets, and fences a late sign-in after lock', async () => {
    const { port } = fixture();
    const auth = new GoogleAdultAuth(port);
    try {
      port.signIn.mockRejectedValueOnce({ code: 'auth/popup-closed-by-user', credential: 'fixture-only' });
      await expect(auth.signIn()).rejects.toThrow(/^AUTH_CANCELLED$/);
      expect(auth.state()).toEqual({ status: 'signed-out' });
      let finish!: (subject: string) => void;
      port.signIn.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      const awaitingPopup = auth.signIn();
      auth.signOut();
      finish('late-uid');
      await expect(awaitingPopup).rejects.toThrow('AUTH_REQUIRED');
      expect(auth.state()).toEqual({ status: 'signed-out' });
    } finally { auth.dispose(); }
  });
});
