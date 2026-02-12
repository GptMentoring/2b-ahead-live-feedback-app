/**
 * AI Session Generator
 *
 * Quickly generate a complete Mentimeter session from text input
 */

import React, { useState } from 'react';
import { sessionGeneratorService } from '../../services/sessionGeneratorService';
import type { Question, SessionSettings } from '../../types';
import { Button, Card, Input, Loader } from '../shared';

interface AISessionGeneratorProps {
  onGenerate: (data: {
    title: string;
    description: string;
    questions: Omit<Question, 'id'>[];
    settings: SessionSettings;
  }) => void;
  onClose: () => void;
}

const AISessionGenerator: React.FC<AISessionGeneratorProps> = ({ onGenerate, onClose }) => {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!input.trim()) {
      setError('Bitte gib eine Beschreibung ein');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const result = await sessionGeneratorService.generateSession(input, {
        questionCount: 5,
        includeNPS: true,
        includeEmoji: true,
        includeText: true,
        language: 'de'
      });

      onGenerate(result);
    } catch (err) {
      setError('Fehler beim Generieren. Bitte versuche es erneut.');
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                ✨ AI Session Generator
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Beschreibe deine Session - KI erstellt automatisch passende Fragen
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Examples */}
          <div className="mb-6 bg-blue-50 rounded-xl p-4">
            <p className="text-sm font-medium text-blue-900 mb-2">💡 Beispiele:</p>
            <div className="flex flex-wrap gap-2">
              {[
                'Workshop über KI-Strategie',
                'Training zu Prompt Engineering',
                'Präsentation zum Thema Digitalisierung',
                'Meeting Feedback für Team',
                'Webinar über AI Tools'
              ].map((example, i) => (
                <button
                  key={i}
                  onClick={() => setInput(example)}
                  className="text-xs bg-white hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beschreibe deine Session
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="z.B. Workshop über KI-Strategie für Unternehmen, 2 Stunden, Fokus auf praktische Anwendung..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
              disabled={isGenerating}
            />
            <p className="text-xs text-gray-500 mt-2">
              Je detaillierter deine Beschreibung, desto besser die Fragen!
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Settings Preview */}
          <div className="mb-6 bg-gray-50 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              📊 Was wird generiert:
            </p>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✅ Session-Titel & Beschreibung</li>
              <li>✅ 1 NPS-Frage (Weiterempfehlung 0-10)</li>
              <li>✅ 1 Emoji-Rating (Zufriedenheit)</li>
              <li>✅ 2 Multiple-Choice-Fragen</li>
              <li>✅ 1 Skala-Frage (1-10)</li>
              <li>✅ 1 Text-Frage mit AI-Analyse</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={isGenerating}
              className="flex-1"
            >
              Abbrechen
            </Button>
            <Button
              variant="primary"
              onClick={handleGenerate}
              disabled={isGenerating || !input.trim()}
              className="flex-1"
            >
              {isGenerating ? (
                <>
                  <Loader size="sm" />
                  <span className="ml-2">Generiere Session...</span>
                </>
              ) : (
                <>
                  <span>✨ Session generieren</span>
                </>
              )}
            </Button>
          </div>

          {/* AI Info */}
          {!import.meta.env.VITE_GEMINI_API_KEY && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-xs text-yellow-800">
                ℹ️ <strong>Gemini API nicht konfiguriert.</strong> Es wird ein Standard-Template verwendet.
                Für AI-optimierte Fragen füge VITE_GEMINI_API_KEY zur .env hinzu.
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AISessionGenerator;
