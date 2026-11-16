import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

// Store ID token strictly in memory (never in localStorage)
let inMemoryIdToken: string | null = null;

export async function getAuthIdToken(forceRefresh = false): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    inMemoryIdToken = null;
    return null;
  }
  try {
    inMemoryIdToken = await currentUser.getIdToken(forceRefresh);
    return inMemoryIdToken;
  } catch {
    return inMemoryIdToken;
  }
}

export function getCachedIdToken(): string | null {
  return inMemoryIdToken;
}

export async function signInWithGoogle(): Promise<{ user: User; token: string }> {
  const result = await signInWithPopup(auth, googleAuthProvider);
  const token = await result.user.getIdToken();
  inMemoryIdToken = token;
  return { user: result.user, token };
}

export async function signOutUser(): Promise<void> {
  inMemoryIdToken = null;
  await firebaseSignOut(auth);
}

export { onAuthStateChanged };
export type { User };
