import { useState, useEffect, useCallback, useRef } from 'react';
import type { SessionAnalytics, Response, MentorSession } from '../../../types';
import { dbService } from '../../../services/dbService';
import { aiService } from '../../../services/aiService';

interface UseAnalyticsOptions {
  autoRefresh?: boolean;
  refreshInterval?: number; // in ms
}

interface AnalyticsCache {
  data: SessionAnalytics | null;
  timestamp: number;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const analyticsCache = new Map<string, AnalyticsCache>();

export function useAnalytics(sessionId: string, options: UseAnalyticsOptions = {}) {
  const { autoRefresh = false, refreshInterval = 30000 } = options;

  const [analytics, setAnalytics] = useState<SessionAnalytics | null>(null);
  const [responses, setResponses] = useState<Response[]>([]);
  const [session, setSession] = useState<MentorSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const unsubscribeRef = useRef<(() => void)[]>([]);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load from cache
  const getCachedAnalytics = useCallback((sessionId: string): SessionAnalytics | null => {
    const cached = analyticsCache.get(sessionId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    return null;
  }, []);

  // Save to cache
  const setCachedAnalytics = useCallback((sessionId: string, data: SessionAnalytics) => {
    analyticsCache.set(sessionId, {
      data,
      timestamp: Date.now()
    });
  }, []);

  // Fetch analytics from Firebase
  const fetchAnalytics = useCallback(async (skipCache = false) => {
    try {
      setError(null);

      // Try cache first
      if (!skipCache) {
        const cached = getCachedAnalytics(sessionId);
        if (cached) {
          setAnalytics(cached);
          return cached;
        }
      }

      const data = await dbService.getAnalytics(sessionId);
      if (data) {
        setAnalytics(data);
        setCachedAnalytics(sessionId, data);
        return data;
      }
      return null;
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Fehler beim Laden der Analytics');
      return null;
    }
  }, [sessionId, getCachedAnalytics, setCachedAnalytics]);

  // Generate new analytics with AI
  const generateAnalytics = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setError(null);

      if (!session || responses.length === 0) {
        throw new Error('Session oder Responses nicht verfügbar');
      }

      // Generate full analytics with AI
      const newAnalytics = await aiService.generateFullAnalytics(
        sessionId,
        session.title,
        session.description,
        responses
      );

      const completeAnalytics: SessionAnalytics = {
        sessionId,
        totalResponses: responses.length,
        averageRatings: {},
        keyInsights: newAnalytics.keyInsights || [],
        topConcerns: newAnalytics.topConcerns || [],
        recommendations: newAnalytics.recommendations || [],
        commonThemes: newAnalytics.commonThemes || [],
        sentimentScore: newAnalytics.sentimentScore,
        sentimentDistribution: newAnalytics.sentimentDistribution,
        updatedAt: Date.now()
      };

      // Calculate average ratings
      const ratingQuestions = session.questions.filter(q =>
        q.type === 'scale' || q.type === 'nps' || q.type === 'emoji_rating'
      );

      ratingQuestions.forEach(question => {
        const values = responses
          .map(r => r.answers.find(a => a.questionId === question.id))
          .filter(a => a && typeof a.value === 'number')
          .map(a => a!.value as number);

        if (values.length > 0) {
          completeAnalytics.averageRatings[question.id] =
            values.reduce((sum, val) => sum + val, 0) / values.length;
        }
      });

      // Save to Firebase
      await dbService.saveAnalytics(completeAnalytics);

      setAnalytics(completeAnalytics);
      setCachedAnalytics(sessionId, completeAnalytics);

      return completeAnalytics;
    } catch (err) {
      console.error('Error generating analytics:', err);
      setError('Fehler beim Generieren der Analytics');
      throw err;
    } finally {
      setIsRefreshing(false);
    }
  }, [sessionId, session, responses, setCachedAnalytics]);

  // Refresh analytics manually
  const refreshAnalytics = useCallback(async () => {
    await generateAnalytics();
  }, [generateAnalytics]);

  // Subscribe to real-time updates
  useEffect(() => {
    setLoading(true);

    // Subscribe to analytics updates
    const unsubAnalytics = dbService.subscribeToAnalytics(sessionId, (data) => {
      if (data) {
        setAnalytics(data);
        setCachedAnalytics(sessionId, data);
      }
      setLoading(false);
    });

    // Subscribe to responses updates
    const unsubResponses = dbService.subscribeToSessionResponses(sessionId, (data) => {
      setResponses(data);
    });

    // Subscribe to session updates
    const unsubSession = dbService.subscribeToSession(sessionId, (data) => {
      setSession(data);
    });

    unsubscribeRef.current = [unsubAnalytics, unsubResponses, unsubSession];

    // Initial fetch
    fetchAnalytics();

    return () => {
      unsubscribeRef.current.forEach(unsub => unsub());
    };
  }, [sessionId, fetchAnalytics, setCachedAnalytics]);

  // Auto-refresh timer
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      refreshTimerRef.current = setInterval(() => {
        if (!isRefreshing) {
          generateAnalytics();
        }
      }, refreshInterval);

      return () => {
        if (refreshTimerRef.current) {
          clearInterval(refreshTimerRef.current);
        }
      };
    }
  }, [autoRefresh, refreshInterval, isRefreshing, generateAnalytics]);

  return {
    analytics,
    responses,
    session,
    loading,
    error,
    isRefreshing,
    refreshAnalytics,
    generateAnalytics
  };
}

export default useAnalytics;
