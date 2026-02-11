import { useState, useEffect } from 'react';
import type { Question } from '../../../types';
import './QuestionStyles.css';

interface TextQuestionProps {
  question: Question;
  value?: string | number | string[];
  onChange: (value: string) => void;
  error?: string;
}

export default function TextQuestion({
  question,
  value,
  onChange,
  error
}: TextQuestionProps) {
  const [charCount, setCharCount] = useState(0);
  const maxChars = 1000;
  const currentValue = typeof value === 'string' ? value : '';

  useEffect(() => {
    setCharCount(currentValue.length);
  }, [currentValue]);

  const handleChange = (text: string) => {
    if (text.length <= maxChars) {
      onChange(text);
      setCharCount(text.length);
    }
  };

  return (
    <div className="question-content">
      <h2 className="question-text">{question.question}</h2>
      {question.required && <span className="required-indicator">*</span>}

      {question.aiAnalysis && (
        <div className="ai-badge">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path d="M13 7H7v6h6V7z" />
            <path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1V9H2a1 1 0 010-2h1V5a2 2 0 012-2h2V2zM5 5h10v10H5V5z" clipRule="evenodd" />
          </svg>
          KI-Analyse aktiviert
        </div>
      )}

      <textarea
        value={currentValue}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Deine Antwort..."
        className="text-input"
        rows={6}
      />

      <div className="text-input-footer">
        <span className={`char-count ${charCount > maxChars * 0.9 ? 'warning' : ''}`}>
          {charCount} / {maxChars}
        </span>
        {question.aiAnalysis && (
          <span className="ai-hint">Dein Feedback wird automatisch analysiert</span>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
