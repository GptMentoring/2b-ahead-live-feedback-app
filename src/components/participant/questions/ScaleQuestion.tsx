import { useState } from 'react';
import type { Question } from '../../../types';
import './QuestionStyles.css';

interface ScaleQuestionProps {
  question: Question;
  value?: string | number | string[];
  onChange: (value: number) => void;
  error?: string;
}

export default function ScaleQuestion({
  question,
  value,
  onChange,
  error
}: ScaleQuestionProps) {
  const min = question.scaleMin || 1;
  const max = question.scaleMax || 10;
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);

  const currentValue = typeof value === 'number' ? value : null;
  const displayValue = hoveredValue !== null ? hoveredValue : currentValue;

  const scaleValues = Array.from(
    { length: max - min + 1 },
    (_, i) => min + i
  );

  return (
    <div className="question-content">
      <h2 className="question-text">{question.question}</h2>
      {question.required && <span className="required-indicator">*</span>}

      {question.scaleLabels && (
        <div className="scale-labels">
          <span className="scale-label-min">{question.scaleLabels.min}</span>
          <span className="scale-label-max">{question.scaleLabels.max}</span>
        </div>
      )}

      <div className="scale-container">
        {scaleValues.map((scaleValue) => (
          <button
            key={scaleValue}
            type="button"
            onClick={() => onChange(scaleValue)}
            onMouseEnter={() => setHoveredValue(scaleValue)}
            onMouseLeave={() => setHoveredValue(null)}
            className={`scale-button ${currentValue === scaleValue ? 'selected' : ''} ${hoveredValue === scaleValue ? 'hovered' : ''}`}
          >
            {scaleValue}
          </button>
        ))}
      </div>

      {displayValue !== null && (
        <div className="scale-value-display">
          Ausgewählt: <strong>{displayValue}</strong>
        </div>
      )}

      {/* Mobile Slider Alternative */}
      <div className="scale-slider-mobile">
        <input
          type="range"
          min={min}
          max={max}
          value={currentValue || min}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider"
        />
        <div className="slider-labels">
          <span>{min}</span>
          <span className="slider-value">{currentValue || min}</span>
          <span>{max}</span>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
