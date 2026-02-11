/**
 * Firebase Configuration & Initialization
 *
 * This module initializes Firebase with environment variables and provides
 * Firestore database access throughout the application.
 *
 * Environment variables are loaded via Vite's import.meta.env
 */

import { initializeApp } from "firebase/app";
import type { FirebaseApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import type { Firestore } from "firebase/firestore";

/**
 * Validates that all required Firebase environment variables are present
 * @throws Error if any required environment variable is missing
 */
function validateFirebaseConfig(): void {
  const requiredVars = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID'
  ];

  const missing = requiredVars.filter(varName => !import.meta.env[varName]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required Firebase environment variables: ${missing.join(', ')}\n\n` +
      'Please ensure you have:\n' +
      '1. Created a .env file from .env.example\n' +
      '2. Added your Firebase configuration values\n' +
      '3. Restarted the development server\n\n' +
      'See README.md for detailed setup instructions.'
    );
  }
}

/**
 * Firebase configuration object constructed from environment variables
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Validate configuration before initializing Firebase
validateFirebaseConfig();

/**
 * Initialized Firebase application instance
 */
let app: FirebaseApp;
let db: Firestore;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);

  // Log successful initialization in development mode
  if (import.meta.env.VITE_DEBUG_MODE === 'true') {
    console.log('✅ Firebase initialized successfully');
    console.log('📊 Project ID:', firebaseConfig.projectId);
  }
} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
  throw new Error(
    'Failed to initialize Firebase. Please check your configuration.\n' +
    'Error: ' + (error instanceof Error ? error.message : String(error))
  );
}

/**
 * Firestore database instance
 * Use this for all database operations throughout the app
 *
 * @example
 * import { db } from '@/services/firebase';
 * import { collection, getDocs } from 'firebase/firestore';
 *
 * const sessionsSnapshot = await getDocs(collection(db, 'sessions'));
 */
export { db, app };

/**
 * Firebase collection names used in the application
 * Centralized to avoid typos and make refactoring easier
 */
export const COLLECTIONS = {
  SESSIONS: 'sessions',
  FEEDBACK: 'feedback',
  PARTICIPANTS: 'participants',
  MENTORS: 'mentors',
  ANALYTICS: 'analytics'
} as const;

/**
 * Helper function to check if Firebase is properly initialized
 * Useful for troubleshooting and health checks
 */
export function isFirebaseInitialized(): boolean {
  try {
    return app !== null && db !== null;
  } catch {
    return false;
  }
}

/**
 * Get Firebase configuration info (non-sensitive)
 * Useful for debugging and support
 */
export function getFirebaseInfo() {
  return {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    initialized: isFirebaseInitialized(),
    environment: import.meta.env.VITE_APP_ENV || 'development'
  };
}
