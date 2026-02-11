import { useState, useEffect } from 'react';
import type { MentorSession, SessionAnalytics, ChartDataPoint } from '../../types';
import './ResultsView.css';

interface ResultsViewProps {
  session: MentorSession;
  analytics?: SessionAnalytics;
}

export default function ResultsView({ session, analytics }: ResultsViewProps) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!session.settings.showLiveResults) {
    return (
      <div className="results-view-container">
        <div className="results-unavailable">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
            <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
          </svg>
          <h2>Ergebnisse nicht verfügbar</h2>
          <p>Der Mentor hat die Live-Ergebnisse nicht aktiviert.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="results-view-container">
        <div className="results-loading">
          <div className="loading-spinner"></div>
          <p>Lade Ergebnisse...</p>
        </div>
      </div>
    );
  }

  if (!analytics || analytics.totalResponses === 0) {
    return (
      <div className="results-view-container">
        <div className="results-empty">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          <h2>Noch keine Ergebnisse</h2>
          <p>Sobald mehr Teilnehmer geantwortet haben, siehst du hier die aggregierten Ergebnisse.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-view-container">
      <div className="results-header">
        <h1>Live Ergebnisse</h1>
        <p className="results-subtitle">{session.title}</p>
        <div className="results-meta">
          <div className="meta-item">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
            <span>{analytics.totalResponses} Antworten</span>
          </div>
          <div className="meta-item live-indicator">
            <span className="live-dot"></span>
            <span>Live</span>
          </div>
        </div>
      </div>

      <div className="results-content">
        {/* Average Ratings */}
        {Object.keys(analytics.averageRatings).length > 0 && (
          <div className="results-section">
            <h2 className="section-title">Durchschnittliche Bewertungen</h2>
            <div className="ratings-grid">
              {Object.entries(analytics.averageRatings).map(([questionId, rating]) => {
                const question = session.questions.find(q => q.id === questionId);
                if (!question) return null;

                return (
                  <div key={questionId} className="rating-card">
                    <div className="rating-question">{question.question}</div>
                    <div className="rating-value">
                      {rating.toFixed(1)}
                      {question.scaleMax && (
                        <span className="rating-max">/ {question.scaleMax}</span>
                      )}
                    </div>
                    {question.type === 'nps' && (
                      <div className={`nps-badge ${rating >= 9 ? 'promoter' : rating >= 7 ? 'passive' : 'detractor'}`}>
                        {rating >= 9 ? 'Promoter' : rating >= 7 ? 'Passive' : 'Detractor'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sentiment Analysis */}
        {analytics.sentimentDistribution && (
          <div className="results-section">
            <h2 className="section-title">Stimmungsanalyse</h2>
            <div className="sentiment-bars">
              <div className="sentiment-bar">
                <div className="sentiment-label">
                  <span>Positiv</span>
                  <span className="sentiment-percentage">
                    {analytics.sentimentDistribution.positive}%
                  </span>
                </div>
                <div className="sentiment-track">
                  <div
                    className="sentiment-fill positive"
                    style={{ width: `${analytics.sentimentDistribution.positive}%` }}
                  />
                </div>
              </div>
              <div className="sentiment-bar">
                <div className="sentiment-label">
                  <span>Neutral</span>
                  <span className="sentiment-percentage">
                    {analytics.sentimentDistribution.neutral}%
                  </span>
                </div>
                <div className="sentiment-track">
                  <div
                    className="sentiment-fill neutral"
                    style={{ width: `${analytics.sentimentDistribution.neutral}%` }}
                  />
                </div>
              </div>
              <div className="sentiment-bar">
                <div className="sentiment-label">
                  <span>Negativ</span>
                  <span className="sentiment-percentage">
                    {analytics.sentimentDistribution.negative}%
                  </span>
                </div>
                <div className="sentiment-track">
                  <div
                    className="sentiment-fill negative"
                    style={{ width: `${analytics.sentimentDistribution.negative}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Key Insights */}
        {analytics.keyInsights && analytics.keyInsights.length > 0 && (
          <div className="results-section">
            <h2 className="section-title">Wichtigste Erkenntnisse</h2>
            <div className="insights-list">
              {analytics.keyInsights.map((insight, index) => (
                <div key={index} className="insight-item">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span>{insight}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Common Themes */}
        {analytics.commonThemes && analytics.commonThemes.length > 0 && (
          <div className="results-section">
            <h2 className="section-title">Häufige Themen</h2>
            <div className="themes-tags">
              {analytics.commonThemes.map((theme, index) => (
                <span key={index} className="theme-tag">
                  {theme}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="results-footer">
        <p>Alle Daten sind anonymisiert und aggregiert</p>
      </div>
    </div>
  );
}
