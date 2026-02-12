/**
 * Integration Service
 *
 * Handles data synchronization between 2B AHEAD apps:
 * - Onboarding App (KI-Onboarding)
 * - Live Feedback App
 *
 * Features:
 * - Shared user authentication
 * - Cross-app data sync
 * - Analytics integration
 * - Webhook notifications
 */

import type { Mentor } from '../types';

// Configuration for other 2B AHEAD apps
const APP_CONFIGS = {
  onboarding: {
    name: '2B AHEAD KI-Onboarding',
    firebaseProjectId: import.meta.env.VITE_ONBOARDING_FIREBASE_PROJECT_ID,
    apiUrl: import.meta.env.VITE_ONBOARDING_API_URL || 'http://localhost:3000',
    enabled: !!import.meta.env.VITE_ENABLE_ONBOARDING_INTEGRATION
  }
};

export const integrationService = {
  // ============================================
  // USER SYNC (Onboarding ↔ Live Feedback)
  // ============================================

  /**
   * Check if a mentor exists in the Onboarding App
   * @param email - Mentor's email
   */
  async checkOnboardingUser(email: string): Promise<boolean> {
    if (!APP_CONFIGS.onboarding.enabled) {
      console.log('Onboarding integration disabled');
      return false;
    }

    try {
      const response = await fetch(`${APP_CONFIGS.onboarding.apiUrl}/api/users/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (response.ok) {
        const data = await response.json();
        return data.exists;
      }
      return false;
    } catch (error) {
      console.warn('Could not check onboarding user:', error);
      return false;
    }
  },

  /**
   * Import mentor data from Onboarding App
   * Creates a mentor profile in Live Feedback App based on Onboarding data
   */
  async importMentorFromOnboarding(email: string): Promise<Mentor | null> {
    if (!APP_CONFIGS.onboarding.enabled) {
      return null;
    }

    try {
      const response = await fetch(`${APP_CONFIGS.onboarding.apiUrl}/api/users/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (response.ok) {
        const onboardingUser = await response.json();

        // Convert Onboarding user to Mentor
        const mentor: Mentor = {
          id: onboardingUser.uid,
          email: onboardingUser.email,
          name: `${onboardingUser.firstName} ${onboardingUser.lastName}`,
          createdAt: Date.now(),
          isAdmin: onboardingUser.isAdmin || false
        };

        return mentor;
      }
      return null;
    } catch (error) {
      console.error('Error importing mentor from onboarding:', error);
      return null;
    }
  },

  /**
   * Sync mentor profile to Onboarding App
   * Updates the user's profile in the Onboarding App with Live Feedback activity
   */
  async syncMentorToOnboarding(mentor: Mentor, stats: {
    totalSessions: number;
    totalResponses: number;
    averageRating: number;
  }): Promise<boolean> {
    if (!APP_CONFIGS.onboarding.enabled) {
      return false;
    }

    try {
      const response = await fetch(`${APP_CONFIGS.onboarding.apiUrl}/api/users/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: mentor.email,
          liveFeedbackStats: stats,
          lastSyncAt: Date.now()
        })
      });

      return response.ok;
    } catch (error) {
      console.error('Error syncing to onboarding:', error);
      return false;
    }
  },

  // ============================================
  // ANALYTICS INTEGRATION
  // ============================================

  /**
   * Get combined analytics from both apps
   */
  async getCombinedAnalytics(mentorEmail: string): Promise<{
    onboarding: any;
    liveFeedback: any;
    combined: any;
  } | null> {
    if (!APP_CONFIGS.onboarding.enabled) {
      return null;
    }

    try {
      const response = await fetch(`${APP_CONFIGS.onboarding.apiUrl}/api/analytics/combined`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: mentorEmail })
      });

      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Error getting combined analytics:', error);
      return null;
    }
  },

  /**
   * Track Live Feedback event in Onboarding App
   * Example: "Mentor started a session", "Session completed with 25 participants"
   */
  async trackEventInOnboarding(event: {
    type: 'session_created' | 'session_started' | 'session_completed' | 'milestone_reached';
    mentorEmail: string;
    data: any;
  }): Promise<boolean> {
    if (!APP_CONFIGS.onboarding.enabled) {
      return false;
    }

    try {
      const response = await fetch(`${APP_CONFIGS.onboarding.apiUrl}/api/events/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...event,
          source: 'live-feedback-app',
          timestamp: Date.now()
        })
      });

      return response.ok;
    } catch (error) {
      console.error('Error tracking event in onboarding:', error);
      return false;
    }
  },

  // ============================================
  // WEBHOOKS
  // ============================================

  /**
   * Send webhook notification to Onboarding App
   * Useful for real-time updates (e.g., when a mentor completes their first session)
   */
  async sendWebhook(event: {
    event: string;
    data: any;
  }): Promise<boolean> {
    if (!APP_CONFIGS.onboarding.enabled) {
      return false;
    }

    try {
      const webhookUrl = import.meta.env.VITE_ONBOARDING_WEBHOOK_URL;
      if (!webhookUrl) {
        console.warn('Webhook URL not configured');
        return false;
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Source': 'live-feedback-app'
        },
        body: JSON.stringify({
          ...event,
          timestamp: Date.now(),
          appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0'
        })
      });

      return response.ok;
    } catch (error) {
      console.error('Error sending webhook:', error);
      return false;
    }
  },

  // ============================================
  // SESSION RECOMMENDATIONS
  // ============================================

  /**
   * Get personalized session recommendations based on Onboarding data
   * Example: User completed "KI-Strategie" assessment → suggest relevant Live Sessions
   */
  async getSessionRecommendations(mentorEmail: string): Promise<{
    recommended: string[];
    based_on: string;
  } | null> {
    if (!APP_CONFIGS.onboarding.enabled) {
      return null;
    }

    try {
      const response = await fetch(`${APP_CONFIGS.onboarding.apiUrl}/api/recommendations/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: mentorEmail })
      });

      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return null;
    }
  },

  // ============================================
  // UTILITIES
  // ============================================

  /**
   * Check if integration is enabled
   */
  isIntegrationEnabled(): boolean {
    return APP_CONFIGS.onboarding.enabled;
  },

  /**
   * Get integration status
   */
  getIntegrationStatus(): {
    onboarding: {
      enabled: boolean;
      configured: boolean;
      apiUrl: string;
    };
  } {
    return {
      onboarding: {
        enabled: APP_CONFIGS.onboarding.enabled,
        configured: !!(APP_CONFIGS.onboarding.firebaseProjectId && APP_CONFIGS.onboarding.apiUrl),
        apiUrl: APP_CONFIGS.onboarding.apiUrl
      }
    };
  }
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Auto-sync mentor stats when session is completed
 */
export async function autoSyncOnSessionComplete(
  mentor: Mentor,
  sessionStats: {
    totalSessions: number;
    totalResponses: number;
    averageRating: number;
  }
) {
  if (!integrationService.isIntegrationEnabled()) {
    return;
  }

  try {
    // 1. Sync stats to Onboarding App
    await integrationService.syncMentorToOnboarding(mentor, sessionStats);

    // 2. Track milestone events
    if (sessionStats.totalSessions === 1) {
      await integrationService.trackEventInOnboarding({
        type: 'milestone_reached',
        mentorEmail: mentor.email,
        data: { milestone: 'first_session', sessions: 1 }
      });
    } else if (sessionStats.totalSessions === 10) {
      await integrationService.trackEventInOnboarding({
        type: 'milestone_reached',
        mentorEmail: mentor.email,
        data: { milestone: '10_sessions', sessions: 10 }
      });
    }

    // 3. Send webhook for real-time updates
    await integrationService.sendWebhook({
      event: 'session_completed',
      data: {
        mentorEmail: mentor.email,
        mentorName: mentor.name,
        stats: sessionStats
      }
    });

    console.log('✅ Auto-sync completed for', mentor.email);
  } catch (error) {
    console.error('Auto-sync failed:', error);
  }
}
