import type { Question } from '../../../types';
import './QuestionStyles.css';

interface EmojiRatingQuestionProps {
  question: Question;
  value?: string | number | string[];
  onChange: (value: number) => void;
  error?: string;
}

const DEFAULT_EMOJIS = ['😞', '😐', '🙂', '😊', '😍'];

const EMOJI_LABELS = [
  'Sehr unzufrieden',
  'Unzufrieden',
  'Neutral',
  'Zufrieden',
  'Sehr zufrieden'
];

export default function EmojiRatingQuestion({
  question,
  value,
  onChange,
  error
}: EmojiRatingQuestionProps) {
  const emojis = question.emojiSet || DEFAULT_EMOJIS;
  const currentValue = typeof value === 'number' ? value : null;

  return (
    <div className="question-content">
      <h2 className="question-text">{question.question}</h2>
      {question.required && <span className="required-indicator">*</span>}

      <div className="emoji-container">
        {emojis.map((emoji, index) => {
          const rating = index + 1;
          const isSelected = currentValue === rating;

          return (
            <button
              key={index}
              type="button"
              onClick={() => onChange(rating)}
              className={`emoji-button ${isSelected ? 'selected' : ''}`}
              title={EMOJI_LABELS[index] || ''}
            >
              <span className="emoji-icon">{emoji}</span>
              {isSelected && (
                <span className="emoji-label">{EMOJI_LABELS[index]}</span>
              )}
            </button>
          );
        })}
      </div>

      {currentValue !== null && (
        <div className="emoji-feedback">
          Du hast gewählt: <strong>{EMOJI_LABELS[currentValue - 1]}</strong>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
