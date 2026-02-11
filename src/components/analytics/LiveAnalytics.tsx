import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, TrendingUp, Users, Clock, Zap } from 'lucide-react';
import { Response } from '../../types';
import { dbService } from '../../services/dbService';
import { aiService } from '../../services/aiService';

interface LiveAnalyticsProps {
  sessionId: string;
  updateInterval?: number; // ms
  showRealTimeChart?: boolean;
}

interface ResponseRateDataPoint {
  time: string;
  responses: number;
  timestamp: number;
}

interface LiveStats {
  totalResponses: number;
  averageResponseTime: number;
  currentSentiment: 'positive' | 'neutral' | 'negative';
  engagementScore: number; // 0-100
  responseRate: number; // responses per minute
}

export const LiveAnalytics: React.FC<LiveAnalyticsProps> = ({
  sessionId,
  updateInterval = 5000,
  showRealTimeChart = true
}) => {
  const [responses, setResponses] = useState<Response[]>([]);
  const [liveStats, setLiveStats] = useState<LiveStats>({
    totalResponses: 0,
    averageResponseTime: 0,
    currentSentiment: 'neutral',
    engagementScore: 0,
    responseRate: 0
  });
  const [responseRateData, setResponseRateData] = useState<ResponseRateDataPoint[]>([]);
  const [isLive, setIsLive] = useState(true);

  const unsubscribeRef = useRef<(() => void) | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const lastUpdateRef = useRef<number>(Date.now());

  // Subscribe to real-time responses
  useEffect(() => {
    const unsubscribe = dbService.subscribeToSessionResponses(sessionId, (newResponses) => {
      setResponses(newResponses);
      lastUpdateRef.current = Date.now();
    });

    unsubscribeRef.current = unsubscribe;

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [sessionId]);

  // Calculate live stats
  useEffect(() => {
    const calculateStats = async () => {
      if (responses.length === 0) {
        setLiveStats({
          totalResponses: 0,
          averageResponseTime: 0,
          currentSentiment: 'neutral',
          engagementScore: 0,
          responseRate: 0
        });
        return;
      }

      // Calculate average response time
      const responseTimes = responses.map(r => r.submittedAt - startTimeRef.current);
      const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;

      // Calculate response rate (responses per minute)
      const elapsedMinutes = (Date.now() - startTimeRef.current) / 60000;
      const responseRate = elapsedMinutes > 0 ? responses.length / elapsedMinutes : 0;

      // Calculate current sentiment (from recent responses)
      const recentResponses = responses.slice(0, 10); // Last 10 responses
      let currentSentiment: 'positive' | 'neutral' | 'negative' = 'neutral';

      try {
        const textAnswers: string[] = [];
        recentResponses.forEach(r => {
          r.answers.forEach(a => {
            if (typeof a.value === 'string' && a.value.length > 10) {
              textAnswers.push(a.value);
            }
          });
        });

        if (textAnswers.length > 0) {
          const analyses = await aiService.analyzeBatchTexts(textAnswers);
          const sentimentScores = analyses.map(a => a.score);
          const avgSentiment = sentimentScores.reduce((sum, score) => sum + score, 0) / sentimentScores.length;

          currentSentiment = avgSentiment > 0.3 ? 'positive' :
                           avgSentiment < -0.3 ? 'negative' :
                           'neutral';
        }
      } catch (err) {
        console.error('Error calculating sentiment:', err);
      }

      // Calculate engagement score (0-100)
      // Based on: response rate, response time, sentiment
      const responseRateScore = Math.min(responseRate * 10, 50); // Max 50 points
      const responseTimeScore = avgResponseTime < 60000 ? 25 : 15; // Quick responses = 25 points
      const sentimentScore = currentSentiment === 'positive' ? 25 :
                            currentSentiment === 'neutral' ? 15 :
                            5;
      const engagementScore = Math.min(responseRateScore + responseTimeScore + sentimentScore, 100);

      setLiveStats({
        totalResponses: responses.length,
        averageResponseTime: avgResponseTime,
        currentSentiment,
        engagementScore,
        responseRate
      });
    };

    calculateStats();
  }, [responses]);

  // Update response rate chart
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeStr = new Date(now).toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      setResponseRateData(prev => {
        const newData = [
          ...prev,
          {
            time: timeStr,
            responses: responses.length,
            timestamp: now
          }
        ];

        // Keep only last 20 data points
        return newData.slice(-20);
      });

      // Check if still receiving updates
      if (now - lastUpdateRef.current > 60000) {
        setIsLive(false);
      } else {
        setIsLive(true);
      }
    }, updateInterval);

    return () => clearInterval(interval);
  }, [responses.length, updateInterval]);

  const getSentimentColor = (sentiment: 'positive' | 'neutral' | 'negative') => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600 bg-green-100';
      case 'negative':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getEngagementColor = (score: number) => {
    if (score >= 75) return 'text-green-600 bg-green-100';
    if (score >= 50) return 'text-blue-600 bg-blue-100';
    if (score >= 25) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getEngagementLabel = (score: number) => {
    if (score >= 75) return 'Sehr hoch';
    if (score >= 50) return 'Hoch';
    if (score >= 25) return 'Mittel';
    return 'Niedrig';
  };

  return (
    <div className="space-y-6">
      {/* Live Indicator */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
              isLive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
            }`}>
              <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
              <span className="text-sm font-medium">
                {isLive ? 'Live' : 'Offline'}
              </span>
            </div>

            <span className="text-sm text-gray-600">
              Auto-Update alle {updateInterval / 1000}s
            </span>
          </div>

          <div className="text-sm text-gray-500">
            Zuletzt aktualisiert: {new Date(lastUpdateRef.current).toLocaleTimeString('de-DE')}
          </div>
        </div>
      </div>

      {/* Live Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Responses */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-blue-500" />
            <h3 className="text-sm font-medium text-gray-600">Teilnehmer</h3>
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {liveStats.totalResponses}
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Gesamt
          </p>
        </div>

        {/* Response Rate */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-5 h-5 text-purple-500" />
            <h3 className="text-sm font-medium text-gray-600">Response Rate</h3>
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {liveStats.responseRate.toFixed(1)}
          </div>
          <p className="text-sm text-gray-600 mt-1">
            pro Minute
          </p>
        </div>

        {/* Current Sentiment */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <h3 className="text-sm font-medium text-gray-600">Aktuelles Sentiment</h3>
          </div>
          <div className="mt-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
              getSentimentColor(liveStats.currentSentiment)
            }`}>
              {liveStats.currentSentiment === 'positive' ? 'Positiv' :
               liveStats.currentSentiment === 'negative' ? 'Negativ' :
               'Neutral'}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Letzte 10 Antworten
          </p>
        </div>

        {/* Engagement Score */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            <h3 className="text-sm font-medium text-gray-600">Engagement</h3>
          </div>
          <div className="text-3xl font-bold text-yellow-600">
            {Math.round(liveStats.engagementScore)}
          </div>
          <div className="mt-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              getEngagementColor(liveStats.engagementScore)
            }`}>
              {getEngagementLabel(liveStats.engagementScore)}
            </span>
          </div>
        </div>
      </div>

      {/* Response Rate Graph */}
      {showRealTimeChart && responseRateData.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500" />
            Live Response Tracking
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={responseRateData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={70}
              />
              <YAxis />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;

                  const data = payload[0].payload as ResponseRateDataPoint;

                  return (
                    <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                      <p className="text-sm font-semibold text-gray-900">{data.time}</p>
                      <p className="text-sm text-blue-600">
                        Antworten: {data.responses}
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="responses"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Average Response Time */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-semibold text-gray-900">Durchschnittliche Antwortzeit</h3>
        </div>

        <div className="flex items-end gap-2">
          <div className="text-4xl font-bold text-orange-600">
            {Math.floor(liveStats.averageResponseTime / 60000)}
          </div>
          <div className="text-lg text-gray-600 mb-1">Minuten</div>
          <div className="text-2xl font-semibold text-orange-600 mb-0.5">
            {Math.floor((liveStats.averageResponseTime % 60000) / 1000)}
          </div>
          <div className="text-sm text-gray-600 mb-1">Sekunden</div>
        </div>

        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              liveStats.averageResponseTime < 60000 ? 'bg-green-500' :
              liveStats.averageResponseTime < 180000 ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{
              width: `${Math.min((liveStats.averageResponseTime / 300000) * 100, 100)}%`
            }}
          />
        </div>

        <p className="text-sm text-gray-600 mt-2">
          {liveStats.averageResponseTime < 60000
            ? 'Sehr schnelle Antwortzeit!'
            : liveStats.averageResponseTime < 180000
            ? 'Gute Antwortzeit'
            : 'Teilnehmer brauchen etwas länger'}
        </p>
      </div>
    </div>
  );
};

export default LiveAnalytics;
