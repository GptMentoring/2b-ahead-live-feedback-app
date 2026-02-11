import React, { useState, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, Minus, Award } from 'lucide-react';
import type { MentorSession, SessionAnalytics } from '../../types';
import { dbService } from '../../services/dbService';

interface SessionComparisonProps {
  sessionIds: string[];
  maxSessions?: number;
}

interface ComparisonData {
  session: MentorSession;
  analytics: SessionAnalytics | null;
  responses: number;
}

export const SessionComparison: React.FC<SessionComparisonProps> = ({
  sessionIds,
  maxSessions = 4
}) => {
  const [comparisons, setComparisons] = useState<ComparisonData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const limitedIds = sessionIds.slice(0, maxSessions);
        const data: ComparisonData[] = [];

        for (const id of limitedIds) {
          const session = await dbService.getSession(id);
          if (!session) continue;

          const analytics = await dbService.getAnalytics(id);
          const responseCount = await dbService.getSessionResponseCount(id);

          data.push({
            session,
            analytics,
            responses: responseCount
          });
        }

        setComparisons(data);
      } catch (err) {
        console.error('Error loading comparison data:', err);
        setError('Fehler beim Laden der Vergleichsdaten');
      } finally {
        setLoading(false);
      }
    };

    if (sessionIds.length > 0) {
      loadData();
    }
  }, [sessionIds, maxSessions]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Lade Vergleichsdaten...</p>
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

  if (comparisons.length < 2) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <p className="text-yellow-700">
          Mindestens 2 Sessions benötigt für einen Vergleich.
        </p>
      </div>
    );
  }

  // Prepare radar chart data
  const radarData = [
    {
      metric: 'Teilnahme',
      ...comparisons.reduce((acc, comp, idx) => ({
        ...acc,
        [`Session ${idx + 1}`]: comp.responses
      }), {})
    },
    {
      metric: 'Sentiment',
      ...comparisons.reduce((acc, comp, idx) => ({
        ...acc,
        [`Session ${idx + 1}`]: comp.analytics?.sentimentScore
          ? ((comp.analytics.sentimentScore + 1) / 2) * 10 // Normalize to 0-10
          : 5
      }), {})
    },
    {
      metric: 'Positive',
      ...comparisons.reduce((acc, comp, idx) => ({
        ...acc,
        [`Session ${idx + 1}`]: comp.analytics?.sentimentDistribution?.positive || 0
      }), {})
    },
    {
      metric: 'Neutral',
      ...comparisons.reduce((acc, comp, idx) => ({
        ...acc,
        [`Session ${idx + 1}`]: comp.analytics?.sentimentDistribution?.neutral || 0
      }), {})
    },
    {
      metric: 'Negative',
      ...comparisons.reduce((acc, comp, idx) => ({
        ...acc,
        [`Session ${idx + 1}`]: comp.analytics?.sentimentDistribution?.negative || 0
      }), {})
    }
  ];

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  // Calculate best performer
  const bestSession = comparisons.reduce((best, current) => {
    const bestScore = best.analytics?.sentimentScore || 0;
    const currentScore = current.analytics?.sentimentScore || 0;
    return currentScore > bestScore ? current : best;
  }, comparisons[0]);

  const getDeltaIcon = (current: number, previous: number) => {
    if (current > previous) {
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    } else if (current < previous) {
      return <TrendingDown className="w-4 h-4 text-red-500" />;
    }
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getDeltaPercentage = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return (((current - previous) / previous) * 100).toFixed(1);
  };

  return (
    <div className="space-y-6">
      {/* Best Performer Highlight */}
      <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <Award className="w-6 h-6 text-yellow-600" />
          <div>
            <h3 className="text-lg font-semibold text-yellow-900">Best Performer</h3>
            <p className="text-sm text-yellow-700 mt-1">
              <span className="font-semibold">{bestSession.session.title}</span>
              {bestSession.analytics?.sentimentScore && (
                <> • Sentiment Score: {bestSession.analytics.sentimentScore.toFixed(2)}</>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Radar Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Performance-Vergleich
        </h3>

        <ResponsiveContainer width="100%" height={400}>
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="metric" />
            <PolarRadiusAxis />
            <Tooltip />
            {comparisons.map((_, idx) => (
              <Radar
                key={idx}
                name={`Session ${idx + 1}`}
                dataKey={`Session ${idx + 1}`}
                stroke={colors[idx % colors.length]}
                fill={colors[idx % colors.length]}
                fillOpacity={0.3}
              />
            ))}
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Side-by-Side Metrics */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Detaillierter Vergleich
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                  Metrik
                </th>
                {comparisons.map((_, idx) => (
                  <th key={idx} className="px-4 py-3 text-center text-sm font-semibold text-gray-900">
                    Session {idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {/* Session Titles */}
              <tr>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  Titel
                </td>
                {comparisons.map((comp, idx) => (
                  <td key={idx} className="px-4 py-3 text-sm text-gray-700 text-center">
                    {comp.session.title}
                  </td>
                ))}
              </tr>

              {/* Response Count */}
              <tr>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  Teilnehmer
                </td>
                {comparisons.map((comp, idx) => (
                  <td key={idx} className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {comp.responses}
                      </span>
                      {idx > 0 && (
                        <div className="flex items-center gap-1">
                          {getDeltaIcon(comp.responses, comparisons[idx - 1].responses)}
                          <span className={`text-xs ${
                            comp.responses > comparisons[idx - 1].responses
                              ? 'text-green-600'
                              : comp.responses < comparisons[idx - 1].responses
                              ? 'text-red-600'
                              : 'text-gray-500'
                          }`}>
                            {getDeltaPercentage(comp.responses, comparisons[idx - 1].responses)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Sentiment Score */}
              <tr>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  Sentiment Score
                </td>
                {comparisons.map((comp, idx) => (
                  <td key={idx} className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {comp.analytics?.sentimentScore?.toFixed(2) || 'N/A'}
                      </span>
                      {idx > 0 && comp.analytics?.sentimentScore && comparisons[idx - 1].analytics?.sentimentScore && (
                        <div className="flex items-center gap-1">
                          {getDeltaIcon(
                            comp.analytics.sentimentScore,
                            comparisons[idx - 1].analytics!.sentimentScore!
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Positive Sentiment */}
              <tr>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  Positive Antworten
                </td>
                {comparisons.map((comp, idx) => (
                  <td key={idx} className="px-4 py-3 text-center">
                    <span className="text-sm font-semibold text-green-600">
                      {comp.analytics?.sentimentDistribution?.positive || 0}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Negative Sentiment */}
              <tr>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  Negative Antworten
                </td>
                {comparisons.map((comp, idx) => (
                  <td key={idx} className="px-4 py-3 text-center">
                    <span className="text-sm font-semibold text-red-600">
                      {comp.analytics?.sentimentDistribution?.negative || 0}
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Best Practices */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          Best Practices aus dem Vergleich
        </h3>

        <ul className="space-y-2 text-sm text-blue-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span>
              Die Session mit den meisten positiven Antworten hatte{' '}
              <strong>
                {Math.max(...comparisons.map(c => c.analytics?.sentimentDistribution?.positive || 0))}
              </strong>{' '}
              positive Reaktionen
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span>
              Durchschnittliche Teilnehmerzahl:{' '}
              <strong>
                {Math.round(comparisons.reduce((sum, c) => sum + c.responses, 0) / comparisons.length)}
              </strong>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span>
              Überlege, welche Faktoren zum Erfolg der besten Session beigetragen haben
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SessionComparison;
