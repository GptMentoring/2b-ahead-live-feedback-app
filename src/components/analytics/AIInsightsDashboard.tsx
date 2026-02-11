import React, { useState } from 'react';
import { RefreshCw, Sparkles, TrendingUp, AlertTriangle, Tag, Loader2 } from 'lucide-react';
import { useAnalytics } from './hooks/useAnalytics';
import SentimentChart from './SentimentChart';
import InsightsCard from './InsightsCard';
import RecommendationsPanel from './RecommendationsPanel';

interface AIInsightsDashboardProps {
  sessionId: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export const AIInsightsDashboard: React.FC<AIInsightsDashboardProps> = ({
  sessionId,
  autoRefresh = false,
  refreshInterval = 30000
}) => {
  const {
    analytics,
    responses,
    session,
    loading,
    error,
    isRefreshing,
    refreshAnalytics
  } = useAnalytics(sessionId, { autoRefresh, refreshInterval });

  const [activeTab, setActiveTab] = useState<'insights' | 'sentiment' | 'themes' | 'recommendations'>('insights');

  const handleRefresh = async () => {
    await refreshAnalytics();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
          <p className="text-gray-600">Analytics werden geladen...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-500" />
          <div>
            <h3 className="text-lg font-semibold text-red-900">Fehler beim Laden</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Erneut versuchen
        </button>
      </div>
    );
  }

  if (!analytics || !session) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-yellow-500" />
          <div>
            <h3 className="text-lg font-semibold text-yellow-900">Noch keine Analytics verfügbar</h3>
            <p className="text-sm text-yellow-700 mt-1">
              Sobald erste Antworten eingehen, werden hier KI-gestützte Insights angezeigt.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-500" />
              KI-Analytics Dashboard
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Basierend auf {responses.length} Antworten •
              Zuletzt aktualisiert: {new Date(analytics.updatedAt).toLocaleString('de-DE')}
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Wird aktualisiert...' : 'Aktualisieren'}
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mt-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'insights'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Key Insights
          </button>
          <button
            onClick={() => setActiveTab('sentiment')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'sentiment'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Sentiment
          </button>
          <button
            onClick={() => setActiveTab('themes')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'themes'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Themen & Concerns
          </button>
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'recommendations'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Empfehlungen
          </button>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              Key Insights
            </h3>

            {analytics.keyInsights.length > 0 ? (
              <div className="space-y-3">
                {analytics.keyInsights.map((insight, index) => (
                  <InsightsCard
                    key={index}
                    insight={insight}
                    priority={index === 0 ? 'high' : index < 3 ? 'medium' : 'low'}
                    type="neutral"
                    showAIBadge={true}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Insights verfügbar</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'sentiment' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Sentiment-Analyse
          </h3>

          {analytics.sentimentDistribution ? (
            <>
              <SentimentChart
                distribution={analytics.sentimentDistribution}
                chartType="pie"
                showPercentages={true}
              />

              {analytics.sentimentScore !== undefined && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-1">Durchschnittlicher Sentiment Score</div>
                    <div className={`text-3xl font-bold ${
                      analytics.sentimentScore > 0.3 ? 'text-green-500' :
                      analytics.sentimentScore < -0.3 ? 'text-red-500' :
                      'text-gray-500'
                    }`}>
                      {analytics.sentimentScore.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">(-1.0 bis +1.0)</div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-gray-500 text-center py-8">Keine Sentiment-Daten verfügbar</p>
          )}
        </div>
      )}

      {activeTab === 'themes' && (
        <div className="space-y-6">
          {/* Common Themes */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Tag className="w-5 h-5 text-blue-500" />
              Häufige Themen
            </h3>

            {analytics.commonThemes && analytics.commonThemes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analytics.commonThemes.map((theme, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-700 border border-blue-200"
                  >
                    {theme}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Themen identifiziert</p>
            )}
          </div>

          {/* Top Concerns */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Top Concerns
            </h3>

            {analytics.topConcerns && analytics.topConcerns.length > 0 ? (
              <div className="space-y-3">
                {analytics.topConcerns.map((concern, index) => (
                  <InsightsCard
                    key={index}
                    insight={concern}
                    priority="high"
                    type="negative"
                    showAIBadge={true}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Keine Concerns identifiziert</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            KI-Empfehlungen
          </h3>

          {analytics.recommendations && analytics.recommendations.length > 0 ? (
            <RecommendationsPanel recommendations={analytics.recommendations} />
          ) : (
            <p className="text-gray-500 text-center py-8">Keine Empfehlungen verfügbar</p>
          )}
        </div>
      )}
    </div>
  );
};

export default AIInsightsDashboard;
