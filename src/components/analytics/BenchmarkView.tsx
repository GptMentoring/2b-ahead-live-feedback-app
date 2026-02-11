import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, Award, Target, AlertCircle } from 'lucide-react';
import type { SessionAnalytics } from '../../types';
import { dbService } from '../../services/dbService';

interface BenchmarkViewProps {
  sessionId: string;
  analytics: SessionAnalytics;
}

interface BenchmarkData {
  industryAverage: {
    responseRate: number;
    sentimentScore: number;
    positivePercentage: number;
  };
  sessionData: {
    responseRate: number;
    sentimentScore: number;
    positivePercentage: number;
  };
  percentiles: {
    responseRate: number;
    sentimentScore: number;
    positivePercentage: number;
  };
}

export const BenchmarkView: React.FC<BenchmarkViewProps> = ({
  sessionId,
  analytics
}) => {
  const [benchmarkData, setBenchmarkData] = useState<BenchmarkData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calculateBenchmarks = async () => {
      try {
        setLoading(true);

        // Get all sessions for comparison (in real app, would filter by category/industry)
        const allSessions = await dbService.getActiveSessions();
        const allAnalytics = await Promise.all(
          allSessions.map(s => dbService.getAnalytics(s.id))
        );

        const validAnalytics = allAnalytics.filter(a => a !== null) as SessionAnalytics[];

        if (validAnalytics.length === 0) {
          setBenchmarkData(null);
          return;
        }

        // Calculate industry averages
        const avgResponseRate = validAnalytics.reduce((sum, a) => sum + (a.responseRate || 0), 0) / validAnalytics.length;
        const avgSentimentScore = validAnalytics.reduce((sum, a) => sum + (a.sentimentScore || 0), 0) / validAnalytics.length;

        const avgPositivePercentage = validAnalytics.reduce((sum, a) => {
          const total = (a.sentimentDistribution?.positive || 0) +
                       (a.sentimentDistribution?.neutral || 0) +
                       (a.sentimentDistribution?.negative || 0);
          return sum + (total > 0 ? ((a.sentimentDistribution?.positive || 0) / total) * 100 : 0);
        }, 0) / validAnalytics.length;

        // Calculate session data
        const sessionResponseRate = analytics.responseRate || 0;
        const sessionSentimentScore = analytics.sentimentScore || 0;
        const sessionTotal = (analytics.sentimentDistribution?.positive || 0) +
                            (analytics.sentimentDistribution?.neutral || 0) +
                            (analytics.sentimentDistribution?.negative || 0);
        const sessionPositivePercentage = sessionTotal > 0
          ? ((analytics.sentimentDistribution?.positive || 0) / sessionTotal) * 100
          : 0;

        // Calculate percentiles (how many sessions this session beats)
        const responseRatePercentile = (validAnalytics.filter(a =>
          (a.responseRate || 0) <= sessionResponseRate
        ).length / validAnalytics.length) * 100;

        const sentimentScorePercentile = (validAnalytics.filter(a =>
          (a.sentimentScore || 0) <= sessionSentimentScore
        ).length / validAnalytics.length) * 100;

        const positivePercentiles = validAnalytics.map(a => {
          const total = (a.sentimentDistribution?.positive || 0) +
                       (a.sentimentDistribution?.neutral || 0) +
                       (a.sentimentDistribution?.negative || 0);
          return total > 0 ? ((a.sentimentDistribution?.positive || 0) / total) * 100 : 0;
        });
        const positivePercentile = (positivePercentiles.filter(p =>
          p <= sessionPositivePercentage
        ).length / positivePercentiles.length) * 100;

        setBenchmarkData({
          industryAverage: {
            responseRate: avgResponseRate,
            sentimentScore: avgSentimentScore,
            positivePercentage: avgPositivePercentage
          },
          sessionData: {
            responseRate: sessionResponseRate,
            sentimentScore: sessionSentimentScore,
            positivePercentage: sessionPositivePercentage
          },
          percentiles: {
            responseRate: responseRatePercentile,
            sentimentScore: sentimentScorePercentile,
            positivePercentage: positivePercentile
          }
        });
      } catch (err) {
        console.error('Error calculating benchmarks:', err);
        setBenchmarkData(null);
      } finally {
        setLoading(false);
      }
    };

    calculateBenchmarks();
  }, [sessionId, analytics]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Berechne Benchmarks...</p>
      </div>
    );
  }

  if (!benchmarkData) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-yellow-500" />
          <div>
            <h3 className="font-semibold text-yellow-900">Keine Benchmark-Daten verfügbar</h3>
            <p className="text-sm text-yellow-700 mt-1">
              Es werden mehr Sessions benötigt, um aussagekräftige Benchmarks zu erstellen.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const chartData = [
    {
      metric: 'Response Rate',
      'Deine Session': benchmarkData.sessionData.responseRate,
      'Durchschnitt': benchmarkData.industryAverage.responseRate
    },
    {
      metric: 'Sentiment Score',
      'Deine Session': (benchmarkData.sessionData.sentimentScore + 1) * 50, // Normalize to 0-100
      'Durchschnitt': (benchmarkData.industryAverage.sentimentScore + 1) * 50
    },
    {
      metric: 'Positive %',
      'Deine Session': benchmarkData.sessionData.positivePercentage,
      'Durchschnitt': benchmarkData.industryAverage.positivePercentage
    }
  ];

  const getPerformanceColor = (percentile: number) => {
    if (percentile >= 75) return 'text-green-600';
    if (percentile >= 50) return 'text-blue-600';
    if (percentile >= 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceLabel = (percentile: number) => {
    if (percentile >= 75) return 'Exzellent';
    if (percentile >= 50) return 'Gut';
    if (percentile >= 25) return 'Durchschnittlich';
    return 'Verbesserungsbedarf';
  };

  return (
    <div className="space-y-6">
      {/* Percentile Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-blue-500" />
            <h3 className="text-sm font-medium text-gray-600">Sentiment Score</h3>
          </div>
          <div className={`text-3xl font-bold ${getPerformanceColor(benchmarkData.percentiles.sentimentScore)}`}>
            {Math.round(benchmarkData.percentiles.sentimentScore)}%
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Besser als {Math.round(benchmarkData.percentiles.sentimentScore)}% der Sessions
          </p>
          <div className="mt-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              benchmarkData.percentiles.sentimentScore >= 75 ? 'bg-green-100 text-green-700' :
              benchmarkData.percentiles.sentimentScore >= 50 ? 'bg-blue-100 text-blue-700' :
              benchmarkData.percentiles.sentimentScore >= 25 ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {getPerformanceLabel(benchmarkData.percentiles.sentimentScore)}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <h3 className="text-sm font-medium text-gray-600">Positive Antworten</h3>
          </div>
          <div className={`text-3xl font-bold ${getPerformanceColor(benchmarkData.percentiles.positivePercentage)}`}>
            {Math.round(benchmarkData.percentiles.positivePercentage)}%
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Besser als {Math.round(benchmarkData.percentiles.positivePercentage)}% der Sessions
          </p>
          <div className="mt-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              benchmarkData.percentiles.positivePercentage >= 75 ? 'bg-green-100 text-green-700' :
              benchmarkData.percentiles.positivePercentage >= 50 ? 'bg-blue-100 text-blue-700' :
              benchmarkData.percentiles.positivePercentage >= 25 ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {getPerformanceLabel(benchmarkData.percentiles.positivePercentage)}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-yellow-500" />
            <h3 className="text-sm font-medium text-gray-600">Gesamt-Ranking</h3>
          </div>
          <div className={`text-3xl font-bold ${getPerformanceColor(
            (benchmarkData.percentiles.sentimentScore + benchmarkData.percentiles.positivePercentage) / 2
          )}`}>
            {Math.round((benchmarkData.percentiles.sentimentScore + benchmarkData.percentiles.positivePercentage) / 2)}%
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Durchschnittliche Performance
          </p>
          <div className="mt-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              ((benchmarkData.percentiles.sentimentScore + benchmarkData.percentiles.positivePercentage) / 2) >= 75
                ? 'bg-green-100 text-green-700' :
              ((benchmarkData.percentiles.sentimentScore + benchmarkData.percentiles.positivePercentage) / 2) >= 50
                ? 'bg-blue-100 text-blue-700' :
              ((benchmarkData.percentiles.sentimentScore + benchmarkData.percentiles.positivePercentage) / 2) >= 25
                ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {getPerformanceLabel((benchmarkData.percentiles.sentimentScore + benchmarkData.percentiles.positivePercentage) / 2)}
            </span>
          </div>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Vergleich mit Durchschnitt
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="metric" />
            <YAxis />
            <Tooltip />
            <Legend />
            <ReferenceLine y={50} stroke="#94a3b8" strokeDasharray="3 3" label="50%" />
            <Bar dataKey="Deine Session" fill="#3b82f6" />
            <Bar dataKey="Durchschnitt" fill="#94a3b8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Improvement Suggestions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Verbesserungsvorschläge
        </h3>

        <div className="space-y-3">
          {benchmarkData.percentiles.sentimentScore < 50 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-yellow-900">Sentiment Score verbessern</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Dein Sentiment Score liegt unter dem Durchschnitt. Fokussiere dich auf positive Interaktionen
                    und stelle sicher, dass die Teilnehmer sich wohl fühlen.
                  </p>
                </div>
              </div>
            </div>
          )}

          {benchmarkData.percentiles.positivePercentage < 50 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-yellow-900">Mehr positive Reaktionen fördern</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Der Anteil positiver Antworten liegt unter dem Durchschnitt. Überlege, wie du die Session
                    interaktiver und engagierender gestalten kannst.
                  </p>
                </div>
              </div>
            </div>
          )}

          {benchmarkData.percentiles.sentimentScore >= 75 && benchmarkData.percentiles.positivePercentage >= 75 && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-green-900">Exzellente Performance!</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Deine Session liegt deutlich über dem Durchschnitt. Dokumentiere, was besonders gut funktioniert hat,
                    um diese Best Practices in zukünftigen Sessions anzuwenden.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BenchmarkView;
