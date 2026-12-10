import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@cruxable/ui/tokens.css';
import '../../apps/elementary/src/skin.css';
import { App } from '../../apps/elementary/src/App';
import { GoogleAdultAuth } from '../../apps/elementary/src/adult-auth/GoogleAdultAuth';
import type { AccountAuthentication } from '../../apps/elementary/src/learner/account-authentication';

const calls = { connections: 0, signIns: 0, reauthentications: 0, signOuts: 0, disposals: 0 };
let notifyProvider: ((subject: string | null) => void) | undefined;
const probe = {
    calls,
    revokeProviderSession() { notifyProvider?.(null); },
};
declare global {
    interface Window { googleAuthProbe: typeof probe }
}
window.googleAuthProbe = probe;

const authentication: AccountAuthentication = {
    kind: 'google',
    async connect() {
        calls.connections++;
        return new GoogleAdultAuth({
            async signIn() { calls.signIns++; return 'browser-fixture-adult'; },
            async reauthenticate(subject) { calls.reauthentications++; return subject; },
            async signOut() { calls.signOuts++; },
            async dispose() { calls.disposals++; },
            observe(listener) {
                notifyProvider = listener;
                return () => { notifyProvider = undefined; };
            },
        });
    },
};

const root = document.querySelector('#root');
if (!root) throw new Error('Missing fixture root');
createRoot(root).render(<StrictMode><App authentication={authentication} /></StrictMode>);
