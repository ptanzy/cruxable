/** Local adult capabilities are UI safeguards, not server authorization. */
export type Identity = Readonly<{provider: string; subject: string}>;
export type AuthState = Readonly<{status: 'signed-out' | 'unavailable' | 'initializing' | 'error'} | {status: 'authenticated'; identity: Identity}>;
export interface AdultAuth {
  readonly mode: 'synthetic' | 'live';
  state(): AuthState;
  observe(listener: (state: AuthState) => void): () => void;
  signIn(): Promise<void>;
  signOut(): void;
  reauthenticate(): Promise<void>;
  access(): AdultAccess;
  dispose(): void;
}
export type AdultAccess = Readonly<{identity: Identity; current(): boolean; consumeFresh(): boolean}>;
const idleLimit = 15 * 60_000;
const freshLimit = 5 * 60_000;
export const googleDevelopmentProvider = 'firebase-google:cruxable-dev';
export function isGoogleDevelopmentSubject(subject: string): boolean {
  return /^[A-Za-z0-9_-]{1,128}$/.test(subject);
}

/** Owns the local lifetime and single-use freshness of either provider's capabilities. */
export abstract class AdultAuthSession implements AdultAuth {
  abstract readonly mode: AdultAuth['mode'];
  abstract signIn(): Promise<void>;
  abstract reauthenticate(): Promise<void>;
  private value: AuthState = {status: 'signed-out'};
  private generation = 0;
  private lastUsed = 0;
  private freshUntil = 0;
  private listeners = new Set<(state: AuthState) => void>();
  protected disposed = false;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  constructor(private readonly now = () => Date.now()) {}
  protected publish(value: AuthState) {
    this.value = value;
    for (const listener of this.listeners) { try { listener(value); } catch { /* observer cannot prevent lock */ } }
  }
  protected active(): boolean {
    const elapsed = this.now() - this.lastUsed;
    if (this.value.status === 'authenticated' && (elapsed < 0 || elapsed >= idleLimit)) this.signOut();
    return !this.disposed && this.value.status === 'authenticated';
  }
  private touch() {
    this.lastUsed = this.now();
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => { this.signOut(); }, idleLimit);
  }
  state(): AuthState { this.active(); return this.value; }
  observe(listener: (state: AuthState) => void): () => void {
    if (this.disposed) throw new Error('AUTH_UNAVAILABLE');
    this.listeners.add(listener); try {listener(this.state());} catch {this.listeners.delete(listener);throw new Error('AUTH_OBSERVER_FAILED');} return () => this.listeners.delete(listener);
  }
  protected establish(identity: Identity) {
    if (this.disposed) throw new Error('AUTH_UNAVAILABLE');
    this.generation++; this.freshUntil = 0; this.touch();
    this.publish({status: 'authenticated', identity: Object.freeze(identity)});
  }
  signOut() { clearTimeout(this.idleTimer); this.generation++; this.freshUntil = 0; this.publish({status: 'signed-out'}); }
  protected revokeFresh() { this.freshUntil = 0; }
  protected grantFresh() {
    if (!this.active()) throw new Error('AUTH_REQUIRED');
    this.touch(); this.freshUntil = this.now() + freshLimit;
  }
  access(): AdultAccess {
    const value = this.state();
    if (value.status !== 'authenticated') throw new Error('AUTH_REQUIRED');
    const generation = this.generation;
    const current = () => this.generation === generation && this.active();
    return Object.freeze({identity: value.identity, current, consumeFresh: () => {
      const remaining = this.freshUntil - this.now();
      if (!current() || remaining <= 0 || remaining > freshLimit) return false;
      this.freshUntil = 0; this.touch(); return true;
    }});
  }
  dispose() { this.disposed = true; this.signOut(); this.listeners.clear(); }
}

/** Synthetic identities are fixed test fixtures. */
export class SyntheticAdultAuth extends AdultAuthSession {
  readonly mode = 'synthetic' as const;
  constructor(private readonly subject: 'adult-a' | 'adult-b', now?: () => number) { super(now); }
  async signIn() { this.establish({provider: 'synthetic-wu06', subject: this.subject}); }
  async reauthenticate() { this.grantFresh(); }
}
