
import {
  doc,
  getDoc,
  setDoc,
  getDocs,
  collection,
  query,
  where,
  deleteDoc,
  onSnapshot,
  writeBatch,
  orderBy,
  limit,
  updateDoc,
  increment
} from "firebase/firestore";
import type { Unsubscribe, Firestore } from "firebase/firestore";
import { db } from "./firebaseService";
import type {
  Mentor,
  MentorSession,
  Response,
  SessionAnalytics,
  SessionStatus
} from "../types";

// Ensure db is not null - this service should only be used when Firebase is configured
// The services/index.ts switches to demoDbService when in demo mode
const getDb = (): Firestore => {
  if (!db) {
    throw new Error("Firebase is not initialized. Use demoDbService instead.");
  }
  return db;
};

export const dbService = {
  // ============================================
  // MENTOR OPERATIONS
  // ============================================

  async getMentor(email: string): Promise<Mentor | null> {
    try {
      const q = query(collection(getDb(),"mentors"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        return querySnapshot.docs[0].data() as Mentor;
      }
      return null;
    } catch (error) {
      console.error("Error getting mentor:", error);
      throw new Error("Fehler beim Laden des Mentors.");
    }
  },

  async saveMentor(mentor: Mentor): Promise<void> {
    try {
      await setDoc(doc(getDb(),"mentors", mentor.id), mentor);
    } catch (error) {
      console.error("Error saving mentor:", error);
      throw new Error("Fehler beim Speichern des Mentors.");
    }
  },

  async getAllMentors(): Promise<Mentor[]> {
    try {
      const querySnapshot = await getDocs(collection(getDb(),"mentors"));
      return querySnapshot.docs.map(doc => doc.data() as Mentor);
    } catch (error) {
      console.error("Error getting all mentors:", error);
      throw new Error("Fehler beim Laden der Mentoren.");
    }
  },

  // ============================================
  // SESSION OPERATIONS
  // ============================================

  async getSession(sessionId: string): Promise<MentorSession | null> {
    try {
      const docRef = doc(getDb(),"sessions", sessionId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() as MentorSession : null;
    } catch (error) {
      console.error("Error getting session:", error);
      throw new Error("Fehler beim Laden der Session.");
    }
  },

  async getSessionByAccessCode(accessCode: string): Promise<MentorSession | null> {
    try {
      const q = query(collection(getDb(),"sessions"), where("accessCode", "==", accessCode));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        return querySnapshot.docs[0].data() as MentorSession;
      }
      return null;
    } catch (error) {
      console.error("Error getting session by access code:", error);
      throw new Error("Fehler beim Laden der Session.");
    }
  },

  async saveSession(session: MentorSession): Promise<void> {
    try {
      await setDoc(doc(getDb(),"sessions", session.id), session);
    } catch (error) {
      console.error("Error saving session:", error);
      throw new Error("Fehler beim Speichern der Session.");
    }
  },

  async updateSessionStatus(sessionId: string, status: SessionStatus): Promise<void> {
    try {
      const docRef = doc(getDb(),"sessions", sessionId);
      const updates: any = { status };

      if (status === 'active') {
        updates.startedAt = Date.now();
      } else if (status === 'ended') {
        updates.endedAt = Date.now();
      }

      await updateDoc(docRef, updates);
    } catch (error) {
      console.error("Error updating session status:", error);
      throw new Error("Fehler beim Aktualisieren der Session.");
    }
  },

  async getMentorSessions(mentorId: string): Promise<MentorSession[]> {
    try {
      const q = query(
        collection(getDb(),"sessions"),
        where("mentorId", "==", mentorId),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as MentorSession);
    } catch (error) {
      console.error("Error getting mentor sessions:", error);
      throw new Error("Fehler beim Laden der Sessions.");
    }
  },

  async deleteSession(sessionId: string): Promise<void> {
    try {
      const batch = writeBatch(getDb());

      // Delete session
      batch.delete(doc(getDb(),"sessions", sessionId));

      // Delete all responses
      const responsesQuery = query(collection(getDb(),"responses"), where("sessionId", "==", sessionId));
      const responsesSnapshot = await getDocs(responsesQuery);
      responsesSnapshot.docs.forEach(doc => batch.delete(doc.ref));

      // Delete analytics
      batch.delete(doc(getDb(),"analytics", sessionId));

      await batch.commit();
    } catch (error) {
      console.error("Error deleting session:", error);
      throw new Error("Fehler beim Löschen der Session.");
    }
  },

  // ============================================
  // RESPONSE OPERATIONS
  // ============================================

  async saveResponse(response: Response): Promise<void> {
    try {
      await setDoc(doc(getDb(),"responses", response.id), response);

      // Increment response count in analytics
      const analyticsRef = doc(getDb(),"analytics", response.sessionId);
      await updateDoc(analyticsRef, {
        totalResponses: increment(1),
        updatedAt: Date.now()
      }).catch(() => {
        // Analytics doc doesn't exist yet, will be created by AI service
      });
    } catch (error) {
      console.error("Error saving response:", error);
      throw new Error("Fehler beim Speichern der Antwort.");
    }
  },

  async getSessionResponses(sessionId: string): Promise<Response[]> {
    try {
      const q = query(
        collection(getDb(),"responses"),
        where("sessionId", "==", sessionId),
        orderBy("submittedAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as Response);
    } catch (error) {
      console.error("Error getting session responses:", error);
      throw new Error("Fehler beim Laden der Antworten.");
    }
  },

  async getResponseById(responseId: string): Promise<Response | null> {
    try {
      const docRef = doc(getDb(),"responses", responseId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() as Response : null;
    } catch (error) {
      console.error("Error getting response:", error);
      throw new Error("Fehler beim Laden der Antwort.");
    }
  },

  async deleteResponse(responseId: string): Promise<void> {
    try {
      const response = await this.getResponseById(responseId);
      if (!response) return;

      await deleteDoc(doc(getDb(),"responses", responseId));

      // Decrement response count in analytics
      const analyticsRef = doc(getDb(),"analytics", response.sessionId);
      await updateDoc(analyticsRef, {
        totalResponses: increment(-1),
        updatedAt: Date.now()
      }).catch(() => {
        // Analytics doc doesn't exist, ignore
      });
    } catch (error) {
      console.error("Error deleting response:", error);
      throw new Error("Fehler beim Löschen der Antwort.");
    }
  },

  // ============================================
  // ANALYTICS OPERATIONS
  // ============================================

  async getAnalytics(sessionId: string): Promise<SessionAnalytics | null> {
    try {
      const docRef = doc(getDb(),"analytics", sessionId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() as SessionAnalytics : null;
    } catch (error) {
      console.error("Error getting analytics:", error);
      throw new Error("Fehler beim Laden der Analytics.");
    }
  },

  async saveAnalytics(analytics: SessionAnalytics): Promise<void> {
    try {
      await setDoc(doc(getDb(),"analytics", analytics.sessionId), analytics);
    } catch (error) {
      console.error("Error saving analytics:", error);
      throw new Error("Fehler beim Speichern der Analytics.");
    }
  },

  async updateAnalytics(sessionId: string, updates: Partial<SessionAnalytics>): Promise<void> {
    try {
      const docRef = doc(getDb(),"analytics", sessionId);
      await updateDoc(docRef, { ...updates, updatedAt: Date.now() });
    } catch (error) {
      console.error("Error updating analytics:", error);
      throw new Error("Fehler beim Aktualisieren der Analytics.");
    }
  },

  // ============================================
  // REALTIME LISTENERS
  // ============================================

  subscribeToSession(sessionId: string, callback: (session: MentorSession | null) => void): Unsubscribe {
    const docRef = doc(getDb(),"sessions", sessionId);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as MentorSession);
      } else {
        callback(null);
      }
    }, (error) => {
      console.error("Error in session listener:", error);
      callback(null);
    });
  },

  subscribeToSessionResponses(sessionId: string, callback: (responses: Response[]) => void): Unsubscribe {
    const q = query(
      collection(getDb(),"responses"),
      where("sessionId", "==", sessionId),
      orderBy("submittedAt", "desc")
    );

    return onSnapshot(q, (querySnapshot) => {
      const responses = querySnapshot.docs.map(doc => doc.data() as Response);
      callback(responses);
    }, (error) => {
      console.error("Error in responses listener:", error);
      callback([]);
    });
  },

  subscribeToAnalytics(sessionId: string, callback: (analytics: SessionAnalytics | null) => void): Unsubscribe {
    const docRef = doc(getDb(),"analytics", sessionId);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as SessionAnalytics);
      } else {
        callback(null);
      }
    }, (error) => {
      console.error("Error in analytics listener:", error);
      callback(null);
    });
  },

  subscribeToMentorSessions(mentorId: string, callback: (sessions: MentorSession[]) => void): Unsubscribe {
    const q = query(
      collection(getDb(),"sessions"),
      where("mentorId", "==", mentorId),
      orderBy("createdAt", "desc")
    );

    return onSnapshot(q, (querySnapshot) => {
      const sessions = querySnapshot.docs.map(doc => doc.data() as MentorSession);
      callback(sessions);
    }, (error) => {
      console.error("Error in sessions listener:", error);
      callback([]);
    });
  },

  // ============================================
  // BATCH OPERATIONS
  // ============================================

  async batchDeleteResponses(responseIds: string[]): Promise<void> {
    try {
      const batch = writeBatch(getDb());
      responseIds.forEach(id => {
        batch.delete(doc(getDb(),"responses", id));
      });
      await batch.commit();
    } catch (error) {
      console.error("Error batch deleting responses:", error);
      throw new Error("Fehler beim Löschen der Antworten.");
    }
  },

  async duplicateSession(sessionId: string, mentorId: string): Promise<MentorSession> {
    try {
      const original = await this.getSession(sessionId);
      if (!original) throw new Error("Session nicht gefunden.");

      const newSession: MentorSession = {
        ...original,
        id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        mentorId,
        title: `${original.title} (Kopie)`,
        createdAt: Date.now(),
        startedAt: undefined,
        endedAt: undefined,
        status: 'draft',
        accessCode: this.generateAccessCode()
      };

      await this.saveSession(newSession);
      return newSession;
    } catch (error) {
      console.error("Error duplicating session:", error);
      throw new Error("Fehler beim Duplizieren der Session.");
    }
  },

  // ============================================
  // QUERY HELPERS
  // ============================================

  async getActiveSessions(): Promise<MentorSession[]> {
    try {
      const q = query(
        collection(getDb(),"sessions"),
        where("status", "==", "active"),
        orderBy("startedAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as MentorSession);
    } catch (error) {
      console.error("Error getting active sessions:", error);
      throw new Error("Fehler beim Laden der aktiven Sessions.");
    }
  },

  async getRecentResponses(limit_count: number = 10): Promise<Response[]> {
    try {
      const q = query(
        collection(getDb(),"responses"),
        orderBy("submittedAt", "desc"),
        limit(limit_count)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as Response);
    } catch (error) {
      console.error("Error getting recent responses:", error);
      throw new Error("Fehler beim Laden der letzten Antworten.");
    }
  },

  async getSessionResponseCount(sessionId: string): Promise<number> {
    try {
      const q = query(collection(getDb(),"responses"), where("sessionId", "==", sessionId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (error) {
      console.error("Error getting response count:", error);
      return 0;
    }
  },

  // ============================================
  // UTILITIES
  // ============================================

  generateAccessCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },

  async checkAccessCodeUnique(accessCode: string): Promise<boolean> {
    try {
      const session = await this.getSessionByAccessCode(accessCode);
      return session === null;
    } catch (error) {
      return false;
    }
  }
};

export default dbService;
