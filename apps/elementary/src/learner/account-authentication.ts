import type { AdultAuth } from '../../../../packages/identity/src/index';

export type AccountAuthentication =
  | { kind: 'unavailable' }
  | { kind: 'synthetic'; connect(account: 'adult-a' | 'adult-b'): Promise<AdultAuth> }
  | { kind: 'google'; connect(): Promise<AdultAuth> };

export type ManagementSessionStatus = 'signed-out' | 'authenticated' | 'locked';

/** One provider per application document. Dialogs only subscribe to it. */
export function createAccountSession(authentication: AccountAuthentication) {
  let provider: AdultAuth | undefined;
  let pending: Promise<AdultAuth> | undefined;
  let selected: 'adult-a' | 'adult-b' | undefined;
  let generation = 0;
  let status: ManagementSessionStatus = 'signed-out';
  let stopObserving: (() => void) | undefined;
  const listeners = new Set<() => void>();

  function publish(next: ManagementSessionStatus) {
    if (status === next) return;
    status = next;
    for (const listener of listeners) listener();
  }

  function disposeProvider() {
    stopObserving?.();
    stopObserving = undefined;
    provider?.dispose();
    provider = undefined;
  }

  return {
    kind: authentication.kind,
    current: () => provider,
    status: () => status,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    signOut() {
      publish('signed-out');
      provider?.signOut();
    },
    connect(account: 'adult-a' | 'adult-b' = 'adult-a'): Promise<AdultAuth> {
      if (authentication.kind === 'unavailable') return Promise.reject(new Error('AUTH_CONFIGURATION'));
      if (provider && (authentication.kind === 'google' || selected === account ||
          provider.state().status === 'authenticated')) return Promise.resolve(provider);
      if (pending) return pending;
      disposeProvider();
      const requestGeneration = generation;
      const connection = authentication.kind === 'google' ? authentication.connect() : authentication.connect(account);
      const operation = connection.then(adapter => {
        if (generation !== requestGeneration) {
          adapter.dispose();
          throw new Error('AUTH_UNAVAILABLE');
        }
        provider = adapter;
        selected = account;
        stopObserving = adapter.observe(state => {
          if (state.status === 'authenticated') publish('authenticated');
          else if (status === 'authenticated') publish('locked');
        });
        return adapter;
      }).finally(() => {
        if (pending === operation) pending = undefined;
      });
      pending = operation;
      return operation;
    },
    dispose() {
      generation++;
      pending = undefined;
      disposeProvider();
      publish('signed-out');
    },
  };
}

export type AccountSession = ReturnType<typeof createAccountSession>;
