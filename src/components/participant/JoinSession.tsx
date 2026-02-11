import { useState } from 'react';
import type { FormEvent } from 'react';
import type { MentorSession } from '../../types';
import './JoinSession.css';

interface JoinSessionProps {
  onJoin: (sessionId: string, participantEmail?: string) => void;
  onSessionLoaded?: (session: MentorSession) => void;
}

export default function JoinSession({ onJoin, onSessionLoaded }: JoinSessionProps) {
  const [accessCode, setAccessCode] = useState('');
  const [email, setEmail] = useState('');
  const [session, setSession] = useState<MentorSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCodeChange = (value: string) => {
    // Only allow numbers and max 6 digits
    const cleaned = value.replace(/\D/g, '').slice(0, 6);
    setAccessCode(cleaned);
    setError('');

    // Auto-load session when 6 digits entered
    if (cleaned.length === 6) {
      loadSession(cleaned);
    }
  };

  const loadSession = async (code: string) => {
    setLoading(true);
    setError('');

    try {
      // TODO: Replace with actual Firebase query
      // Query sessions where accessCode === code and status === 'active'
      const response = await fetch(`/api/sessions/by-code/${code}`);

      if (!response.ok) {
        throw new Error('Session nicht gefunden');
      }

      const sessionData: MentorSession = await response.json();

      if (sessionData.status !== 'active') {
        throw new Error('Diese Session ist nicht mehr aktiv');
      }

      setSession(sessionData);
      onSessionLoaded?.(sessionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Session');
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (accessCode.length !== 6) {
      setError('Bitte gib einen 6-stelligen Code ein');
      return;
    }

    if (!session) {
      setError('Session konnte nicht geladen werden');
      return;
    }

    if (session.settings.requireEmail && !email) {
      setError('Bitte gib deine E-Mail-Adresse ein');
      return;
    }

    if (email && !isValidEmail(email)) {
      setError('Bitte gib eine gültige E-Mail-Adresse ein');
      return;
    }

    onJoin(session.id, email || undefined);
  };

  const isValidEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const formatCode = (code: string): string => {
    return code.match(/.{1,3}/g)?.join(' ') || code;
  };

  return (
    <div className="join-session-container">
      <div className="join-session-card">
        <div className="join-session-header">
          <h1>Live Feedback</h1>
          <p>Gib den Session-Code ein, um teilzunehmen</p>
        </div>

        <form onSubmit={handleSubmit} className="join-session-form">
          {/* Code Input */}
          <div className="form-group">
            <label htmlFor="accessCode">Session-Code</label>
            <input
              id="accessCode"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="000 000"
              value={formatCode(accessCode)}
              onChange={(e) => handleCodeChange(e.target.value)}
              className="code-input"
              autoComplete="off"
              autoFocus
              maxLength={7} // 6 digits + 1 space
            />
            <p className="input-hint">6-stelliger Code von deinem Mentor</p>
          </div>

          {/* Session Info */}
          {session && (
            <div className="session-info">
              <div className="session-info-header">
                <svg className="check-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Session gefunden!</span>
              </div>
              <h2 className="session-title">{session.title}</h2>
              {session.description && (
                <p className="session-description">{session.description}</p>
              )}
              <div className="session-meta">
                <span>{session.questions.length} Fragen</span>
                <span>•</span>
                <span>~{Math.ceil(session.questions.length * 0.5)} Min.</span>
              </div>
            </div>
          )}

          {/* Email Input (conditional) */}
          {session?.settings.requireEmail && (
            <div className="form-group">
              <label htmlFor="email">E-Mail-Adresse</label>
              <input
                id="email"
                type="email"
                placeholder="deine@email.de"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="email-input"
                required
              />
              <p className="input-hint">Wird nur für die Session verwendet</p>
            </div>
          )}

          {/* Optional Email Input */}
          {session?.settings.allowAnonymous && !session.settings.requireEmail && (
            <div className="form-group optional">
              <label htmlFor="email">
                E-Mail-Adresse
                <span className="optional-badge">Optional</span>
              </label>
              <input
                id="email"
                type="email"
                placeholder="deine@email.de"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="email-input"
              />
              <p className="input-hint">Für personalisiertes Follow-up</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="error-message">
              <svg className="error-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="join-button"
            disabled={loading || !session || accessCode.length !== 6}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Laden...
              </>
            ) : (
              'Session beitreten'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="join-session-footer">
          <p>Powered by 2B AHEAD</p>
        </div>
      </div>
    </div>
  );
}
