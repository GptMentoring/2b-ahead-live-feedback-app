import type { Question } from '../../../types';
import './QuestionStyles.css';

interface MultipleChoiceQuestionProps {
  question: Question;
  value?: string | number | string[];
  onChange: (value: string | string[]) => void;
  error?: string;
}

export default function MultipleChoiceQuestion({
  question,
  value,
  onChange,
  error
}: MultipleChoiceQuestionProps) {
  const options = question.options || [];
  const isMultiSelect = question.scaleMax !== undefined && question.scaleMax > 1;
  const selectedValues = Array.isArray(value) ? value : value ? [String(value)] : [];

  const handleSingleSelect = (option: string) => {
    onChange(option);
  };

  const handleMultiSelect = (option: string) => {
    const newValues = selectedValues.includes(option)
      ? selectedValues.filter(v => v !== option)
      : [...selectedValues, option];
    onChange(newValues);
  };

  const handleChange = (option: string) => {
    if (isMultiSelect) {
      handleMultiSelect(option);
    } else {
      handleSingleSelect(option);
    }
  };

  return (
    <div className="question-content">
      <h2 className="question-text">{question.question}</h2>
      {question.required && <span className="required-indicator">*</span>}

      {isMultiSelect && (
        <p className="question-hint">Mehrfachauswahl möglich</p>
      )}

      <div className="options-container">
        {options.map((option, index) => {
          const isSelected = selectedValues.includes(option);

          return (
            <button
              key={index}
              type="button"
              onClick={() => handleChange(option)}
              className={`option-button ${isSelected ? 'selected' : ''}`}
            >
              <div className="option-indicator">
                {isMultiSelect ? (
                  <div className={`checkbox ${isSelected ? 'checked' : ''}`}>
                    {isSelected && (
                      <svg viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                ) : (
                  <div className={`radio ${isSelected ? 'selected' : ''}`}>
                    <div className="radio-dot" />
                  </div>
                )}
              </div>
              <span className="option-text">{option}</span>
            </button>
          );
        })}
      </div>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
