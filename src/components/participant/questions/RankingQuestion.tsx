import { useState, useEffect } from 'react';
import type { Question } from '../../../types';
import './QuestionStyles.css';

interface RankingQuestionProps {
  question: Question;
  value?: string | number | string[];
  onChange: (value: string[]) => void;
  error?: string;
}

export default function RankingQuestion({
  question,
  value,
  onChange,
  error
}: RankingQuestionProps) {
  const options = question.options || [];
  const [rankedItems, setRankedItems] = useState<string[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  useEffect(() => {
    if (Array.isArray(value) && value.length > 0) {
      setRankedItems(value);
    } else {
      setRankedItems([]);
    }
  }, [value]);

  const availableItems = options.filter(opt => !rankedItems.includes(opt));

  const handleAddItem = (item: string) => {
    const newRanked = [...rankedItems, item];
    setRankedItems(newRanked);
    onChange(newRanked);
  };

  const handleRemoveItem = (item: string) => {
    const newRanked = rankedItems.filter(i => i !== item);
    setRankedItems(newRanked);
    onChange(newRanked);
  };

  const handleDragStart = (item: string) => {
    setDraggedItem(item);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();

    if (!draggedItem) return;

    const draggedIndex = rankedItems.indexOf(draggedItem);
    const newRanked = [...rankedItems];

    if (draggedIndex !== -1) {
      // Reorder within ranked items
      newRanked.splice(draggedIndex, 1);
      newRanked.splice(targetIndex, 0, draggedItem);
    } else {
      // Add from available items
      newRanked.splice(targetIndex, 0, draggedItem);
    }

    setRankedItems(newRanked);
    onChange(newRanked);
    setDraggedItem(null);
    setDragOverIndex(null);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newRanked = [...rankedItems];
    [newRanked[index - 1], newRanked[index]] = [newRanked[index], newRanked[index - 1]];
    setRankedItems(newRanked);
    onChange(newRanked);
  };

  const handleMoveDown = (index: number) => {
    if (index === rankedItems.length - 1) return;
    const newRanked = [...rankedItems];
    [newRanked[index], newRanked[index + 1]] = [newRanked[index + 1], newRanked[index]];
    setRankedItems(newRanked);
    onChange(newRanked);
  };

  return (
    <div className="question-content">
      <h2 className="question-text">{question.question}</h2>
      {question.required && <span className="required-indicator">*</span>}

      <p className="question-hint">
        Ziehe die Optionen in die gewünschte Reihenfolge (1 = höchste Priorität)
      </p>

      {/* Ranked Items */}
      <div className="ranking-section">
        <h3 className="ranking-section-title">Deine Reihenfolge</h3>
        <div className="ranking-list">
          {rankedItems.length === 0 ? (
            <div className="ranking-empty">
              Wähle Optionen aus der Liste unten
            </div>
          ) : (
            rankedItems.map((item, index) => (
              <div
                key={item}
                draggable
                onDragStart={() => handleDragStart(item)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                className={`ranking-item ${dragOverIndex === index ? 'drag-over' : ''}`}
              >
                <div className="ranking-item-number">{index + 1}</div>
                <div className="ranking-item-content">
                  <svg className="drag-handle" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M7 2a2 2 0 10 0 4 2 2 0 000-4zm6 0a2 2 0 10 0 4 2 2 0 000-4zM7 8a2 2 0 10 0 4 2 2 0 000-4zm6 0a2 2 0 10 0 4 2 2 0 000-4zm-6 6a2 2 0 10 0 4 2 2 0 000-4zm6 0a2 2 0 10 0 4 2 2 0 000-4z" />
                  </svg>
                  <span className="ranking-item-text">{item}</span>
                </div>
                <div className="ranking-item-actions">
                  <button
                    type="button"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="ranking-action-btn"
                    title="Nach oben"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === rankedItems.length - 1}
                    className="ranking-action-btn"
                    title="Nach unten"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item)}
                    className="ranking-action-btn remove"
                    title="Entfernen"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Available Items */}
      {availableItems.length > 0 && (
        <div className="ranking-section">
          <h3 className="ranking-section-title">Verfügbare Optionen</h3>
          <div className="available-items">
            {availableItems.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleAddItem(item)}
                draggable
                onDragStart={() => setDraggedItem(item)}
                className="available-item"
              >
                <span>{item}</span>
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
