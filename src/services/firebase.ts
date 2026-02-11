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
 * Returns true if valid, false if running in demo mode
 */
function validateFirebaseConfig(): boolean {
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
    console.warn(
      '⚠️ Running in DEMO MODE - Firebase not configured\n\n' +
      `Missing environment variables: ${missing.join(', ')}\n\n` +
      'To enable full functionality:\n' +
      '1. Create a .env file from .env.example\n' +
      '2. Add your Firebase configuration values\n' +
      '3. Restart the development server\n\n' +
      'See README.md for detailed setup instructions.'
    );
    return false;
  }
  return true;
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
const isConfigValid = validateFirebaseConfig();

/**
 * Initialized Firebase application instance
 */
let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (isConfigValid) {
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
    console.warn('Running in demo mode without Firebase');
  }
} else {
  console.log('🎭 Demo Mode: App running without Firebase backend');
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
