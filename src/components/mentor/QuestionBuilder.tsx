import { useState, useEffect } from 'react';
import { Question, QuestionType } from '../../types/index';

interface QuestionBuilderProps {
  question?: Question;
  onSave: (question: Omit<Question, 'id'>) => void;
  onCancel: () => void;
  order: number;
}

export default function QuestionBuilder({ question, onSave, onCancel, order }: QuestionBuilderProps) {
  const [type, setType] = useState<QuestionType>(question?.type || 'text');
  const [questionText, setQuestionText] = useState(question?.question || '');
  const [options, setOptions] = useState<string[]>(question?.options || ['', '']);
  const [scaleMin, setScaleMin] = useState(question?.scaleMin || 1);
  const [scaleMax, setScaleMax] = useState(question?.scaleMax || 5);
  const [scaleMinLabel, setScaleMinLabel] = useState(question?.scaleLabels?.min || '');
  const [scaleMaxLabel, setScaleMaxLabel] = useState(question?.scaleLabels?.max || '');
  const [emojiSet, setEmojiSet] = useState<string[]>(question?.emojiSet || ['😞', '😐', '😊', '😄', '🤩']);
  const [aiAnalysis, setAiAnalysis] = useState(question?.aiAnalysis || false);
  const [required, setRequired] = useState(question?.required ?? true);

  const questionTypes: { value: QuestionType; label: string; icon: string }[] = [
    { value: 'text', label: 'Freitext', icon: '📝' },
    { value: 'multiple_choice', label: 'Multiple Choice', icon: '☑️' },
    { value: 'scale', label: 'Skala', icon: '📊' },
    { value: 'nps', label: 'NPS Score', icon: '⭐' },
    { value: 'emoji_rating', label: 'Emoji Rating', icon: '😊' },
    { value: 'ranking', label: 'Ranking', icon: '🔢' }
  ];

  const handleAddOption = () => {
    setOptions([...options, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleEmojiChange = (index: number, value: string) => {
    const newEmojiSet = [...emojiSet];
    newEmojiSet[index] = value;
    setEmojiSet(newEmojiSet);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!questionText.trim()) {
      alert('Bitte geben Sie eine Frage ein.');
      return;
    }

    const baseQuestion = {
      type,
      question: questionText,
      required,
      order,
      aiAnalysis: type === 'text' ? aiAnalysis : undefined
    };

    let questionData: Omit<Question, 'id'>;

    switch (type) {
      case 'multiple_choice':
      case 'ranking':
        const validOptions = options.filter(opt => opt.trim() !== '');
        if (validOptions.length < 2) {
          alert('Bitte geben Sie mindestens 2 Optionen ein.');
          return;
        }
        questionData = { ...baseQuestion, options: validOptions };
        break;

      case 'scale':
        if (scaleMin >= scaleMax) {
          alert('Der Minimum-Wert muss kleiner als der Maximum-Wert sein.');
          return;
        }
        questionData = {
          ...baseQuestion,
          scaleMin,
          scaleMax,
          scaleLabels: { min: scaleMinLabel, max: scaleMaxLabel }
        };
        break;

      case 'emoji_rating':
        questionData = { ...baseQuestion, emojiSet };
        break;

      case 'nps':
        questionData = {
          ...baseQuestion,
          scaleMin: 0,
          scaleMax: 10,
          scaleLabels: { min: 'Unwahrscheinlich', max: 'Sehr wahrscheinlich' }
        };
        break;

      default:
        questionData = baseQuestion;
    }

    onSave(questionData);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Question Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fragentyp
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {questionTypes.map((qt) => (
              <button
                key={qt.value}
                type="button"
                onClick={() => setType(qt.value)}
                className={`p-3 border-2 rounded-lg text-left transition-all ${
                  type === qt.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-1">{qt.icon}</div>
                <div className="text-sm font-medium text-gray-900">{qt.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Question Text */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Frage *
          </label>
          <textarea
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Geben Sie Ihre Frage ein..."
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Type-specific configuration */}
        {(type === 'multiple_choice' || type === 'ranking') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Antwortoptionen
            </label>
            <div className="space-y-2">
              {options.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAddOption}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700"
            >
              + Option hinzufügen
            </button>
          </div>
        )}

        {type === 'scale' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum
                </label>
                <input
                  type="number"
                  value={scaleMin}
                  onChange={(e) => setScaleMin(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum
                </label>
                <input
                  type="number"
                  value={scaleMax}
                  onChange={(e) => setScaleMax(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Label Minimum (optional)
                </label>
                <input
                  type="text"
                  value={scaleMinLabel}
                  onChange={(e) => setScaleMinLabel(e.target.value)}
                  placeholder="z.B. Sehr schlecht"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Label Maximum (optional)
                </label>
                <input
                  type="text"
                  value={scaleMaxLabel}
                  onChange={(e) => setScaleMaxLabel(e.target.value)}
                  placeholder="z.B. Sehr gut"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {type === 'emoji_rating' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emoji Set
            </label>
            <div className="flex gap-2">
              {emojiSet.map((emoji, index) => (
                <input
                  key={index}
                  type="text"
                  value={emoji}
                  onChange={(e) => handleEmojiChange(index, e.target.value)}
                  className="w-16 h-16 text-3xl text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  maxLength={2}
                />
              ))}
            </div>
          </div>
        )}

        {type === 'nps' && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-700">
              NPS (Net Promoter Score) misst die Weiterempfehlungsbereitschaft auf einer Skala von 0-10.
            </p>
          </div>
        )}

        {type === 'text' && (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="aiAnalysis"
              checked={aiAnalysis}
              onChange={(e) => setAiAnalysis(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="aiAnalysis" className="text-sm text-gray-700">
              KI-Analyse für Textantworten aktivieren
            </label>
          </div>
        )}

        {/* Required Toggle */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="required"
            checked={required}
            onChange={(e) => setRequired(e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="required" className="text-sm text-gray-700">
            Pflichtfrage
          </label>
        </div>

        {/* Preview */}
        <div className="border-t pt-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Vorschau</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium text-gray-900 mb-3">
              {questionText || 'Ihre Frage erscheint hier...'}
              {required && <span className="text-red-500 ml-1">*</span>}
            </p>
            {type === 'text' && (
              <textarea
                disabled
                placeholder="Freitextantwort..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
                rows={3}
              />
            )}
            {(type === 'multiple_choice' || type === 'ranking') && (
              <div className="space-y-2">
                {options.filter(opt => opt.trim()).map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type={type === 'multiple_choice' ? 'radio' : 'checkbox'}
                      disabled
                      className="w-4 h-4"
                    />
                    <span className="text-gray-700">{option}</span>
                  </div>
                ))}
              </div>
            )}
            {type === 'scale' && (
              <div className="flex items-center gap-2">
                {scaleMinLabel && <span className="text-sm text-gray-600">{scaleMinLabel}</span>}
                <div className="flex gap-1">
                  {Array.from({ length: scaleMax - scaleMin + 1 }, (_, i) => (
                    <button
                      key={i}
                      disabled
                      className="w-10 h-10 border border-gray-300 rounded bg-white hover:bg-blue-50"
                    >
                      {scaleMin + i}
                    </button>
                  ))}
                </div>
                {scaleMaxLabel && <span className="text-sm text-gray-600">{scaleMaxLabel}</span>}
              </div>
            )}
            {type === 'emoji_rating' && (
              <div className="flex gap-3">
                {emojiSet.map((emoji, index) => (
                  <button
                    key={index}
                    disabled
                    className="text-4xl hover:scale-110 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
            {type === 'nps' && (
              <div>
                <div className="flex gap-1 mb-2">
                  {Array.from({ length: 11 }, (_, i) => (
                    <button
                      key={i}
                      disabled
                      className="w-10 h-10 border border-gray-300 rounded bg-white text-sm"
                    >
                      {i}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Unwahrscheinlich</span>
                  <span>Sehr wahrscheinlich</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Abbrechen
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {question ? 'Speichern' : 'Hinzufügen'}
          </button>
        </div>
      </form>
    </div>
  );
}
