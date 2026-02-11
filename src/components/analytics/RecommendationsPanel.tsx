import React, { useState } from 'react';
import { CheckCircle2, Circle, Lightbulb, Presentation, Users, FileText } from 'lucide-react';

interface Recommendation {
  text: string;
  category: 'content' | 'presentation' | 'interaction' | 'general';
  completed?: boolean;
}

interface RecommendationsPanelProps {
  recommendations: string[];
  onToggle?: (index: number) => void;
  initialCompletedStates?: boolean[];
}

const categorizeRecommendation = (text: string): Recommendation['category'] => {
  const lower = text.toLowerCase();

  if (lower.includes('inhalt') || lower.includes('thema') || lower.includes('material')) {
    return 'content';
  }
  if (lower.includes('präsentation') || lower.includes('vortrag') || lower.includes('folien')) {
    return 'presentation';
  }
  if (lower.includes('interaktion') || lower.includes('teilnehmer') || lower.includes('engagement')) {
    return 'interaction';
  }

  return 'general';
};

const getCategoryIcon = (category: Recommendation['category']) => {
  switch (category) {
    case 'content':
      return <FileText className="w-5 h-5 text-blue-500" />;
    case 'presentation':
      return <Presentation className="w-5 h-5 text-purple-500" />;
    case 'interaction':
      return <Users className="w-5 h-5 text-green-500" />;
    default:
      return <Lightbulb className="w-5 h-5 text-yellow-500" />;
  }
};

const getCategoryLabel = (category: Recommendation['category']) => {
  switch (category) {
    case 'content':
      return 'Inhalt';
    case 'presentation':
      return 'Präsentation';
    case 'interaction':
      return 'Interaktion';
    default:
      return 'Allgemein';
  }
};

const getCategoryColor = (category: Recommendation['category']) => {
  switch (category) {
    case 'content':
      return 'bg-blue-100 text-blue-700';
    case 'presentation':
      return 'bg-purple-100 text-purple-700';
    case 'interaction':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-yellow-100 text-yellow-700';
  }
};

export const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({
  recommendations,
  onToggle,
  initialCompletedStates = []
}) => {
  const [completedStates, setCompletedStates] = useState<boolean[]>(
    initialCompletedStates.length > 0
      ? initialCompletedStates
      : new Array(recommendations.length).fill(false)
  );

  const categorizedRecommendations: Recommendation[] = recommendations.map((text, index) => ({
    text,
    category: categorizeRecommendation(text),
    completed: completedStates[index]
  }));

  const handleToggle = (index: number) => {
    const newStates = [...completedStates];
    newStates[index] = !newStates[index];
    setCompletedStates(newStates);

    if (onToggle) {
      onToggle(index);
    }
  };

  const groupedByCategory = categorizedRecommendations.reduce((acc, rec, index) => {
    if (!acc[rec.category]) {
      acc[rec.category] = [];
    }
    acc[rec.category].push({ ...rec, originalIndex: index });
    return acc;
  }, {} as Record<Recommendation['category'], Array<Recommendation & { originalIndex: number }>>);

  const completedCount = completedStates.filter(Boolean).length;
  const totalCount = recommendations.length;
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (recommendations.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Keine Empfehlungen verfügbar</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Fortschritt</h3>
          <span className="text-sm font-semibold text-gray-900">
            {completedCount} / {totalCount}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className="bg-green-500 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Recommendations by Category */}
      {Object.entries(groupedByCategory).map(([category, items]) => (
        <div key={category} className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center gap-2">
              {getCategoryIcon(category as Recommendation['category'])}
              <h3 className="text-lg font-semibold text-gray-900">
                {getCategoryLabel(category as Recommendation['category'])}
              </h3>
              <span className={`ml-auto px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(category as Recommendation['category'])}`}>
                {items.length} {items.length === 1 ? 'Empfehlung' : 'Empfehlungen'}
              </span>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {items.map((item) => (
              <div
                key={item.originalIndex}
                className={`p-4 flex items-start gap-3 hover:bg-gray-50 transition-colors ${
                  item.completed ? 'opacity-60' : ''
                }`}
              >
                <button
                  onClick={() => handleToggle(item.originalIndex)}
                  className="flex-shrink-0 mt-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-relaxed ${
                    item.completed ? 'line-through text-gray-500' : 'text-gray-800'
                  }`}>
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Action Items Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-blue-900 mb-1">
              Tipp für die Umsetzung
            </h4>
            <p className="text-sm text-blue-700">
              Priorisiere die Empfehlungen nach ihrer Wirkung und Umsetzbarkeit.
              Beginne mit Quick Wins, die sofort umsetzbar sind und hohe Wirkung erzielen.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationsPanel;
