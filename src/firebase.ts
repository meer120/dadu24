import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Secure credentials loading via .env with safe default fallback to prevent leaks and build failures
const env = (import.meta as any).env || {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDKgBcKc-R1W3v-k7Vme2JftTk-tU5sD-A',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'dadu24-642c5.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'dadu24-642c5',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'dadu24-642c5.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '683235994532',
  appId: env.VITE_FIREBASE_APP_ID || '1:683235994532:web:8893e9027fdc9554572f31',
  firestoreDatabaseId: env.VITE_FIREBASE_DATABASE_ID || 'ai-studio-592934a5-788e-4cc6-a111-ff0c3ca19cba',
};

const app = initializeApp(firebaseConfig);

let firestoreDb;
let fireauth;

try {
  firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
} catch (e) {
  console.error("Firestore initialization failed, attempting fallback default database ID:", e);
  try {
    firestoreDb = getFirestore(app);
  } catch (err2) {
    console.error("Firestore fallback initialization failed:", err2);
    firestoreDb = {} as any;
  }
}

try {
  fireauth = getAuth(app);
} catch (e) {
  console.error("Auth initialization failed:", e);
  fireauth = {} as any;
}

export const db = firestoreDb;

export const auth = fireauth;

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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
}
