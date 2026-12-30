import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  setPersistence,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

interface HwfDesktopBridge {
  isDesktopApp?: boolean;
  platform?: string;
  startDesktopAuth?: () => Promise<{
    idToken?: string | null;
    accessToken?: string | null;
    error?: string;
    code?: string;
    cancelled?: boolean;
  }>;
  cancelDesktopAuth?: () => Promise<void>;
}

function getDesktopBridge(): HwfDesktopBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { hwfDesktop?: HwfDesktopBridge }).hwfDesktop;
  return bridge?.isDesktopApp ? bridge : null;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Ensure local persistence across reloads / redirects
void setPersistence(auth, browserLocalPersistence).catch(() => {});

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function isDesktopApp(): boolean {
  return getDesktopBridge() !== null;
}

export async function cancelDesktopSignIn(): Promise<void> {
  const bridge = getDesktopBridge();
  if (bridge && typeof bridge.cancelDesktopAuth === 'function') {
    await bridge.cancelDesktopAuth().catch(() => {});
  }
}

export async function completeRedirectSignIn(): Promise<{
  user: User | null;
  error?: string;
  code?: string;
}> {
  try {
    const res = await getRedirectResult(auth);
    return { user: res?.user ?? null };
  } catch (err) {
    return {
      user: null,
      code: (err as { code?: string })?.code || 'auth/redirect-failed',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function createAuthError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

export async function signInWithGoogle(): Promise<User | null> {
  await setPersistence(auth, browserLocalPersistence).catch(() => {});

  // Primary path on Windows .exe: open real system browser (Chrome/Edge) and exchange Google credential via localhost one-time nonce
  const bridge = getDesktopBridge();
  if (bridge && typeof bridge.startDesktopAuth === 'function') {
    const result = await bridge.startDesktopAuth();
    if (result?.cancelled) {
      throw createAuthError('auth/cancelled-by-user', 'Sign-in cancelled.');
    }
    if (!result || result.error || (!result.idToken && !result.accessToken)) {
      throw createAuthError(
        result?.code || 'auth/desktop-signin-failed',
        result?.error || 'Không nhận được mã xác thực Google từ trình duyệt.'
      );
    }
    const credential = GoogleAuthProvider.credential(
      result.idToken ?? null,
      result.accessToken ?? null
    );
    const userCred = await signInWithCredential(auth, credential);
    return userCred.user;
  }

  // Web path (or fallback if preload bridge unavailable)
  try {
    const res = await signInWithPopup(auth, googleProvider);
    return res.user;
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (
      isDesktopApp() &&
      (code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/web-storage-unsupported')
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw err;
  }
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

export function isQuotaError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return msg.includes('Quota exceeded') || msg.includes('resource-exhausted');
}
