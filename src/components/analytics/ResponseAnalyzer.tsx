import React, { useState, useEffect } from 'react';
import { Download, Filter, Search, Tag, FileText, Loader2 } from 'lucide-react';
import type { Response, Question } from '../../types';
import { aiService } from '../../services/aiService';

interface ResponseAnalyzerProps {
  responses: Response[];
  questions: Question[];
  sessionTitle: string;
}

interface KeywordAnalysis {
  keyword: string;
  count: number;
  sentiment: 'positive' | 'neutral' | 'negative';
}

interface CategoryCluster {
  category: string;
  responses: string[];
  count: number;
}

export const ResponseAnalyzer: React.FC<ResponseAnalyzerProps> = ({
  responses,
  questions,
  sessionTitle
}) => {
  const [selectedQuestion, setSelectedQuestion] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [keywords, setKeywords] = useState<KeywordAnalysis[]>([]);
  const [categories, setCategories] = useState<CategoryCluster[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [filteredResponses, setFilteredResponses] = useState<Response[]>(responses);

  // Extract text answers
  const getTextAnswers = (questionId?: string): string[] => {
    const answers: string[] = [];

    responses.forEach(response => {
      response.answers.forEach(answer => {
        if (questionId && answer.questionId !== questionId) return;
        if (typeof answer.value === 'string' && answer.value.length > 10) {
          answers.push(answer.value);
        }
      });
    });

    return answers;
  };

  // Perform deep analysis
  const performAnalysis = async () => {
    try {
      setAnalyzing(true);

      const textAnswers = getTextAnswers(selectedQuestion === 'all' ? undefined : selectedQuestion);

      if (textAnswers.length === 0) {
        setKeywords([]);
        setCategories([]);
        return;
      }

      // Analyze texts with AI
      const analyses = await aiService.analyzeBatchTexts(textAnswers);

      // Extract keywords
      const keywordMap = new Map<string, { count: number; sentiments: string[] }>();

      analyses.forEach(analysis => {
        analysis.keywords.forEach(keyword => {
          const existing = keywordMap.get(keyword.toLowerCase());
          if (existing) {
            existing.count++;
            existing.sentiments.push(analysis.sentiment);
          } else {
            keywordMap.set(keyword.toLowerCase(), {
              count: 1,
              sentiments: [analysis.sentiment]
            });
          }
        });
      });

      // Convert to keyword analysis
      const keywordAnalysis: KeywordAnalysis[] = Array.from(keywordMap.entries())
        .map(([keyword, data]) => {
          // Determine overall sentiment
          const posCount = data.sentiments.filter(s => s === 'positive').length;
          const negCount = data.sentiments.filter(s => s === 'negative').length;
          const sentiment = posCount > negCount ? 'positive' :
                           negCount > posCount ? 'negative' :
                           'neutral';

          return {
            keyword,
            count: data.count,
            sentiment: sentiment as 'positive' | 'neutral' | 'negative'
          };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 20); // Top 20 keywords

      setKeywords(keywordAnalysis);

      // Cluster by category
      const categoryMap = new Map<string, string[]>();

      analyses.forEach(analysis => {
        if (analysis.category) {
          const existing = categoryMap.get(analysis.category);
          if (existing) {
            existing.push(analysis.text);
          } else {
            categoryMap.set(analysis.category, [analysis.text]);
          }
        }
      });

      const categoryClusters: CategoryCluster[] = Array.from(categoryMap.entries())
        .map(([category, responseTexts]) => ({
          category,
          responses: responseTexts,
          count: responseTexts.length
        }))
        .sort((a, b) => b.count - a.count);

      setCategories(categoryClusters);
    } catch (err) {
      console.error('Error analyzing responses:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Filter responses by search term
  useEffect(() => {
    if (!searchTerm) {
      setFilteredResponses(responses);
      return;
    }

    const filtered = responses.filter(response => {
      return response.answers.some(answer => {
        if (typeof answer.value === 'string') {
          return answer.value.toLowerCase().includes(searchTerm.toLowerCase());
        }
        return false;
      });
    });

    setFilteredResponses(filtered);
  }, [searchTerm, responses]);

  // Export as report
  const exportReport = () => {
    const report = {
      session: sessionTitle,
      exportedAt: new Date().toLocaleString('de-DE'),
      totalResponses: responses.length,
      keywords: keywords,
      categories: categories,
      responses: filteredResponses.map(r => ({
        participantEmail: r.participantEmail || 'Anonym',
        submittedAt: new Date(r.submittedAt).toLocaleString('de-DE'),
        answers: r.answers.map(a => {
          const question = questions.find(q => q.id === a.questionId);
          return {
            question: question?.question || 'Unbekannt',
            answer: a.value
          };
        })
      }))
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sessionTitle.replace(/\s+/g, '_')}_Analysis_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const textQuestions = questions.filter(q => q.type === 'text');

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Question Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 inline mr-1" />
              Frage filtern
            </label>
            <select
              value={selectedQuestion}
              onChange={(e) => setSelectedQuestion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Alle Fragen</option>
              {textQuestions.map(q => (
                <option key={q.id} value={q.id}>{q.question}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 inline mr-1" />
              Suche
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Durchsuche Antworten..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Actions */}
          <div className="flex-shrink-0 flex flex-col justify-end gap-2">
            <button
              onClick={performAnalysis}
              disabled={analyzing}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analysiere...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Analysieren
                </>
              )}
            </button>

            <button
              onClick={exportReport}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          {filteredResponses.length} von {responses.length} Antworten
          {searchTerm && ` (gefiltert: "${searchTerm}")`}
        </div>
      </div>

      {/* Keyword Extraction */}
      {keywords.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Tag className="w-5 h-5 text-blue-500" />
            Keyword-Extraktion
          </h3>

          <div className="flex flex-wrap gap-3">
            {keywords.map((kw, index) => (
              <div
                key={index}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 ${
                  kw.sentiment === 'positive'
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : kw.sentiment === 'negative'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}
              >
                <span className="font-semibold">{kw.keyword}</span>
                <span className="text-sm opacity-75">×{kw.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Clustering */}
      {categories.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-500" />
            Kategorie-Clustering
          </h3>

          <div className="space-y-4">
            {categories.map((cluster, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{cluster.category}</h4>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                    {cluster.count} {cluster.count === 1 ? 'Antwort' : 'Antworten'}
                  </span>
                </div>

                <div className="space-y-2">
                  {cluster.responses.slice(0, 3).map((response, idx) => (
                    <div key={idx} className="text-sm text-gray-600 pl-4 border-l-2 border-gray-200">
                      {response.length > 150 ? response.substring(0, 150) + '...' : response}
                    </div>
                  ))}
                  {cluster.responses.length > 3 && (
                    <div className="text-sm text-gray-500 italic pl-4">
                      ... und {cluster.responses.length - 3} weitere
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Responses List */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Antworten im Detail
        </h3>

        {filteredResponses.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Keine Antworten gefunden</p>
        ) : (
          <div className="space-y-4">
            {filteredResponses.map((response, index) => (
              <div key={response.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">
                      {response.participantEmail || 'Anonym'}
                    </span>
                    {' • '}
                    {new Date(response.submittedAt).toLocaleString('de-DE')}
                  </div>
                  <span className="text-xs text-gray-500">#{index + 1}</span>
                </div>

                <div className="space-y-3">
                  {response.answers.map((answer, idx) => {
                    const question = questions.find(q => q.id === answer.questionId);
                    if (!question || typeof answer.value !== 'string') return null;

                    return (
                      <div key={idx} className="bg-gray-50 rounded-lg p-3">
                        <div className="text-sm font-medium text-gray-700 mb-1">
                          {question.question}
                        </div>
                        <div className="text-sm text-gray-900">
                          {answer.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResponseAnalyzer;
