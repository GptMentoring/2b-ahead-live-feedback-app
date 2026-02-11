import { useState } from 'react';
import type { Question } from '../../../types';
import './QuestionStyles.css';

interface NPSQuestionProps {
  question: Question;
  value?: string | number | string[];
  onChange: (value: number) => void;
  error?: string;
}

export default function NPSQuestion({
  question,
  value,
  onChange,
  error
}: NPSQuestionProps) {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);
  const currentValue = typeof value === 'number' ? value : null;
  const displayValue = hoveredValue !== null ? hoveredValue : currentValue;

  const npsValues = Array.from({ length: 11 }, (_, i) => i);

  const getNPSCategory = (score: number | null): string => {
    if (score === null) return '';
    if (score >= 9) return 'Promoter';
    if (score >= 7) return 'Passive';
    return 'Detractor';
  };

  const getNPSColor = (score: number | null): string => {
    if (score === null) return '';
    if (score >= 9) return 'promoter';
    if (score >= 7) return 'passive';
    return 'detractor';
  };

  return (
    <div className="question-content">
      <h2 className="question-text">{question.question}</h2>
      {question.required && <span className="required-indicator">*</span>}

      <div className="nps-labels">
        <span className="nps-label">Sehr unwahrscheinlich</span>
        <span className="nps-label">Sehr wahrscheinlich</span>
      </div>

      <div className="nps-container">
        {npsValues.map((npsValue) => (
          <button
            key={npsValue}
            type="button"
            onClick={() => onChange(npsValue)}
            onMouseEnter={() => setHoveredValue(npsValue)}
            onMouseLeave={() => setHoveredValue(null)}
            className={`nps-button ${currentValue === npsValue ? 'selected' : ''} ${getNPSColor(npsValue)}`}
          >
            {npsValue}
          </button>
        ))}
      </div>

      {displayValue !== null && (
        <div className={`nps-feedback ${getNPSColor(displayValue)}`}>
          <strong>{displayValue}</strong> - {getNPSCategory(displayValue)}
        </div>
      )}

      <div className="nps-info">
        <div className="nps-info-item detractor">
          <span className="nps-info-badge">0-6</span>
          <span>Detractor</span>
        </div>
        <div className="nps-info-item passive">
          <span className="nps-info-badge">7-8</span>
          <span>Passive</span>
        </div>
        <div className="nps-info-item promoter">
          <span className="nps-info-badge">9-10</span>
          <span>Promoter</span>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
