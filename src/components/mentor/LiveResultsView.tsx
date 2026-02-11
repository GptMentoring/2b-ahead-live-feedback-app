import { useState, useEffect } from 'react';
import { MentorSession, Response, Question, NPSBreakdown, ChartDataPoint } from '../../types/index';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface LiveResultsViewProps {
  session: MentorSession;
}

export default function LiveResultsView({ session }: LiveResultsViewProps) {
  const [responses, setResponses] = useState<Response[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Mock data - replace with Firebase real-time updates
  useEffect(() => {
    loadResponses();

    if (autoRefresh && session.status === 'active') {
      const interval = setInterval(() => {
        loadResponses();
      }, 5000); // Refresh every 5 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh, session.status]);

  const loadResponses = async () => {
    setLoading(true);
    try {
      // TODO: Fetch from Firebase
      // const responsesData = await getSessionResponses(session.id);
      // setResponses(responsesData);

      // Mock data for now
      const mockResponses: Response[] = [];
      setResponses(mockResponses);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error loading responses:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMultipleChoiceData = (question: Question): ChartDataPoint[] => {
    const answers = responses.flatMap(r =>
      r.answers.filter(a => a.questionId === question.id)
    );

    const counts: Record<string, number> = {};
    question.options?.forEach(opt => {
      counts[opt] = 0;
    });

    answers.forEach(answer => {
      if (typeof answer.value === 'string' && counts[answer.value] !== undefined) {
        counts[answer.value]++;
      }
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      percentage: responses.length > 0 ? Math.round((value / responses.length) * 100) : 0
    }));
  };

  const calculateScaleData = (question: Question): ChartDataPoint[] => {
    const answers = responses.flatMap(r =>
      r.answers.filter(a => a.questionId === question.id)
    );

    const counts: Record<number, number> = {};
    const min = question.scaleMin || 1;
    const max = question.scaleMax || 5;

    for (let i = min; i <= max; i++) {
      counts[i] = 0;
    }

    answers.forEach(answer => {
      if (typeof answer.value === 'number' && counts[answer.value] !== undefined) {
        counts[answer.value]++;
      }
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value
    }));
  };

  const calculateNPSData = (question: Question): NPSBreakdown => {
    const answers = responses.flatMap(r =>
      r.answers.filter(a => a.questionId === question.id)
    );

    let promoters = 0;
    let passives = 0;
    let detractors = 0;

    answers.forEach(answer => {
      if (typeof answer.value === 'number') {
        if (answer.value >= 9) promoters++;
        else if (answer.value >= 7) passives++;
        else detractors++;
      }
    });

    const total = answers.length;
    const score = total > 0
      ? Math.round(((promoters - detractors) / total) * 100)
      : 0;

    return { promoters, passives, detractors, score };
  };

  const calculateEmojiData = (question: Question): ChartDataPoint[] => {
    const answers = responses.flatMap(r =>
      r.answers.filter(a => a.questionId === question.id)
    );

    const counts: Record<string, number> = {};
    question.emojiSet?.forEach(emoji => {
      counts[emoji] = 0;
    });

    answers.forEach(answer => {
      if (typeof answer.value === 'string' && counts[answer.value] !== undefined) {
        counts[answer.value]++;
      }
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value
    }));
  };

  const getTextAnswers = (question: Question): string[] => {
    return responses
      .flatMap(r => r.answers.filter(a => a.questionId === question.id))
      .map(a => a.value as string)
      .filter(Boolean);
  };

  const calculateAverage = (question: Question): number => {
    const answers = responses.flatMap(r =>
      r.answers.filter(a => a.questionId === question.id)
    );

    const numericAnswers = answers
      .map(a => a.value)
      .filter(v => typeof v === 'number') as number[];

    if (numericAnswers.length === 0) return 0;

    const sum = numericAnswers.reduce((acc, val) => acc + val, 0);
    return Math.round((sum / numericAnswers.length) * 10) / 10;
  };

  const getResponseCount = (questionId: string): number => {
    return responses.filter(r =>
      r.answers.some(a => a.questionId === questionId)
    ).length;
  };

  const renderQuestionResults = (question: Question) => {
    const responseCount = getResponseCount(question.id);
    const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

    return (
      <div key={question.id} className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">{question.question}</h3>
            <div className="flex gap-2">
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                {question.type}
              </span>
              <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                {responseCount} Antworten
              </span>
            </div>
          </div>
        </div>

        {responseCount === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Noch keine Antworten vorhanden
          </div>
        ) : (
          <>
            {question.type === 'multiple_choice' && (
              <div className="mt-4">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={calculateMultipleChoiceData(question)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {calculateMultipleChoiceData(question).map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm text-gray-700">{item.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12 text-right">
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {question.type === 'scale' && (
              <div className="mt-4">
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-blue-600">
                    {calculateAverage(question)}
                  </div>
                  <div className="text-sm text-gray-500">Durchschnitt</div>
                </div>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={calculateScaleData(question)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {question.type === 'nps' && (
              <div className="mt-4">
                {(() => {
                  const npsData = calculateNPSData(question);
                  return (
                    <>
                      <div className="text-center mb-6">
                        <div className="text-5xl font-bold text-blue-600">
                          {npsData.score}
                        </div>
                        <div className="text-sm text-gray-500">NPS Score</div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">
                            {npsData.promoters}
                          </div>
                          <div className="text-sm text-gray-600">Promoters (9-10)</div>
                        </div>
                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                          <div className="text-2xl font-bold text-yellow-600">
                            {npsData.passives}
                          </div>
                          <div className="text-sm text-gray-600">Passives (7-8)</div>
                        </div>
                        <div className="text-center p-4 bg-red-50 rounded-lg">
                          <div className="text-2xl font-bold text-red-600">
                            {npsData.detractors}
                          </div>
                          <div className="text-sm text-gray-600">Detractors (0-6)</div>
                        </div>
                      </div>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Promoters', value: npsData.promoters },
                              { name: 'Passives', value: npsData.passives },
                              { name: 'Detractors', value: npsData.detractors }
                            ]}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            <Cell fill="#10B981" />
                            <Cell fill="#F59E0B" />
                            <Cell fill="#EF4444" />
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </>
                  );
                })()}
              </div>
            )}

            {question.type === 'emoji_rating' && (
              <div className="mt-4">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={calculateEmojiData(question)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#EC4899" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {question.type === 'text' && (
              <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
                {getTextAnswers(question).length === 0 ? (
                  <p className="text-center text-gray-500 py-4">
                    Noch keine Textantworten
                  </p>
                ) : (
                  getTextAnswers(question).map((answer, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-700">{answer}</p>
                      {question.aiAnalysis && (
                        <div className="mt-2 flex gap-2">
                          <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded">
                            KI-Analyse verfügbar
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {question.type === 'ranking' && (
              <div className="mt-4">
                <p className="text-sm text-gray-500 text-center py-4">
                  Ranking-Auswertung in Entwicklung
                </p>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    alert('Export-Funktion wird implementiert');
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">Live Ergebnisse</h2>
            <p className="text-blue-100">
              Letztes Update: {lastUpdate.toLocaleTimeString('de-DE')}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadResponses}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 border border-white/30 rounded-lg transition-colors"
            >
              🔄 Aktualisieren
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
            >
              📥 Export
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-3xl font-bold">{responses.length}</div>
            <div className="text-blue-100 text-sm">Antworten gesamt</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-3xl font-bold">{session.questions.length}</div>
            <div className="text-blue-100 text-sm">Fragen</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-3xl font-bold">
              {responses.length > 0
                ? Math.round((responses.length / (session.settings.maxResponses || 100)) * 100)
                : 0}%
            </div>
            <div className="text-blue-100 text-sm">Teilnahmequote</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-3xl font-bold">
              {session.status === 'active' ? '🟢' : '⚫'}
            </div>
            <div className="text-blue-100 text-sm">
              {session.status === 'active' ? 'Live' : 'Beendet'}
            </div>
          </div>
        </div>
      </div>

      {/* Auto-refresh toggle */}
      {session.status === 'active' && (
        <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 p-4">
          <input
            type="checkbox"
            id="autoRefresh"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="autoRefresh" className="text-sm text-gray-700">
            Automatische Aktualisierung (alle 5 Sekunden)
          </label>
        </div>
      )}

      {/* Question Results */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-500">Lade Ergebnisse...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {session.questions.map(renderQuestionResults)}
        </div>
      )}

      {/* No responses message */}
      {!loading && responses.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <p className="text-yellow-800 font-medium mb-2">
            Noch keine Antworten eingegangen
          </p>
          <p className="text-yellow-600 text-sm">
            Teilen Sie den Access Code oder QR Code mit Ihren Teilnehmern, um Feedback zu erhalten.
          </p>
        </div>
      )}
    </div>
  );
}
