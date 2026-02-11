import React, { useState, useEffect, useMemo } from 'react';
import {
  // LineChart, // unused
  // Line, // unused
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Card, CardHeader, CardBody } from '../shared/Card';
import { Button } from '../shared/Button';
import { Loader } from '../shared/Loader';
import { dbService } from '../../services/dbService';
// import { aiService } from '../../services/aiService'; // unused
import type { MentorSession, Response, SessionAnalytics, Mentor } from '../../types';

interface SessionComparison {
  session: MentorSession;
  analytics: SessionAnalytics | null;
  responses: Response[];
}

interface BenchmarkData {
  metric: string;
  value: number;
  benchmark: number;
}

export const AnalyticsDashboard: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [selectedSessions, setSelectedSessions] = useState<string[]>([]);
  const [comparisons, setComparisons] = useState<SessionComparison[]>([]);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [mentors, setMentors] = useState<Mentor[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const allMentors = await dbService.getAllMentors();
      setMentors(allMentors);

      const allSessionsArrays = await Promise.all(
        allMentors.map(mentor => dbService.getMentorSessions(mentor.id))
      );
      const allSessions = allSessionsArrays.flat();

      // Only show ended sessions for analytics
      const endedSessions = allSessions.filter(s => s.status === 'ended');
      setSessions(endedSessions);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSessionSelect = (sessionId: string) => {
    setSelectedSessions(prev => {
      if (prev.includes(sessionId)) {
        return prev.filter(id => id !== sessionId);
      } else {
        return [...prev, sessionId];
      }
    });
  };

  const loadComparisons = async () => {
    if (selectedSessions.length === 0) return;

    setIsLoading(true);
    try {
      const comparisonsData = await Promise.all(
        selectedSessions.map(async (sessionId) => {
          const session = sessions.find(s => s.id === sessionId);
          if (!session) return null;

          const [analytics, responses] = await Promise.all([
            dbService.getAnalytics(sessionId),
            dbService.getSessionResponses(sessionId)
          ]);

          return {
            session,
            analytics,
            responses
          };
        })
      );

      setComparisons(comparisonsData.filter(c => c !== null) as SessionComparison[]);
    } catch (error) {
      console.error('Error loading comparisons:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSessions.length > 0) {
      loadComparisons();
    } else {
      setComparisons([]);
    }
  }, [selectedSessions]);

  const responseComparisonData = useMemo(() => {
    return comparisons.map(comp => ({
      name: comp.session.title.length > 20
        ? comp.session.title.substring(0, 20) + '...'
        : comp.session.title,
      responses: comp.responses.length,
      questions: comp.session.questions.length
    }));
  }, [comparisons]);

  const sentimentComparisonData = useMemo(() => {
    return comparisons.map(comp => ({
      name: comp.session.title.length > 20
        ? comp.session.title.substring(0, 20) + '...'
        : comp.session.title,
      sentiment: comp.analytics?.sentimentScore || 0,
      positive: comp.analytics?.sentimentDistribution?.positive || 0,
      neutral: comp.analytics?.sentimentDistribution?.neutral || 0,
      negative: comp.analytics?.sentimentDistribution?.negative || 0
    }));
  }, [comparisons]);

  const benchmarkData: BenchmarkData[] = useMemo(() => {
    if (comparisons.length === 0) return [];

    const avgResponses = comparisons.reduce((sum, c) => sum + c.responses.length, 0) / comparisons.length;
    const avgSentiment = comparisons.reduce((sum, c) => sum + (c.analytics?.sentimentScore || 0), 0) / comparisons.length;
    const avgCompletion = comparisons.reduce((sum, c) => sum + (c.analytics?.completionRate || 0), 0) / comparisons.length;

    return [
      {
        metric: 'Avg Responses',
        value: avgResponses,
        benchmark: 15 // Industry benchmark
      },
      {
        metric: 'Avg Sentiment',
        value: avgSentiment,
        benchmark: 0.5
      },
      {
        metric: 'Completion Rate',
        value: avgCompletion * 100,
        benchmark: 75
      }
    ];
  }, [comparisons]);

  const radarData = useMemo(() => {
    if (comparisons.length === 0) return [];

    const metrics = ['Responses', 'Sentiment', 'Completion', 'Questions', 'Engagement'];

    return metrics.map(metric => {
      const dataPoint: any = { metric };

      comparisons.forEach((comp, index) => {
        let value = 0;
        switch (metric) {
          case 'Responses':
            value = comp.responses.length;
            break;
          case 'Sentiment':
            value = (comp.analytics?.sentimentScore || 0) * 10;
            break;
          case 'Completion':
            value = (comp.analytics?.completionRate || 0) * 100;
            break;
          case 'Questions':
            value = comp.session.questions.length;
            break;
          case 'Engagement':
            value = comp.responses.length > 0
              ? (comp.responses.length / comp.session.questions.length) * 10
              : 0;
            break;
        }
        dataPoint[`session${index + 1}`] = value;
      });

      return dataPoint;
    });
  }, [comparisons]);

  const exportToPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      // This would integrate with pdfService
      alert('PDF Export-Funktion wird implementiert mit pdfService');
      // const pdf = await pdfService.generateAnalyticsReport(comparisons);
      // pdf.download('analytics-report.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Fehler beim Erstellen des PDF');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const getMentorName = (mentorId: string) => {
    return mentors.find(m => m.id === mentorId)?.name || 'Unbekannt';
  };

  if (isLoading && comparisons.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8 pb-32">
      {/* Header */}
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <span className="text-[11px] font-black text-[#64162D] uppercase tracking-[0.4em] mb-2 block">
            Analytics Dashboard
          </span>
          <h1 className="text-5xl font-black tracking-tight text-gray-900">
            Multi-Session Analytics
          </h1>
        </div>
        <div className="flex gap-3">
          <Button onClick={fetchData} variant="secondary" size="md">
            Aktualisieren
          </Button>
          {comparisons.length > 0 && (
            <Button
              onClick={exportToPDF}
              variant="primary"
              size="md"
              disabled={isGeneratingPDF}
            >
              {isGeneratingPDF ? 'Generiere PDF...' : 'Export PDF'}
            </Button>
          )}
        </div>
      </header>

      {/* Session Selection */}
      <Card className="mb-8">
        <CardHeader>
          <h2 className="text-2xl font-black text-gray-900">
            Sessions auswählen
          </h2>
          <p className="text-sm text-gray-500 font-bold mt-1">
            Wählen Sie bis zu 5 Sessions zum Vergleichen aus
          </p>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.length === 0 ? (
              <p className="col-span-full text-center text-gray-400 py-8">
                Keine beendeten Sessions verfügbar
              </p>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleSessionSelect(session.id)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedSessions.includes(session.id)
                      ? 'border-[#64162D] bg-[#64162D]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedSessions.includes(session.id)}
                      onChange={() => {}}
                      className="mt-1 w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
                      disabled={
                        !selectedSessions.includes(session.id) &&
                        selectedSessions.length >= 5
                      }
                    />
                    <div className="flex-1">
                      <p className="font-black text-gray-900">
                        {session.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {getMentorName(session.mentorId)} ·{' '}
                        {new Date(session.createdAt).toLocaleDateString('de-DE')}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          {selectedSessions.length > 0 && (
            <div className="mt-6 flex items-center justify-between p-4 bg-amber-50 rounded-2xl">
              <p className="font-bold text-gray-900">
                {selectedSessions.length} Session(s) ausgewählt
              </p>
              <Button
                onClick={() => setSelectedSessions([])}
                variant="secondary"
                size="sm"
              >
                Alle abwählen
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Analytics Content */}
      {comparisons.length > 0 && (
        <>
          {/* Comparison Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
                Total Responses
              </p>
              <p className="text-4xl font-black text-[#64162D]">
                {comparisons.reduce((sum, c) => sum + c.responses.length, 0)}
              </p>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
                Avg Sentiment
              </p>
              <p className="text-4xl font-black text-[#64162D]">
                {(
                  comparisons.reduce(
                    (sum, c) => sum + (c.analytics?.sentimentScore || 0),
                    0
                  ) / comparisons.length
                ).toFixed(2)}
              </p>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
                Total Questions
              </p>
              <p className="text-4xl font-black text-[#64162D]">
                {comparisons.reduce((sum, c) => sum + c.session.questions.length, 0)}
              </p>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Response Comparison */}
            <Card>
              <CardHeader>
                <h3 className="text-xl font-black text-gray-900">
                  Response Vergleich
                </h3>
              </CardHeader>
              <CardBody>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={responseComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="name"
                      stroke="#999"
                      style={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <YAxis
                      stroke="#999"
                      style={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: '2px solid #f0f0f0',
                        fontWeight: 'bold'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="responses" fill="#64162D" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="questions" fill="#FFB4D1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardBody>
            </Card>

            {/* Sentiment Comparison */}
            <Card>
              <CardHeader>
                <h3 className="text-xl font-black text-gray-900">
                  Sentiment Vergleich
                </h3>
              </CardHeader>
              <CardBody>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={sentimentComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="name"
                      stroke="#999"
                      style={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <YAxis
                      stroke="#999"
                      style={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: '2px solid #f0f0f0',
                        fontWeight: 'bold'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="positive" stackId="a" fill="#10B981" />
                    <Bar dataKey="neutral" stackId="a" fill="#6B7280" />
                    <Bar dataKey="negative" stackId="a" fill="#EF4444" />
                  </BarChart>
                </ResponsiveContainer>
              </CardBody>
            </Card>
          </div>

          {/* Radar Chart */}
          {comparisons.length <= 3 && (
            <Card className="mb-8">
              <CardHeader>
                <h3 className="text-xl font-black text-gray-900">
                  Multi-Dimensional Vergleich
                </h3>
              </CardHeader>
              <CardBody>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#f0f0f0" />
                    <PolarAngleAxis
                      dataKey="metric"
                      style={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <PolarRadiusAxis />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: '2px solid #f0f0f0',
                        fontWeight: 'bold'
                      }}
                    />
                    <Legend />
                    {comparisons.map((_, index) => (
                      <Radar
                        key={index}
                        name={comparisons[index].session.title}
                        dataKey={`session${index + 1}`}
                        stroke={['#64162D', '#A02649', '#E53E6D'][index]}
                        fill={['#64162D', '#A02649', '#E53E6D'][index]}
                        fillOpacity={0.3}
                      />
                    ))}
                  </RadarChart>
                </ResponsiveContainer>
              </CardBody>
            </Card>
          )}

          {/* Benchmark Data */}
          <Card className="mb-8">
            <CardHeader>
              <h3 className="text-xl font-black text-gray-900">
                Benchmark Vergleich
              </h3>
              <p className="text-sm text-gray-500 font-bold mt-1">
                Ihre Performance vs. Industry Standards
              </p>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={benchmarkData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="metric"
                    stroke="#999"
                    style={{ fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <YAxis
                    stroke="#999"
                    style={{ fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '16px',
                      border: '2px solid #f0f0f0',
                      fontWeight: 'bold'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="value" fill="#64162D" name="Ihre Daten" radius={[8, 8, 0, 0]} />
                  <Bar
                    dataKey="benchmark"
                    fill="#10B981"
                    name="Benchmark"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          {/* Session Details */}
          <Card>
            <CardHeader>
              <h3 className="text-xl font-black text-gray-900">
                Session Details
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-6">
                {comparisons.map((comp, /* index */) => (
                  <div
                    key={comp.session.id}
                    className="p-6 bg-gray-50 rounded-2xl"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-lg font-black text-gray-900">
                          {comp.session.title}
                        </h4>
                        <p className="text-sm text-gray-500 font-bold">
                          {getMentorName(comp.session.mentorId)} ·{' '}
                          {new Date(comp.session.createdAt).toLocaleDateString('de-DE')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-[#64162D]">
                          {comp.responses.length}
                        </p>
                        <p className="text-xs text-gray-500 font-bold">
                          Responses
                        </p>
                      </div>
                    </div>

                    {comp.analytics && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs font-bold text-gray-500 uppercase">
                            Sentiment Score
                          </p>
                          <p className="text-xl font-black text-gray-900">
                            {comp.analytics.sentimentScore?.toFixed(2) || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-500 uppercase">
                            Positive
                          </p>
                          <p className="text-xl font-black text-green-600">
                            {comp.analytics.sentimentDistribution?.positive || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-500 uppercase">
                            Neutral
                          </p>
                          <p className="text-xl font-black text-gray-600">
                            {comp.analytics.sentimentDistribution?.neutral || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-500 uppercase">
                            Negative
                          </p>
                          <p className="text-xl font-black text-red-600">
                            {comp.analytics.sentimentDistribution?.negative || 0}
                          </p>
                        </div>
                      </div>
                    )}

                    {comp.analytics?.keyInsights &&
                      comp.analytics.keyInsights.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm font-bold text-gray-700 mb-2">
                            Key Insights:
                          </p>
                          <ul className="space-y-1">
                            {comp.analytics.keyInsights.slice(0, 3).map((insight, i) => (
                              <li key={i} className="text-sm text-gray-600">
                                • {insight}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
