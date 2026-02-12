import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Question, SessionSettings } from '../../types/index';
import QuestionBuilder from './QuestionBuilder';
import AISessionGenerator from './AISessionGenerator';

interface CreateSessionProps {
  onCreateSession: (sessionData: {
    title: string;
    description: string;
    questions: Question[];
    settings: SessionSettings;
  }) => Promise<void>;
}

type Step = 'details' | 'settings' | 'questions' | 'review';

export default function CreateSession({ onCreateSession }: CreateSessionProps) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>('details');
  const [loading, setLoading] = useState(false);

  // Session details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Session settings
  const [settings, setSettings] = useState<SessionSettings>({
    showLiveResults: true,
    allowAnonymous: true,
    requireEmail: false,
    allowMultipleSubmissions: false
  });

  // Questions
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // AI Generator
  const [showAIGenerator, setShowAIGenerator] = useState(false);

  const steps: { id: Step; label: string; icon: string }[] = [
    { id: 'details', label: 'Details', icon: '📝' },
    { id: 'settings', label: 'Einstellungen', icon: '⚙️' },
    { id: 'questions', label: 'Fragen', icon: '❓' },
    { id: 'review', label: 'Überprüfung', icon: '✓' }
  ];

  const getCurrentStepIndex = () => steps.findIndex(s => s.id === currentStep);

  const handleNext = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id);
    }
  };

  const handleBack = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'details':
        return title.trim() !== '';
      case 'settings':
        return true;
      case 'questions':
        return questions.length > 0;
      case 'review':
        return true;
      default:
        return false;
    }
  };

  const handleAddQuestion = (questionData: Omit<Question, 'id'>) => {
    const newQuestion: Question = {
      ...questionData,
      id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    setQuestions([...questions, newQuestion]);
    setIsAddingQuestion(false);
  };

  const handleEditQuestion = (questionData: Omit<Question, 'id'>) => {
    if (editingQuestionId) {
      setQuestions(questions.map(q =>
        q.id === editingQuestionId ? { ...questionData, id: q.id } : q
      ));
      setEditingQuestionId(null);
    }
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm('Frage wirklich löschen?')) {
      setQuestions(questions.filter(q => q.id !== questionId));
    }
  };

  const handleMoveQuestion = (questionId: string, direction: 'up' | 'down') => {
    const index = questions.findIndex(q => q.id === questionId);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < questions.length - 1)
    ) {
      const newQuestions = [...questions];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newQuestions[index], newQuestions[targetIndex]] = [newQuestions[targetIndex], newQuestions[index]];

      // Update order
      newQuestions.forEach((q, i) => {
        q.order = i;
      });

      setQuestions(newQuestions);
    }
  };

  const handleCreateSession = async () => {
    if (!title.trim()) {
      alert('Bitte gib einen Titel ein');
      return;
    }
    if (questions.length === 0) {
      alert('Bitte füge mindestens eine Frage hinzu');
      return;
    }

    setLoading(true);
    try {
      await onCreateSession({
        title,
        description,
        questions,
        settings
      });
      navigate('/mentor');
    } catch (error) {
      console.error('Error creating session:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      alert(`Fehler beim Erstellen der Session:\n${errorMessage}\n\nBitte versuche es erneut oder kontaktiere den Support.`);
    } finally {
      setLoading(false);
    }
  };

  const handleAIGenerate = (data: {
    title: string;
    description: string;
    questions: Omit<Question, 'id'>[];
    settings: SessionSettings;
  }) => {
    setTitle(data.title);
    setDescription(data.description);
    setSettings(data.settings);

    // Add IDs to questions
    const questionsWithIds: Question[] = data.questions.map((q, index) => ({
      ...q,
      id: `q_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
      order: index
    }));

    setQuestions(questionsWithIds);
    setShowAIGenerator(false);

    // Auto-advance to review step
    setCurrentStep('review');
  };

  const renderStepIndicator = () => (
    <div className="flex justify-between mb-8">
      {steps.map((step, index) => {
        const isActive = step.id === currentStep;
        const isCompleted = getCurrentStepIndex() > index;

        return (
          <div key={step.id} className="flex-1 flex items-center">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg mb-2 transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : isCompleted
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {isCompleted ? '✓' : step.icon}
              </div>
              <div
                className={`text-sm font-medium ${
                  isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                }`}
              >
                {step.label}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`h-0.5 flex-1 -mt-8 ${
                  isCompleted ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );

  const renderDetailsStep = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Session Titel *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="z.B. Workshop Feedback Q1 2024"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          autoFocus
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Beschreibung (optional)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Beschreiben Sie den Zweck dieser Feedback-Session..."
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>
  );

  const renderSettingsStep = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="showLiveResults"
            checked={settings.showLiveResults}
            onChange={(e) => setSettings({ ...settings, showLiveResults: e.target.checked })}
            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <div className="flex-1">
            <label htmlFor="showLiveResults" className="block font-medium text-gray-900 mb-1">
              Live-Ergebnisse anzeigen
            </label>
            <p className="text-sm text-gray-600">
              Ergebnisse werden in Echtzeit aktualisiert und können während der Session angezeigt werden.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="allowAnonymous"
            checked={settings.allowAnonymous}
            onChange={(e) => setSettings({ ...settings, allowAnonymous: e.target.checked })}
            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <div className="flex-1">
            <label htmlFor="allowAnonymous" className="block font-medium text-gray-900 mb-1">
              Anonyme Teilnahme erlauben
            </label>
            <p className="text-sm text-gray-600">
              Teilnehmer können Feedback geben ohne ihre E-Mail-Adresse anzugeben.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="requireEmail"
            checked={settings.requireEmail}
            onChange={(e) => setSettings({ ...settings, requireEmail: e.target.checked })}
            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <div className="flex-1">
            <label htmlFor="requireEmail" className="block font-medium text-gray-900 mb-1">
              E-Mail erforderlich
            </label>
            <p className="text-sm text-gray-600">
              Teilnehmer müssen ihre E-Mail-Adresse angeben (überschreibt anonyme Teilnahme).
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="allowMultipleSubmissions"
            checked={settings.allowMultipleSubmissions}
            onChange={(e) => setSettings({ ...settings, allowMultipleSubmissions: e.target.checked })}
            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <div className="flex-1">
            <label htmlFor="allowMultipleSubmissions" className="block font-medium text-gray-900 mb-1">
              Mehrfach-Teilnahme erlauben
            </label>
            <p className="text-sm text-gray-600">
              Teilnehmer können mehrmals Feedback geben (nur bei nicht-anonymen Sessions).
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <label className="block font-medium text-gray-900 mb-2">
          Maximale Anzahl Antworten (optional)
        </label>
        <input
          type="number"
          value={settings.maxResponses || ''}
          onChange={(e) => setSettings({ ...settings, maxResponses: e.target.value ? Number(e.target.value) : undefined })}
          placeholder="Unbegrenzt"
          min="1"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <p className="text-sm text-gray-600 mt-2">
          Session wird automatisch geschlossen, wenn diese Anzahl erreicht ist.
        </p>
      </div>
    </div>
  );

  const renderQuestionsStep = () => {
    if (isAddingQuestion || editingQuestionId) {
      const editQuestion = editingQuestionId ? questions.find(q => q.id === editingQuestionId) : undefined;
      return (
        <QuestionBuilder
          question={editQuestion}
          onSave={editingQuestionId ? handleEditQuestion : handleAddQuestion}
          onCancel={() => {
            setIsAddingQuestion(false);
            setEditingQuestionId(null);
          }}
          order={questions.length}
        />
      );
    }

    return (
      <div className="space-y-4">
        {questions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-500 mb-4">Noch keine Fragen hinzugefügt.</p>
            <button
              onClick={() => setIsAddingQuestion(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Erste Frage hinzufügen
            </button>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {questions.length} {questions.length === 1 ? 'Frage' : 'Fragen'}
              </h3>
              <button
                onClick={() => setIsAddingQuestion(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                + Frage hinzufügen
              </button>
            </div>

            <div className="space-y-3">
              {questions.map((question, index) => (
                <div
                  key={question.id}
                  className="bg-white border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => handleMoveQuestion(question.id, 'up')}
                        disabled={index === 0}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => handleMoveQuestion(question.id, 'down')}
                        disabled={index === questions.length - 1}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                      >
                        ▼
                      </button>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded mr-2">
                            {question.type}
                          </span>
                          {question.required && (
                            <span className="inline-block px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">
                              Pflicht
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingQuestionId(question.id)}
                            className="text-sm text-blue-600 hover:text-blue-700"
                          >
                            Bearbeiten
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(question.id)}
                            className="text-sm text-red-600 hover:text-red-700"
                          >
                            Löschen
                          </button>
                        </div>
                      </div>
                      <p className="font-medium text-gray-900">{question.question}</p>
                      {question.options && (
                        <ul className="mt-2 text-sm text-gray-600">
                          {question.options.map((opt, i) => (
                            <li key={i}>• {opt}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const renderReviewStep = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Details</h3>
        <dl className="space-y-3">
          <div>
            <dt className="text-sm font-medium text-gray-500">Titel</dt>
            <dd className="text-gray-900">{title}</dd>
          </div>
          {description && (
            <div>
              <dt className="text-sm font-medium text-gray-500">Beschreibung</dt>
              <dd className="text-gray-900">{description}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Einstellungen</h3>
        <ul className="space-y-2">
          <li className="flex items-center gap-2">
            <span className={settings.showLiveResults ? 'text-green-600' : 'text-gray-400'}>
              {settings.showLiveResults ? '✓' : '✗'}
            </span>
            <span>Live-Ergebnisse</span>
          </li>
          <li className="flex items-center gap-2">
            <span className={settings.allowAnonymous ? 'text-green-600' : 'text-gray-400'}>
              {settings.allowAnonymous ? '✓' : '✗'}
            </span>
            <span>Anonyme Teilnahme</span>
          </li>
          <li className="flex items-center gap-2">
            <span className={settings.requireEmail ? 'text-green-600' : 'text-gray-400'}>
              {settings.requireEmail ? '✓' : '✗'}
            </span>
            <span>E-Mail erforderlich</span>
          </li>
          <li className="flex items-center gap-2">
            <span className={settings.allowMultipleSubmissions ? 'text-green-600' : 'text-gray-400'}>
              {settings.allowMultipleSubmissions ? '✓' : '✗'}
            </span>
            <span>Mehrfach-Teilnahme</span>
          </li>
          {settings.maxResponses && (
            <li className="flex items-center gap-2">
              <span className="text-blue-600">📊</span>
              <span>Max. {settings.maxResponses} Antworten</span>
            </li>
          )}
        </ul>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Fragen ({questions.length})
        </h3>
        <div className="space-y-3">
          {questions.map((question, index) => (
            <div key={question.id} className="border-l-4 border-blue-500 pl-4">
              <div className="text-sm text-gray-500 mb-1">Frage {index + 1}</div>
              <div className="font-medium text-gray-900">{question.question}</div>
              <div className="text-xs text-gray-500 mt-1">
                Typ: {question.type} | {question.required ? 'Pflicht' : 'Optional'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          Die Session wird als Entwurf gespeichert. Sie können sie später starten und den Access Code mit Ihren Teilnehmern teilen.
        </p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/mentor/sessions')}
          className="text-blue-600 hover:text-blue-700 mb-4"
        >
          ← Zurück zu Sessions
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Neue Session erstellen</h1>
          <button
            onClick={() => setShowAIGenerator(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl"
          >
            <span className="text-xl">✨</span>
            <span className="font-medium">AI Session Generator</span>
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Erstelle manuell Schritt für Schritt oder nutze den AI Generator für schnelle Ergebnisse
        </p>
      </div>

      {renderStepIndicator()}

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        {currentStep === 'details' && renderDetailsStep()}
        {currentStep === 'settings' && renderSettingsStep()}
        {currentStep === 'questions' && renderQuestionsStep()}
        {currentStep === 'review' && renderReviewStep()}
      </div>

      {/* Navigation */}
      {!isAddingQuestion && !editingQuestionId && (
        <div className="flex justify-between">
          <button
            onClick={handleBack}
            disabled={getCurrentStepIndex() === 0}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Zurück
          </button>

          {currentStep === 'review' ? (
            <button
              onClick={handleCreateSession}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Erstelle Session...' : 'Session erstellen'}
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Weiter
            </button>
          )}
        </div>
      )}

      {/* AI Session Generator Modal */}
      {showAIGenerator && (
        <AISessionGenerator
          onGenerate={handleAIGenerate}
          onClose={() => setShowAIGenerator(false)}
        />
      )}
    </div>
  );
}
