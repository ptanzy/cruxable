import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@cruxable/ui/tokens.css';
import './skin.css';
import { App } from './App';
import type { AccountAuthentication } from './learner/account-authentication';
import { readGoogleDevelopmentConfig } from './adult-auth/config';

function accountAuthentication(): AccountAuthentication {
    if (import.meta.env.MODE === 'synthetic' && location.origin === 'http://127.0.0.1:5175') {
        return {
            kind: 'synthetic',
            async connect(account) {
                const { SyntheticAdultAuth } = await import('../../../packages/identity/src/index');
                return new SyntheticAdultAuth(account);
            },
        };
    }
    if (import.meta.env.MODE !== 'synthetic' && location.origin === 'http://localhost:5175') {
        return {
            kind: 'google',
            async connect() {
                const config = readGoogleDevelopmentConfig({
                    VITE_CRUXABLE_FIREBASE_API_KEY: import.meta.env.VITE_CRUXABLE_FIREBASE_API_KEY,
                    VITE_CRUXABLE_FIREBASE_APP_ID: import.meta.env.VITE_CRUXABLE_FIREBASE_APP_ID,
                    VITE_CRUXABLE_FIREBASE_PROJECT_ID: import.meta.env.VITE_CRUXABLE_FIREBASE_PROJECT_ID,
                    VITE_CRUXABLE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_CRUXABLE_FIREBASE_AUTH_DOMAIN,
                });
                const { connectGoogleDevelopment } = await import('./adult-auth/firebase');
                return connectGoogleDevelopment(config);
            },
        };
    }
    return { kind: 'unavailable' };
}

const root = document.getElementById('root');
if (!root)
    throw new Error('Missing application root');
createRoot(root).render(<StrictMode><App authentication={accountAuthentication()} /></StrictMode>);
