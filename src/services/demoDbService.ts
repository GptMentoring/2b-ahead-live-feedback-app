/**
 * Demo Database Service
 * Provides mock database operations when Firebase is not configured
 */

import type { Mentor, MentorSession, Response, SessionAnalytics } from '../types';
import { getDemoData, saveDemoData, demoMentor, demoSessions, demoResponses, demoAnalytics } from './mockData';

// Simulate async delays for realism
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

export const demoDbService = {
  // ============================================
  // MENTOR OPERATIONS
  // ============================================

  async getMentor(email: string): Promise<Mentor | null> {
    await delay();
    return email.includes('demo') || email.includes('test') ? demoMentor : null;
  },

  async saveMentor(mentor: Mentor): Promise<void> {
    await delay();
    saveDemoData('MENTOR', mentor);
  },

  async getAllMentors(): Promise<Mentor[]> {
    await delay();
    return [demoMentor];
  },

  // ============================================
  // SESSION OPERATIONS
  // ============================================

  async getSession(sessionId: string): Promise<MentorSession | null> {
    await delay();
    const { sessions } = getDemoData();
    return sessions.find((s: MentorSession) => s.id === sessionId) || null;
  },

  async saveSession(session: MentorSession): Promise<void> {
    await delay();
    const { sessions } = getDemoData();
    const index = sessions.findIndex((s: MentorSession) => s.id === session.id);

    if (index >= 0) {
      sessions[index] = session;
    } else {
      sessions.push(session);
    }

    saveDemoData('SESSIONS', sessions);
  },

  async updateSessionStatus(sessionId: string, status: 'draft' | 'active' | 'ended'): Promise<void> {
    await delay();
    const { sessions } = getDemoData();
    const session = sessions.find((s: MentorSession) => s.id === sessionId);

    if (session) {
      session.status = status;
      if (status === 'active' && !session.startedAt) {
        session.startedAt = Date.now();
      }
      if (status === 'ended' && !session.endedAt) {
        session.endedAt = Date.now();
      }
      saveDemoData('SESSIONS', sessions);
    }
  },

  async getMentorSessions(mentorId: string): Promise<MentorSession[]> {
    await delay();
    const { sessions } = getDemoData();
    return sessions.filter((s: MentorSession) => s.mentorId === mentorId);
  },

  async deleteSession(sessionId: string): Promise<void> {
    await delay();
    const { sessions } = getDemoData();
    const filtered = sessions.filter((s: MentorSession) => s.id !== sessionId);
    saveDemoData('SESSIONS', filtered);
  },

  async getSessionByAccessCode(accessCode: string): Promise<MentorSession | null> {
    await delay();
    const { sessions } = getDemoData();
    return sessions.find((s: MentorSession) => s.accessCode === accessCode) || null;
  },

  // ============================================
  // RESPONSE OPERATIONS
  // ============================================

  async saveResponse(response: Response): Promise<void> {
    await delay();
    const { responses } = getDemoData();
    responses.push(response);
    saveDemoData('RESPONSES', responses);
  },

  async getSessionResponses(sessionId: string): Promise<Response[]> {
    await delay();
    const { responses } = getDemoData();
    return responses.filter((r: Response) => r.sessionId === sessionId);
  },

  async deleteResponse(responseId: string): Promise<void> {
    await delay();
    const { responses } = getDemoData();
    const filtered = responses.filter((r: Response) => r.id !== responseId);
    saveDemoData('RESPONSES', filtered);
  },

  async getResponseById(responseId: string): Promise<Response | null> {
    await delay();
    const { responses } = getDemoData();
    return responses.find((r: Response) => r.id === responseId) || null;
  },

  // ============================================
  // ANALYTICS OPERATIONS
  // ============================================

  async getAnalytics(sessionId: string): Promise<SessionAnalytics | null> {
    await delay();
    const { analytics } = getDemoData();
    return analytics.find((a: SessionAnalytics) => a.sessionId === sessionId) || null;
  },

  async saveAnalytics(analytics: SessionAnalytics): Promise<void> {
    await delay();
    const { analytics: allAnalytics } = getDemoData();
    const index = allAnalytics.findIndex((a: SessionAnalytics) => a.sessionId === analytics.sessionId);

    if (index >= 0) {
      allAnalytics[index] = analytics;
    } else {
      allAnalytics.push(analytics);
    }

    saveDemoData('ANALYTICS', allAnalytics);
  },

  async updateAnalytics(sessionId: string, updates: Partial<SessionAnalytics>): Promise<void> {
    await delay();
    const { analytics } = getDemoData();
    const existing = analytics.find((a: SessionAnalytics) => a.sessionId === sessionId);

    if (existing) {
      Object.assign(existing, updates);
      saveDemoData('ANALYTICS', analytics);
    }
  },

  // ============================================
  // REALTIME LISTENERS (Simulated)
  // ============================================

  subscribeToSession(sessionId: string, callback: (session: MentorSession | null) => void): () => void {
    // Simulate initial callback
    this.getSession(sessionId).then(callback);

    // Return unsubscribe function
    return () => {
      console.log('Demo: Unsubscribed from session', sessionId);
    };
  },

  subscribeToSessionResponses(sessionId: string, callback: (responses: Response[]) => void): () => void {
    // Simulate initial callback
    this.getSessionResponses(sessionId).then(callback);

    // Return unsubscribe function
    return () => {
      console.log('Demo: Unsubscribed from responses', sessionId);
    };
  },

  subscribeToAnalytics(sessionId: string, callback: (analytics: SessionAnalytics | null) => void): () => void {
    // Simulate initial callback
    this.getAnalytics(sessionId).then(callback);

    // Return unsubscribe function
    return () => {
      console.log('Demo: Unsubscribed from analytics', sessionId);
    };
  },

  subscribeToMentorSessions(mentorId: string, callback: (sessions: MentorSession[]) => void): () => void {
    // Simulate initial callback
    this.getMentorSessions(mentorId).then(callback);

    // Return unsubscribe function
    return () => {
      console.log('Demo: Unsubscribed from mentor sessions', mentorId);
    };
  },

  // ============================================
  // QUERY HELPERS
  // ============================================

  async getActiveSessions(): Promise<MentorSession[]> {
    await delay();
    const { sessions } = getDemoData();
    return sessions.filter((s: MentorSession) => s.status === 'active');
  },

  async getRecentResponses(limit: number = 10): Promise<Response[]> {
    await delay();
    const { responses } = getDemoData();
    return responses
      .sort((a: Response, b: Response) => b.submittedAt - a.submittedAt)
      .slice(0, limit);
  },

  async getSessionResponseCount(sessionId: string): Promise<number> {
    await delay();
    const responses = await this.getSessionResponses(sessionId);
    return responses.length;
  },

  // ============================================
  // UTILITIES
  // ============================================

  generateAccessCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  },

  async checkAccessCodeUnique(code: string): Promise<boolean> {
    await delay(100);
    const { sessions } = getDemoData();
    return !sessions.some((s: MentorSession) => s.accessCode === code);
  },

  // ============================================
  // BATCH OPERATIONS
  // ============================================

  async batchDeleteResponses(responseIds: string[]): Promise<void> {
    await delay();
    const { responses } = getDemoData();
    const filtered = responses.filter((r: Response) => !responseIds.includes(r.id));
    saveDemoData('RESPONSES', filtered);
  },

  async duplicateSession(sessionId: string): Promise<MentorSession> {
    await delay();
    const session = await this.getSession(sessionId);
    if (!session) throw new Error('Session not found');

    const newSession: MentorSession = {
      ...session,
      id: 'session-' + Date.now(),
      title: session.title + ' (Kopie)',
      createdAt: Date.now(),
      status: 'draft',
      accessCode: this.generateAccessCode(),
      startedAt: undefined,
      endedAt: undefined
    };

    await this.saveSession(newSession);
    return newSession;
  }
};
