import { getApps, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  initializeAuth,
  inMemoryPersistence
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

export const ADMIN_EMAIL = 'imran007khi@gmail.com';

export const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

function createFirestoreInstance() {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        ignoreUndefinedProperties: true
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

function createAuthInstance() {
  try {
    return initializeAuth(app, {
      persistence: [browserLocalPersistence, browserSessionPersistence, inMemoryPersistence],
      popupRedirectResolver: browserPopupRedirectResolver
    });
  } catch {
    return getAuth(app);
  }
}

export const db = createFirestoreInstance();
export const auth = createAuthInstance();
export const storage = getStorage(app);
storage.maxUploadRetryTime = 8000;
storage.maxOperationRetryTime = 8000;
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

type FirestoreReachabilityState = 'unknown' | 'online' | 'offline';

let reachabilityState: FirestoreReachabilityState = 'unknown';
let activeProbePromise: Promise<boolean> | null = null;
const reachabilityListeners = new Set<(reachable: boolean) => void>();

function notifyReachabilityListeners(reachable: boolean) {
  reachabilityListeners.forEach((listener) => {
    try {
      listener(reachable);
    } catch {
      // ignore subscriber callback error
    }
  });
}

function setReachability(nextState: Exclude<FirestoreReachabilityState, 'unknown'>) {
  const prevReachable = reachabilityState === 'online';
  const nextReachable = nextState === 'online';
  const changed = reachabilityState === 'unknown' || prevReachable !== nextReachable;
  reachabilityState = nextState;
  if (changed) {
    notifyReachabilityListeners(nextReachable);
  }
}

export function isFirestoreReachable(): boolean {
  return reachabilityState === 'online';
}

export function subscribeFirestoreReachability(listener: (reachable: boolean) => void): () => void {
  reachabilityListeners.add(listener);
  if (reachabilityState !== 'unknown') {
    listener(reachabilityState === 'online');
  } else {
    listener(false);
    void testFirestoreConnection();
  }
  return () => {
    reachabilityListeners.delete(listener);
  };
}

export async function testFirestoreConnection(forceRecheck = false): Promise<boolean> {
  if (!forceRecheck && reachabilityState !== 'unknown') {
    return reachabilityState === 'online';
  }
  if (activeProbePromise) {
    return activeProbePromise;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setReachability('offline');
    return false;
  }

  const PROBE_TIMEOUT_MS = 4500;

  activeProbePromise = (async () => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    try {
      await Promise.race([
        getDocFromServer(doc(db, 'site_config', 'monetization')),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error('firestore_probe_timeout'));
          }, PROBE_TIMEOUT_MS);
        })
      ]);
      setReachability('online');
      return true;
    } catch (error) {
      const code = String((error as any)?.code || '').toLowerCase();
      const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
      // Permission or not-found errors still prove the Firestore backend responded promptly
      if (code === 'permission-denied' || code === 'not-found') {
        setReachability('online');
        return true;
      }
      console.warn(
        'Firebase Firestore backend unreachable right now; continuing with local/server backup:',
        error instanceof Error ? error.message : error
      );
      if (msg.includes('offline') || msg.includes('timeout') || code === 'unavailable' || code === 'deadline-exceeded') {
        setReachability('offline');
        return false;
      }
      setReachability('offline');
      return false;
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
      activeProbePromise = null;
    }
  })();

  return activeProbePromise;
}

export function recheckFirestoreConnection(): Promise<boolean> {
  return testFirestoreConnection(true);
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void recheckFirestoreConnection();
  });
  window.addEventListener('offline', () => {
    setReachability('offline');
  });
}

void testFirestoreConnection();
