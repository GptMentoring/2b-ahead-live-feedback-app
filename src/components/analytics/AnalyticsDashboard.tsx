import React, { useState } from 'react';
import { BarChart3, TrendingUp, Users, Zap, Target, FileSearch, Activity } from 'lucide-react';
import AIInsightsDashboard from './AIInsightsDashboard';
import SessionComparison from './SessionComparison';
import BenchmarkView from './BenchmarkView';
import TrendAnalysis from './TrendAnalysis';
import ResponseAnalyzer from './ResponseAnalyzer';
import LiveAnalytics from './LiveAnalytics';
import { useAnalytics } from './hooks/useAnalytics';

interface AnalyticsDashboardProps {
  sessionId: string;
  mentorId: string;
  mode?: 'live' | 'post-session' | 'overview';
  comparisonSessionIds?: string[];
}

type ViewType = 'ai-insights' | 'live' | 'comparison' | 'benchmark' | 'trend' | 'responses';

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  sessionId,
  mentorId,
  mode = 'overview',
  comparisonSessionIds = []
}) => {
  const [activeView, setActiveView] = useState<ViewType>(() => {
    if (mode === 'live') return 'live';
    if (mode === 'post-session') return 'ai-insights';
    return 'ai-insights';
  });

  const {
    analytics,
    responses,
    session,
    loading,
    error
  } = useAnalytics(sessionId, {
    autoRefresh: mode === 'live',
    refreshInterval: mode === 'live' ? 10000 : 60000
  });

  const views = [
    {
      id: 'ai-insights' as ViewType,
      label: 'KI-Insights',
      icon: Zap,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      description: 'KI-generierte Erkenntnisse und Empfehlungen'
    },
    {
      id: 'live' as ViewType,
      label: 'Live-Analytics',
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Echtzeit-Metriken und Response-Tracking',
      hideInPostSession: true
    },
    {
      id: 'comparison' as ViewType,
      label: 'Vergleich',
      icon: BarChart3,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Sessions nebeneinander vergleichen'
    },
    {
      id: 'benchmark' as ViewType,
      label: 'Benchmark',
      icon: Target,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      description: 'Vergleich mit Durchschnittswerten'
    },
    {
      id: 'trend' as ViewType,
      label: 'Trends',
      icon: TrendingUp,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
      description: 'Langfristige Entwicklung analysieren'
    },
    {
      id: 'responses' as ViewType,
      label: 'Antwort-Analyse',
      icon: FileSearch,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      description: 'Detaillierte Text-Analyse und Export'
    }
  ].filter(view => !(mode === 'post-session' && view.hideInPostSession));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Analytics werden geladen...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto mt-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-red-900 mb-2">Fehler beim Laden</h3>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
              {session && (
                <p className="text-gray-600 mt-1">
                  {session.title} • {responses.length} Antworten
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {mode === 'live' && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium">Live</span>
                </div>
              )}
              <span className="text-sm text-gray-500">
                {mode === 'live' ? 'Live-Modus' :
                 mode === 'post-session' ? 'Post-Session' :
                 'Übersicht'}
              </span>
            </div>
          </div>

          {/* View Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {views.map(view => {
              const Icon = view.icon;
              const isActive = activeView === view.id;

              return (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? `${view.bgColor} ${view.color} shadow-sm`
                      : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{view.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* View Description */}
        <div className="mb-6">
          {views.find(v => v.id === activeView) && (
            <p className="text-gray-600">
              {views.find(v => v.id === activeView)?.description}
            </p>
          )}
        </div>

        {/* Active View Content */}
        {activeView === 'ai-insights' && (
          <AIInsightsDashboard
            sessionId={sessionId}
            autoRefresh={mode === 'live'}
            refreshInterval={30000}
          />
        )}

        {activeView === 'live' && (
          <LiveAnalytics
            sessionId={sessionId}
            updateInterval={5000}
            showRealTimeChart={true}
          />
        )}

        {activeView === 'comparison' && (
          <>
            {comparisonSessionIds.length > 0 ? (
              <SessionComparison
                sessionIds={[sessionId, ...comparisonSessionIds]}
                maxSessions={4}
              />
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                <Users className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                  Keine Vergleichs-Sessions ausgewählt
                </h3>
                <p className="text-yellow-700">
                  Füge weitere Sessions hinzu, um einen Vergleich zu erstellen.
                </p>
              </div>
            )}
          </>
        )}

        {activeView === 'benchmark' && analytics && (
          <BenchmarkView
            sessionId={sessionId}
            analytics={analytics}
          />
        )}

        {activeView === 'trend' && (
          <TrendAnalysis
            mentorId={mentorId}
            timeRange="month"
          />
        )}

        {activeView === 'responses' && session && (
          <ResponseAnalyzer
            responses={responses}
            questions={session.questions}
            sessionTitle={session.title}
          />
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
