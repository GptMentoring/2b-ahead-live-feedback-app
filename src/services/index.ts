/**
 * Central Export for All Services
 *
 * Automatically switches between real Firebase and Demo Mode
 * Import services from here throughout the app:
 * import { dbService, aiService, qrService } from '@/services';
 */

import { isDemoMode } from './firebaseService';
import { dbService as realDbService } from './dbService';
import { demoDbService } from './demoDbService';

// Export the appropriate dbService based on mode
export const dbService = isDemoMode ? demoDbService : realDbService;

// Export other services
export { db, auth, isDemoMode } from './firebaseService';
export { aiService } from './aiService';
export { qrService } from './qrService';
export { pdfService } from './pdfService';
export { utils } from './utils';
export { integrationService, autoSyncOnSessionComplete } from './integrationService';
export { sessionGeneratorService } from './sessionGeneratorService';

// Log which mode we're in
if (isDemoMode) {
  console.log('🎭 Services loaded in DEMO MODE - using mock data from localStorage');
} else {
  console.log('🔥 Services loaded with FIREBASE - using real database');
}
