import React from 'react';
import { Sparkles, TrendingUp, AlertCircle, CheckCircle, Info } from 'lucide-react';

interface InsightsCardProps {
  insight: string;
  priority?: 'high' | 'medium' | 'low';
  type?: 'positive' | 'negative' | 'neutral' | 'info';
  showAIBadge?: boolean;
  className?: string;
}

export const InsightsCard: React.FC<InsightsCardProps> = ({
  insight,
  priority = 'medium',
  type = 'neutral',
  showAIBadge = true,
  className = ''
}) => {
  const getIcon = () => {
    switch (type) {
      case 'positive':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'negative':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-500" />;
      default:
        return <TrendingUp className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriorityStyles = () => {
    switch (priority) {
      case 'high':
        return 'border-l-4 border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-4 border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-4 border-l-blue-500 bg-blue-50';
      default:
        return 'border-l-4 border-l-gray-300 bg-gray-50';
    }
  };

  const getPriorityLabel = () => {
    switch (priority) {
      case 'high':
        return 'Hoch';
      case 'medium':
        return 'Mittel';
      case 'low':
        return 'Niedrig';
      default:
        return '';
    }
  };

  return (
    <div className={`p-4 rounded-lg ${getPriorityStyles()} ${className}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {getIcon()}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-800 leading-relaxed">
            {insight}
          </p>

          <div className="flex items-center gap-2 mt-2">
            {showAIBadge && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                <Sparkles className="w-3 h-3" />
                KI-Insight
              </span>
            )}

            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
              priority === 'high' ? 'bg-red-100 text-red-700' :
              priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              Priorität: {getPriorityLabel()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightsCard;
