import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Calendar, Lightbulb } from 'lucide-react';
import { MentorSession, SessionAnalytics } from '../../types';
import { dbService } from '../../services/dbService';

interface TrendAnalysisProps {
  mentorId: string;
  timeRange?: 'week' | 'month' | 'quarter' | 'year' | 'all';
}

interface TrendDataPoint {
  date: string;
  sentimentScore: number;
  responses: number;
  positivePercentage: number;
  sessionTitle: string;
}

export const TrendAnalysis: React.FC<TrendAnalysisProps> = ({
  mentorId,
  timeRange = 'month'
}) => {
  const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTrendData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get all sessions for the mentor
        const sessions = await dbService.getMentorSessions(mentorId);

        // Filter by time range
        const now = Date.now();
        const timeRangeMs = {
          week: 7 * 24 * 60 * 60 * 1000,
          month: 30 * 24 * 60 * 60 * 1000,
          quarter: 90 * 24 * 60 * 60 * 1000,
          year: 365 * 24 * 60 * 60 * 1000,
          all: Infinity
        };

        const filteredSessions = sessions.filter(
          s => s.status === 'ended' && now - s.createdAt <= timeRangeMs[timeRange]
        );

        // Load analytics for each session
        const data: TrendDataPoint[] = [];

        for (const session of filteredSessions) {
          const analytics = await dbService.getAnalytics(session.id);
          if (!analytics) continue;

          const total = (analytics.sentimentDistribution?.positive || 0) +
                       (analytics.sentimentDistribution?.neutral || 0) +
                       (analytics.sentimentDistribution?.negative || 0);

          const positivePercentage = total > 0
            ? ((analytics.sentimentDistribution?.positive || 0) / total) * 100
            : 0;

          data.push({
            date: new Date(session.createdAt).toLocaleDateString('de-DE', {
              day: '2-digit',
              month: '2-digit',
              year: timeRange === 'year' || timeRange === 'all' ? '2-digit' : undefined
            }),
            sentimentScore: analytics.sentimentScore || 0,
            responses: analytics.totalResponses,
            positivePercentage,
            sessionTitle: session.title
          });
        }

        // Sort by date
        data.sort((a, b) => {
          const dateA = new Date(a.date.split('.').reverse().join('-'));
          const dateB = new Date(b.date.split('.').reverse().join('-'));
          return dateA.getTime() - dateB.getTime();
        });

        setTrendData(data);
      } catch (err) {
        console.error('Error loading trend data:', err);
        setError('Fehler beim Laden der Trend-Daten');
      } finally {
        setLoading(false);
      }
    };

    loadTrendData();
  }, [mentorId, timeRange]);

  // Calculate moving average
  const calculateMovingAverage = (data: TrendDataPoint[], key: keyof TrendDataPoint, window: number = 3) => {
    return data.map((point, index) => {
      if (index < window - 1) return null;

      const sum = data
        .slice(index - window + 1, index + 1)
        .reduce((acc, p) => acc + (p[key] as number), 0);

      return sum / window;
    });
  };

  const sentimentMovingAvg = calculateMovingAverage(trendData, 'sentimentScore');
  const responsesMovingAvg = calculateMovingAverage(trendData, 'responses');

  // Add moving averages to chart data
  const chartData = trendData.map((point, index) => ({
    ...point,
    sentimentMA: sentimentMovingAvg[index],
    responsesMA: responsesMovingAvg[index]
  }));

  // Calculate trend direction
  const getTrendDirection = () => {
    if (trendData.length < 2) return 'neutral';

    const firstHalf = trendData.slice(0, Math.floor(trendData.length / 2));
    const secondHalf = trendData.slice(Math.floor(trendData.length / 2));

    const avgFirst = firstHalf.reduce((sum, p) => sum + p.sentimentScore, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((sum, p) => sum + p.sentimentScore, 0) / secondHalf.length;

    if (avgSecond > avgFirst + 0.1) return 'up';
    if (avgSecond < avgFirst - 0.1) return 'down';
    return 'neutral';
  };

  const trendDirection = getTrendDirection();

  // Predictive insight (simple linear regression)
  const getPredictiveInsight = () => {
    if (trendData.length < 3) return null;

    const trend = getTrendDirection();
    const latestScore = trendData[trendData.length - 1]?.sentimentScore || 0;

    if (trend === 'up') {
      return {
        type: 'positive' as const,
        message: `Positiver Trend erkannt! Dein Sentiment Score ist um ${((latestScore - trendData[0].sentimentScore) * 100).toFixed(1)}% gestiegen.`
      };
    } else if (trend === 'down') {
      return {
        type: 'negative' as const,
        message: `Rückgang erkannt. Der Sentiment Score ist um ${((trendData[0].sentimentScore - latestScore) * 100).toFixed(1)}% gefallen.`
      };
    } else {
      return {
        type: 'neutral' as const,
        message: 'Stabiler Trend. Deine Performance bleibt konstant.'
      };
    }
  };

  const predictiveInsight = getPredictiveInsight();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Lade Trend-Daten...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">{error}</p>
      </div>
    );
  }

  if (trendData.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-yellow-500" />
          <div>
            <h3 className="font-semibold text-yellow-900">Keine Trend-Daten verfügbar</h3>
            <p className="text-sm text-yellow-700 mt-1">
              Es werden mindestens 2 beendete Sessions benötigt, um Trends zu analysieren.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Trend Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className={`w-5 h-5 ${
              trendDirection === 'up' ? 'text-green-500' :
              trendDirection === 'down' ? 'text-red-500' :
              'text-gray-500'
            }`} />
            <h3 className="text-sm font-medium text-gray-600">Trend-Richtung</h3>
          </div>
          <div className={`text-3xl font-bold ${
            trendDirection === 'up' ? 'text-green-600' :
            trendDirection === 'down' ? 'text-red-600' :
            'text-gray-600'
          }`}>
            {trendDirection === 'up' ? '↑' : trendDirection === 'down' ? '↓' : '→'}
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {trendDirection === 'up' ? 'Aufwärtstrend' :
             trendDirection === 'down' ? 'Abwärtstrend' :
             'Stabiler Trend'}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            <h3 className="text-sm font-medium text-gray-600">Sessions analysiert</h3>
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {trendData.length}
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Im Zeitraum: {timeRange === 'week' ? '7 Tage' :
                         timeRange === 'month' ? '30 Tage' :
                         timeRange === 'quarter' ? '90 Tage' :
                         timeRange === 'year' ? '365 Tage' :
                         'Gesamt'}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-purple-500" />
            <h3 className="text-sm font-medium text-gray-600">Ø Sentiment</h3>
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {(trendData.reduce((sum, p) => sum + p.sentimentScore, 0) / trendData.length).toFixed(2)}
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Durchschnitt über alle Sessions
          </p>
        </div>
      </div>

      {/* Sentiment Trend Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Sentiment Score Verlauf
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[-1, 1]} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;

                const data = payload[0].payload as TrendDataPoint & { sentimentMA: number };

                return (
                  <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <p className="font-semibold text-gray-900">{data.sessionTitle}</p>
                    <p className="text-sm text-gray-600">{data.date}</p>
                    <p className="text-sm text-blue-600 mt-1">
                      Sentiment: {data.sentimentScore.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Teilnehmer: {data.responses}
                    </p>
                  </div>
                );
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="sentimentScore"
              stroke="#3b82f6"
              strokeWidth={2}
              name="Sentiment Score"
              dot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="sentimentMA"
              stroke="#9333ea"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="3-Session Durchschnitt"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Response Count Trend */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Teilnahme-Trend
        </h3>

        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="responses"
              stroke="#10b981"
              strokeWidth={2}
              name="Teilnehmer"
              dot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="responsesMA"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Durchschnitt"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Predictive Insights */}
      {predictiveInsight && (
        <div className={`rounded-lg border p-6 ${
          predictiveInsight.type === 'positive' ? 'bg-green-50 border-green-200' :
          predictiveInsight.type === 'negative' ? 'bg-red-50 border-red-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-start gap-3">
            <Lightbulb className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
              predictiveInsight.type === 'positive' ? 'text-green-600' :
              predictiveInsight.type === 'negative' ? 'text-red-600' :
              'text-blue-600'
            }`} />
            <div>
              <h4 className={`font-semibold mb-1 ${
                predictiveInsight.type === 'positive' ? 'text-green-900' :
                predictiveInsight.type === 'negative' ? 'text-red-900' :
                'text-blue-900'
              }`}>
                Trend-Insight
              </h4>
              <p className={`text-sm ${
                predictiveInsight.type === 'positive' ? 'text-green-700' :
                predictiveInsight.type === 'negative' ? 'text-red-700' :
                'text-blue-700'
              }`}>
                {predictiveInsight.message}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrendAnalysis;
