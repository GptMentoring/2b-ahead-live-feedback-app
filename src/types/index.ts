// Core Types for Live Feedback App

export type QuestionType = 'multiple_choice' | 'scale' | 'text' | 'nps' | 'emoji_rating' | 'ranking';
export type SessionStatus = 'draft' | 'active' | 'ended';
export type SentimentType = 'positive' | 'neutral' | 'negative';

export interface Mentor {
  id: string;
  email: string;
  name: string;
  createdAt: number;
  isAdmin: boolean;
}

export interface MentorSession {
  id: string;
  mentorId: string;
  title: string;
  description?: string;
  createdAt: number;
  startedAt?: number;
  endedAt?: number;
  status: SessionStatus;
  accessCode: string; // 6-digit code for participants
  questions: Question[];
  settings: SessionSettings;
}

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // For multiple choice / ranking
  scaleMin?: number;
  scaleMax?: number;
  scaleLabels?: { min: string; max: string };
  emojiSet?: string[]; // For emoji rating
  aiAnalysis?: boolean; // Enable AI analysis for text answers
  required: boolean;
  order: number;
}

export interface SessionSettings {
  showLiveResults: boolean;
  allowAnonymous: boolean;
  requireEmail: boolean;
  maxResponses?: number;
  allowMultipleSubmissions: boolean;
}

export interface Response {
  id: string;
  sessionId: string;
  participantId?: string; // Optional if anonymous
  participantEmail?: string;
  submittedAt: number;
  answers: Answer[];
  metadata: {
    browser?: string;
    device?: string;
    userAgent?: string;
  };
}

export interface Answer {
  questionId: string;
  value: string | number | string[]; // Can be text, number, or array for ranking
  timestamp: number;
}

export interface SessionAnalytics {
  sessionId: string;
  totalResponses: number;
  averageRatings: Record<string, number>;
  responseRate?: number;
  completionRate?: number;
  sentimentScore?: number; // AI-generated
  sentimentDistribution?: {
    positive: number;
    neutral: number;
    negative: number;
  };
  keyInsights: string[]; // AI-generated
  topConcerns: string[]; // AI-generated
  recommendations: string[]; // AI-generated
  commonThemes: string[]; // AI-generated
  updatedAt: number;
}

export interface TextAnalysis {
  text: string;
  sentiment: SentimentType;
  score: number;
  keywords: string[];
  category?: string;
}

export interface SessionTemplate {
  id: string;
  name: string;
  description: string;
  category: 'workshop' | 'training' | 'presentation' | 'meeting' | 'other';
  questions: Omit<Question, 'id'>[];
  settings: SessionSettings;
  isDefault?: boolean;
}

export interface LiveUpdate {
  sessionId: string;
  type: 'new_response' | 'session_status_change' | 'analytics_update';
  timestamp: number;
  data: any;
}

// Chart Data Types
export interface ChartDataPoint {
  name: string;
  value: number;
  percentage?: number;
}

export interface NPSBreakdown {
  promoters: number; // 9-10
  passives: number; // 7-8
  detractors: number; // 0-6
  score: number; // -100 to 100
}

// UI State Types
export interface QuestionBuilderState {
  type: QuestionType;
  question: string;
  options: string[];
  settings: Partial<Question>;
}

export interface SessionFormState {
  title: string;
  description: string;
  questions: Question[];
  settings: SessionSettings;
}
