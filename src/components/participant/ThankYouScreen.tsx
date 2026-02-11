import { useState } from 'react';
import type { MentorSession } from '../../types';
import ResultsView from './ResultsView';
import './ThankYouScreen.css';

interface ThankYouScreenProps {
  session: MentorSession;
  showResults?: boolean;
  onNewResponse?: () => void;
}

export default function ThankYouScreen({
  session,
  showResults: _showResults = false,
  onNewResponse
}: ThankYouScreenProps) {
  const [viewingResults, setViewingResults] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/session/${session.accessCode}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: session.title,
          text: `Gib dein Feedback zu: ${session.title}`,
          url: shareUrl
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Share failed:', err);
        }
      }
    } else {
      handleCopyLink();
    }
  };

  if (viewingResults) {
    return (
      <>
        <button
          onClick={() => setViewingResults(false)}
          className="back-to-thanks-button"
        >
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Zurück
        </button>
        <ResultsView session={session} />
      </>
    );
  }

  return (
    <div className="thank-you-container">
      <div className="thank-you-card">
        {/* Success Animation */}
        <div className="success-animation">
          <div className="success-circle">
            <svg className="success-checkmark" viewBox="0 0 52 52">
              <circle className="success-circle-path" cx="26" cy="26" r="25" fill="none" />
              <path className="success-check-path" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
          </div>
        </div>

        {/* Thank You Message */}
        <div className="thank-you-content">
          <h1 className="thank-you-title">Vielen Dank!</h1>
          <p className="thank-you-message">
            Dein Feedback wurde erfolgreich übermittelt und hilft uns, besser zu werden.
          </p>

          {/* Session Info */}
          <div className="session-info-box">
            <h2>{session.title}</h2>
            <p>Deine Antworten wurden gespeichert</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="thank-you-actions">
          {session.settings.showLiveResults && (
            <button
              onClick={() => setViewingResults(true)}
              className="action-button primary"
            >
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
              Live-Ergebnisse ansehen
            </button>
          )}

          {session.settings.allowMultipleSubmissions && onNewResponse && (
            <button
              onClick={onNewResponse}
              className="action-button secondary"
            >
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              Erneut teilnehmen
            </button>
          )}
        </div>

        {/* Share Section */}
        <div className="share-section">
          <h3>Session teilen</h3>
          <p>Lade andere ein, ebenfalls Feedback zu geben</p>

          <div className="share-buttons">
            <button
              onClick={handleShare}
              className="share-button"
            >
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
              </svg>
              Teilen
            </button>

            <button
              onClick={handleCopyLink}
              className={`share-button ${copied ? 'copied' : ''}`}
            >
              {copied ? (
                <>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Kopiert!
                </>
              ) : (
                <>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                    <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                  </svg>
                  Link kopieren
                </>
              )}
            </button>
          </div>

          {/* Access Code Display */}
          <div className="access-code-display">
            <span className="access-code-label">Session-Code:</span>
            <span className="access-code">{session.accessCode}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="thank-you-footer">
          <p>Powered by 2B AHEAD</p>
        </div>
      </div>
    </div>
  );
}
