import { AdultAuthSession, googleDevelopmentProvider, isGoogleDevelopmentSubject } from '../../../../packages/identity/src/index';

/** Only the opaque project-scoped UID can leave the provider adapter. */
export interface GoogleAuthPort {
  signIn(): Promise<string>;
  reauthenticate(expectedSubject: string): Promise<string>;
  signOut(): Promise<void>;
  observe(listener: (subject: string | null) => void): () => void;
  dispose?(): Promise<void>;
}

function publicError(error: unknown): Error {
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return new Error('AUTH_CANCELLED');
    case 'auth/popup-blocked':
      return new Error('AUTH_POPUP_BLOCKED');
    case 'auth/network-request-failed':
      return new Error('AUTH_NETWORK');
    case 'auth/user-mismatch':
      return new Error('AUTH_ACCOUNT_CHANGED');
    case 'auth/unauthorized-domain':
    case 'auth/operation-not-allowed':
    case 'auth/invalid-api-key':
      return new Error('AUTH_CONFIGURATION');
    default:
      return new Error('AUTH_PROVIDER_FAILED');
  }
}

export class GoogleAdultAuth extends AdultAuthSession {
  readonly mode = 'live' as const;
  private revision = 0;
  private busy = false;
  private clearing: Promise<void> | undefined;
  private readonly stopObserving: () => void;

  constructor(private readonly port: GoogleAuthPort, now?: () => number) {
    super(now);
    this.stopObserving = port.observe(subject => {
      const state = this.state();
      if (state.status === 'authenticated' && state.identity.subject !== subject) this.signOut();
    });
  }

  private begin(): number {
    if (this.disposed) throw new Error('AUTH_UNAVAILABLE');
    if (this.busy || this.clearing) throw new Error('AUTH_BUSY');
    this.busy = true;
    return ++this.revision;
  }

  private clearProvider(): Promise<void> {
    if (!this.clearing) {
      this.clearing = this.port.signOut().catch(() => {
        if (!this.disposed) this.publish({ status: 'error' });
      }).finally(() => { this.clearing = undefined; });
    }
    return this.clearing;
  }

  async signIn() {
    if (this.state().status === 'authenticated') throw new Error('AUTH_BUSY');
    const revision = this.begin();
    this.publish({ status: 'initializing' });
    try {
      let subject: string;
      try { subject = await this.port.signIn(); }
      catch (error) { throw publicError(error); }
      if (this.revision !== revision || !isGoogleDevelopmentSubject(subject)) {
        // A cancelled session may still receive a late popup completion.
        await this.clearing;
        await this.clearProvider();
        throw new Error('AUTH_REQUIRED');
      }
      this.establish({ provider: googleDevelopmentProvider, subject });
    } catch (error) {
      if (this.revision === revision && this.state().status === 'initializing') {
        await this.clearProvider();
        if (this.state().status !== 'error') this.publish({ status: 'signed-out' });
      }
      throw error;
    } finally {
      this.busy = false;
    }
  }

  async reauthenticate() {
    const access = this.access();
    this.revokeFresh();
    const revision = this.begin();
    try {
      let subject: string;
      try { subject = await this.port.reauthenticate(access.identity.subject); }
      catch (error) {
        const failure = publicError(error);
        if (failure.message === 'AUTH_ACCOUNT_CHANGED') this.signOut();
        throw failure;
      }
      if (this.revision !== revision || !access.current()) throw new Error('AUTH_REQUIRED');
      if (subject !== access.identity.subject) {
        this.signOut();
        throw new Error('AUTH_ACCOUNT_CHANGED');
      }
      this.grantFresh();
    } finally {
      this.busy = false;
    }
  }

  override signOut() {
    this.revision++;
    super.signOut();
    void this.clearProvider();
  }

  override dispose() {
    if (this.disposed) return;
    this.stopObserving();
    super.dispose();
    void this.clearing?.then(() => this.port.dispose?.()).catch(() => {});
  }
}
