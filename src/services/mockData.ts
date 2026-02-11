/**
 * Mock Data for Demo Mode
 * Provides realistic sample data when Firebase is not configured
 */

import type { Mentor, MentorSession, Response, SessionAnalytics, SessionTemplate } from '../types';

// Demo Mentor
export const demoMentor: Mentor = {
  id: 'demo-mentor-1',
  email: 'demo@2bahead.com',
  name: 'Demo Mentor',
  createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000, // 30 days ago
  isAdmin: true
};

// Demo Sessions
export const demoSessions: MentorSession[] = [
  {
    id: 'session-1',
    mentorId: 'demo-mentor-1',
    title: 'KI-Strategie Workshop',
    description: 'Einführung in KI-Strategien für Unternehmen',
    createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
    startedAt: Date.now() - 7 * 24 * 60 * 60 * 1000 + 3600000,
    endedAt: Date.now() - 7 * 24 * 60 * 60 * 1000 + 7200000,
    status: 'ended',
    accessCode: 'ABC123',
    questions: [
      {
        id: 'q1',
        type: 'emoji_rating',
        question: 'Wie fühlst du dich nach der Session?',
        emojiSet: ['😞', '😐', '🙂', '😊', '😍'],
        required: true,
        order: 0
      },
      {
        id: 'q2',
        type: 'nps',
        question: 'Würdest du diese Session weiterempfehlen?',
        scaleMin: 0,
        scaleMax: 10,
        required: true,
        order: 1
      },
      {
        id: 'q3',
        type: 'multiple_choice',
        question: 'Was war am wertvollsten?',
        options: ['Praxis-Beispiele', 'Theoretischer Hintergrund', 'Diskussion & Q&A', 'Templates & Tools'],
        required: true,
        order: 2
      },
      {
        id: 'q4',
        type: 'text',
        question: 'Was würdest du beim nächsten Mal anders machen?',
        aiAnalysis: true,
        required: false,
        order: 3
      }
    ],
    settings: {
      showLiveResults: true,
      allowAnonymous: true,
      requireEmail: false,
      maxResponses: 100,
      allowMultipleSubmissions: false
    }
  },
  {
    id: 'session-2',
    mentorId: 'demo-mentor-1',
    title: 'Prompt Engineering Basics',
    description: 'Grundlagen des Prompt Engineering',
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
    status: 'active',
    accessCode: 'XYZ789',
    questions: [
      {
        id: 'q1',
        type: 'scale',
        question: 'Wie hilfreich war die Session?',
        scaleMin: 1,
        scaleMax: 10,
        scaleLabels: { min: 'Nicht hilfreich', max: 'Sehr hilfreich' },
        required: true,
        order: 0
      },
      {
        id: 'q2',
        type: 'multiple_choice',
        question: 'Welches Thema möchtest du vertiefen?',
        options: ['Few-Shot Learning', 'Chain-of-Thought', 'System Prompts', 'Prompt Templates'],
        required: true,
        order: 1
      }
    ],
    settings: {
      showLiveResults: true,
      allowAnonymous: true,
      requireEmail: false,
      allowMultipleSubmissions: false
    }
  },
  {
    id: 'session-3',
    mentorId: 'demo-mentor-1',
    title: 'Meeting Feedback',
    description: 'Schnelles Pulse-Check',
    createdAt: Date.now() - 1 * 24 * 60 * 60 * 1000,
    status: 'draft',
    accessCode: 'DEF456',
    questions: [
      {
        id: 'q1',
        type: 'emoji_rating',
        question: 'Wie war das Meeting?',
        emojiSet: ['😞', '😐', '🙂', '😊', '😍'],
        required: true,
        order: 0
      }
    ],
    settings: {
      showLiveResults: false,
      allowAnonymous: true,
      requireEmail: false,
      allowMultipleSubmissions: false
    }
  }
];

// Demo Responses
export const demoResponses: Response[] = [
  {
    id: 'response-1',
    sessionId: 'session-1',
    participantEmail: 'teilnehmer1@example.com',
    submittedAt: Date.now() - 6 * 24 * 60 * 60 * 1000,
    answers: [
      { questionId: 'q1', value: 4, timestamp: Date.now() },
      { questionId: 'q2', value: 9, timestamp: Date.now() },
      { questionId: 'q3', value: 'Praxis-Beispiele', timestamp: Date.now() },
      { questionId: 'q4', value: 'Mehr Zeit für Fragen einplanen', timestamp: Date.now() }
    ],
    metadata: {
      browser: 'Chrome',
      device: 'Desktop'
    }
  },
  {
    id: 'response-2',
    sessionId: 'session-1',
    submittedAt: Date.now() - 6 * 24 * 60 * 60 * 1000,
    answers: [
      { questionId: 'q1', value: 3, timestamp: Date.now() },
      { questionId: 'q2', value: 8, timestamp: Date.now() },
      { questionId: 'q3', value: 'Diskussion & Q&A', timestamp: Date.now() },
      { questionId: 'q4', value: 'Super Session!', timestamp: Date.now() }
    ],
    metadata: {
      browser: 'Safari',
      device: 'Mobile'
    }
  }
];

// Demo Analytics
export const demoAnalytics: SessionAnalytics[] = [
  {
    sessionId: 'session-1',
    totalResponses: 23,
    averageRatings: {
      'q1': 3.8,
      'q2': 8.5
    },
    responseRate: 92,
    completionRate: 87,
    sentimentScore: 0.75,
    sentimentDistribution: {
      positive: 18,
      neutral: 4,
      negative: 1
    },
    keyInsights: [
      'Teilnehmer schätzen besonders die Praxis-Beispiele',
      'Hohe Weiterempfehlungsrate (NPS: 8.5)',
      'Wunsch nach mehr interaktiven Elementen'
    ],
    topConcerns: [
      'Tempo teilweise zu schnell',
      'Mehr Zeit für Q&A gewünscht'
    ],
    recommendations: [
      'Mehr Praxis-Beispiele einbauen',
      'Längere Q&A-Sessions planen',
      'Follow-up Material bereitstellen'
    ],
    commonThemes: [
      'Praxis-Orientierung',
      'Interaktivität',
      'Verständlichkeit'
    ],
    updatedAt: Date.now()
  }
];

// Demo Templates
export const demoTemplates: SessionTemplate[] = [
  {
    id: 'template-1',
    name: 'Workshop Feedback',
    description: 'Standard-Feedback für Workshops',
    category: 'workshop',
    questions: [
      {
        type: 'nps',
        question: 'Wie wahrscheinlich würdest du diesen Workshop weiterempfehlen?',
        scaleMin: 0,
        scaleMax: 10,
        required: true,
        order: 0
      },
      {
        type: 'emoji_rating',
        question: 'Wie fühlst du dich nach dem Workshop?',
        emojiSet: ['😞', '😐', '🙂', '😊', '😍'],
        required: true,
        order: 1
      },
      {
        type: 'multiple_choice',
        question: 'Was war am wertvollsten?',
        options: ['Praxis-Beispiele', 'Theorie', 'Diskussion', 'Material'],
        required: true,
        order: 2
      },
      {
        type: 'text',
        question: 'Was können wir verbessern?',
        aiAnalysis: true,
        required: false,
        order: 3
      }
    ],
    settings: {
      showLiveResults: true,
      allowAnonymous: true,
      requireEmail: false,
      allowMultipleSubmissions: false
    },
    isDefault: true
  }
];

// Local Storage Keys
export const STORAGE_KEYS = {
  MENTOR: 'demo_mentor',
  SESSIONS: 'demo_sessions',
  RESPONSES: 'demo_responses',
  ANALYTICS: 'demo_analytics'
};

// Helper functions for demo mode
export const getDemoData = () => {
  // Load from localStorage or use defaults
  const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
  const responses = localStorage.getItem(STORAGE_KEYS.RESPONSES);
  const analytics = localStorage.getItem(STORAGE_KEYS.ANALYTICS);

  return {
    mentor: demoMentor,
    sessions: sessions ? JSON.parse(sessions) : demoSessions,
    responses: responses ? JSON.parse(responses) : demoResponses,
    analytics: analytics ? JSON.parse(analytics) : demoAnalytics,
    templates: demoTemplates
  };
};

export const saveDemoData = (key: keyof typeof STORAGE_KEYS, data: any) => {
  localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data));
};
