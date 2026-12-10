import { GoogleAdultAuth } from '../../apps/elementary/src/adult-auth/GoogleAdultAuth';
import { SyntheticAdultAuth } from '../../packages/identity/src/index';
import { LearnerRepository } from '../../packages/learner-data/src/repository';

async function rejects(operation: Promise<unknown>, expected: string) {
  try { await operation; }
  catch (error) {
    if (error instanceof Error && error.message === expected) return;
    throw error;
  }
  throw new Error(`Expected ${expected}`);
}

export async function exerciseGoogleDevelopment() {
  let offline = false;
  const google = new GoogleAdultAuth({
    async signIn() { return 'adult-a'; },
    async reauthenticate(subject) {
      if (offline) throw { code: 'auth/network-request-failed' };
      return subject;
    },
    async signOut() {},
    observe: () => () => {},
  });
  const synthetic = new SyntheticAdultAuth('adult-a');
  const learner = await LearnerRepository.open();
  try {
    await google.signIn();
    await synthetic.signIn();
    const syntheticActor = synthetic.access();
    const syntheticAccount = await learner.register(syntheticActor);
    const legacy = await learner.createProfile(syntheticActor, {alias:'Legacy Fixture',level:'grade-1',icon:'star'}, 'manager');
    const actor = google.access();
    const googleAccount = await learner.register(actor);
    if (googleAccount === syntheticAccount) throw new Error('Provider namespaces collided');
    if ((await learner.listManaged(actor)).length) throw new Error('Google inherited a synthetic profile');
    await google.reauthenticate();
    const profile = await learner.setupLearner(actor, { alias: 'Google Fixture', level: 'grade-1', icon: 'star' }, 'manager', '1234', false);
    const syntheticProfiles = await learner.listManaged(syntheticActor);
    if (syntheticProfiles.length !== 1 || syntheticProfiles[0]?.id !== legacy.id) throw new Error('Existing ownership changed');
    const available = await learner.listProvisioned();
    if (available.length !== 1 || available[0]?.id !== profile.id) throw new Error('Unified learner grant missing');

    offline = true;
    await rejects(google.reauthenticate(), 'AUTH_NETWORK');
    await rejects(learner.resetPin(actor, profile.id, '4321'), 'REAUTH_REQUIRED');
    google.signOut();
    await rejects(learner.listManaged(actor), 'AUTH_REQUIRED');
    const local = await learner.unlock(profile.id, '1234');
    if (local.learnerId !== profile.id) throw new Error('Local PIN access changed');
    learner.lockLearner(local);
    return 'provider namespaces isolated in the shared repository';
  } finally {
    google.dispose();
    synthetic.dispose();
    learner.close();
  }
}
