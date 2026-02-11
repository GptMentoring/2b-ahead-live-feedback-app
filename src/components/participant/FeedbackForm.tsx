import { useState, useEffect } from 'react';
import type { Question, Answer, Response } from '../../types';
import MultipleChoiceQuestion from './questions/MultipleChoiceQuestion';
import ScaleQuestion from './questions/ScaleQuestion';
import NPSQuestion from './questions/NPSQuestion';
import EmojiRatingQuestion from './questions/EmojiRatingQuestion';
import TextQuestion from './questions/TextQuestion';
import RankingQuestion from './questions/RankingQuestion';
import './FeedbackForm.css';

interface FeedbackFormProps {
  sessionId: string;
  questions: Question[];
  participantEmail?: string;
  onSubmit: (response: Omit<Response, 'id' | 'submittedAt'>) => void;
  onSuccess: () => void;
}

export default function FeedbackForm({
  sessionId,
  questions,
  participantEmail,
  onSubmit,
  onSuccess
}: FeedbackFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Map<string, Answer>>(new Map());
  const [errors, setErrors] = useState<Map<string, string>>(new Map());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;
  const isLastQuestion = currentStep === questions.length - 1;

  useEffect(() => {
    // Scroll to top on question change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const handleAnswer = (questionId: string, value: string | number | string[]) => {
    const newAnswer: Answer = {
      questionId,
      value,
      timestamp: Date.now()
    };

    setAnswers(new Map(answers.set(questionId, newAnswer)));
    setErrors(new Map(errors.set(questionId, '')));
  };

  const validateCurrentQuestion = (): boolean => {
    const answer = answers.get(currentQuestion.id);

    if (currentQuestion.required && !answer) {
      setErrors(new Map(errors.set(currentQuestion.id, 'Diese Frage ist erforderlich')));
      return false;
    }

    if (answer) {
      // Validate based on question type
      if (currentQuestion.type === 'text' && typeof answer.value === 'string') {
        const text = answer.value.trim();
        if (currentQuestion.required && text.length === 0) {
          setErrors(new Map(errors.set(currentQuestion.id, 'Bitte gib eine Antwort ein')));
          return false;
        }
      }

      if (currentQuestion.type === 'ranking' && Array.isArray(answer.value)) {
        if (answer.value.length === 0) {
          setErrors(new Map(errors.set(currentQuestion.id, 'Bitte ordne mindestens ein Element')));
          return false;
        }
      }
    }

    return true;
  };

  const handleNext = () => {
    if (!validateCurrentQuestion()) {
      return;
    }

    if (isLastQuestion) {
      handleSubmit();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateCurrentQuestion()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Collect metadata
      const metadata = {
        browser: navigator.userAgent.includes('Chrome') ? 'Chrome' :
                 navigator.userAgent.includes('Firefox') ? 'Firefox' :
                 navigator.userAgent.includes('Safari') ? 'Safari' : 'Other',
        device: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
        userAgent: navigator.userAgent
      };

      const response: Omit<Response, 'id' | 'submittedAt'> = {
        sessionId,
        participantEmail,
        answers: Array.from(answers.values()),
        metadata
      };

      await onSubmit(response);
      onSuccess();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Fehler beim Absenden. Bitte versuche es erneut.');
      setIsSubmitting(false);
    }
  };

  const renderQuestion = () => {
    const answer = answers.get(currentQuestion.id);
    const error = errors.get(currentQuestion.id);

    const commonProps = {
      question: currentQuestion,
      value: answer?.value,
      onChange: (value: string | number | string[]) => handleAnswer(currentQuestion.id, value),
      error
    };

    switch (currentQuestion.type) {
      case 'multiple_choice':
        return <MultipleChoiceQuestion {...commonProps} />;
      case 'scale':
        return <ScaleQuestion {...commonProps} />;
      case 'nps':
        return <NPSQuestion {...commonProps} />;
      case 'emoji_rating':
        return <EmojiRatingQuestion {...commonProps} />;
      case 'text':
        return <TextQuestion {...commonProps} />;
      case 'ranking':
        return <RankingQuestion {...commonProps} />;
      default:
        return <div>Unbekannter Fragentyp</div>;
    }
  };

  return (
    <div className="feedback-form-container">
      {/* Progress Bar */}
      <div className="progress-bar-container">
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="progress-text">
          Frage {currentStep + 1} von {questions.length}
        </div>
      </div>

      {/* Question Card */}
      <div className="question-card">
        <div className="question-number">
          Frage {currentStep + 1}
        </div>

        {renderQuestion()}

        {/* Navigation */}
        <div className="navigation-buttons">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="nav-button back-button"
          >
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Zurück
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={isSubmitting}
            className="nav-button next-button"
          >
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                Senden...
              </>
            ) : isLastQuestion ? (
              <>
                Absenden
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </>
            ) : (
              <>
                Weiter
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </>
            )}
          </button>
        </div>

        {/* Quick Navigation Dots */}
        <div className="question-dots">
          {questions.map((q, index) => (
            <button
              key={q.id}
              onClick={() => setCurrentStep(index)}
              disabled={isSubmitting}
              className={`question-dot ${index === currentStep ? 'active' : ''} ${answers.has(q.id) ? 'answered' : ''}`}
              aria-label={`Gehe zu Frage ${index + 1}`}
              title={`Frage ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="form-footer">
        <p>Deine Antworten werden sicher gespeichert</p>
      </div>
    </div>
  );
}
