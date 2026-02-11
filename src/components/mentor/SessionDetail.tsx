import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { MentorSession, SessionStatus } from '../../types/index';
import LiveResultsView from './LiveResultsView';

interface SessionDetailProps {
  session: MentorSession;
  onStartSession: (sessionId: string) => void;
  onEndSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
}

type Tab = 'overview' | 'live-results' | 'analytics' | 'responses';

export default function SessionDetail({
  session,
  onStartSession,
  onEndSession,
  onDeleteSession
}: SessionDetailProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showQRModal, setShowQRModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const participantUrl = `${window.location.origin}/join/${session.accessCode}`;

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Übersicht', icon: '📋' },
    { id: 'live-results', label: 'Live Ergebnisse', icon: '📊' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'responses', label: 'Antworten', icon: '💬' }
  ];

  const getStatusBadgeClass = (status: SessionStatus) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'ended':
        return 'bg-gray-100 text-gray-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: SessionStatus) => {
    switch (status) {
      case 'active':
        return 'Live';
      case 'ended':
        return 'Beendet';
      case 'draft':
        return 'Entwurf';
      default:
        return status;
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(participantUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: session.title,
          text: `Bitte geben Sie Ihr Feedback: ${session.title}`,
          url: participantUrl
        });
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Session Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{session.title}</h2>
            <span className={`inline-block px-3 py-1 text-sm font-medium rounded ${getStatusBadgeClass(session.status)}`}>
              {getStatusLabel(session.status)}
            </span>
          </div>
        </div>

        {session.description && (
          <p className="text-gray-700 mb-4">{session.description}</p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-500 mb-1">Erstellt</div>
            <div className="font-medium">{formatDate(session.createdAt)}</div>
          </div>
          {session.startedAt && (
            <div>
              <div className="text-gray-500 mb-1">Gestartet</div>
              <div className="font-medium">{formatDate(session.startedAt)}</div>
            </div>
          )}
          {session.endedAt && (
            <div>
              <div className="text-gray-500 mb-1">Beendet</div>
              <div className="font-medium">{formatDate(session.endedAt)}</div>
            </div>
          )}
          <div>
            <div className="text-gray-500 mb-1">Fragen</div>
            <div className="font-medium">{session.questions.length}</div>
          </div>
        </div>
      </div>

      {/* Access Code & QR Code */}
      {session.status !== 'ended' && (
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-4">Teilnahme-Informationen</h3>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="mb-4">
                <div className="text-blue-100 text-sm mb-2">Access Code</div>
                <div className="text-4xl font-bold tracking-wider">{session.accessCode}</div>
              </div>

              <div className="mb-4">
                <div className="text-blue-100 text-sm mb-2">Teilnahme-Link</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={participantUrl}
                    readOnly
                    className="flex-1 px-3 py-2 bg-white/20 border border-white/30 rounded text-white placeholder-white/50"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 border border-white/30 rounded transition-colors"
                  >
                    {copiedLink ? '✓' : '📋'}
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowQRModal(true)}
                  className="flex-1 px-4 py-2 bg-white text-blue-600 rounded hover:bg-blue-50 transition-colors font-medium"
                >
                  QR Code anzeigen
                </button>
                <button
                  onClick={handleShare}
                  className="flex-1 px-4 py-2 bg-white/20 hover:bg-white/30 border border-white/30 rounded transition-colors font-medium"
                >
                  Teilen
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="bg-white p-4 rounded-lg">
                <QRCodeSVG value={participantUrl} size={180} level="H" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Session Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Steuerung</h3>
        <div className="flex gap-3">
          {session.status === 'draft' && (
            <button
              onClick={() => onStartSession(session.id)}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Session starten
            </button>
          )}

          {session.status === 'active' && (
            <button
              onClick={() => {
                if (confirm('Session wirklich beenden?')) {
                  onEndSession(session.id);
                }
              }}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Session beenden
            </button>
          )}

          {session.status === 'draft' && (
            <button
              onClick={() => navigate(`/mentor/edit-session/${session.id}`)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Bearbeiten
            </button>
          )}

          {(session.status === 'draft' || session.status === 'ended') && (
            <button
              onClick={() => {
                if (confirm('Session wirklich löschen?')) {
                  onDeleteSession(session.id);
                  navigate('/mentor/sessions');
                }
              }}
              className="px-6 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            >
              Löschen
            </button>
          )}
        </div>
      </div>

      {/* Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Einstellungen</h3>
        <ul className="space-y-2">
          <li className="flex items-center gap-2">
            <span className={session.settings.showLiveResults ? 'text-green-600' : 'text-gray-400'}>
              {session.settings.showLiveResults ? '✓' : '✗'}
            </span>
            <span>Live-Ergebnisse anzeigen</span>
          </li>
          <li className="flex items-center gap-2">
            <span className={session.settings.allowAnonymous ? 'text-green-600' : 'text-gray-400'}>
              {session.settings.allowAnonymous ? '✓' : '✗'}
            </span>
            <span>Anonyme Teilnahme erlauben</span>
          </li>
          <li className="flex items-center gap-2">
            <span className={session.settings.requireEmail ? 'text-green-600' : 'text-gray-400'}>
              {session.settings.requireEmail ? '✓' : '✗'}
            </span>
            <span>E-Mail erforderlich</span>
          </li>
          <li className="flex items-center gap-2">
            <span className={session.settings.allowMultipleSubmissions ? 'text-green-600' : 'text-gray-400'}>
              {session.settings.allowMultipleSubmissions ? '✓' : '✗'}
            </span>
            <span>Mehrfach-Teilnahme erlauben</span>
          </li>
          {session.settings.maxResponses && (
            <li className="flex items-center gap-2">
              <span className="text-blue-600">📊</span>
              <span>Max. {session.settings.maxResponses} Antworten</span>
            </li>
          )}
        </ul>
      </div>

      {/* Questions List */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Fragen ({session.questions.length})
        </h3>
        <div className="space-y-3">
          {session.questions.map((question, index) => (
            <div key={question.id} className="border-l-4 border-blue-500 pl-4 py-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-sm text-gray-500 mb-1">Frage {index + 1}</div>
                  <div className="font-medium text-gray-900 mb-1">{question.question}</div>
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                      {question.type}
                    </span>
                    {question.required && (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded">
                        Pflicht
                      </span>
                    )}
                    {question.aiAnalysis && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">
                        KI-Analyse
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {question.options && (
                <ul className="mt-2 text-sm text-gray-600 ml-4">
                  {question.options.map((opt, i) => (
                    <li key={i}>• {opt}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Analytics</h3>
      <p className="text-gray-500">Analytics werden nach dem Beenden der Session verfügbar sein.</p>
    </div>
  );

  const renderResponsesTab = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Antworten</h3>
      <p className="text-gray-500">Einzelne Antworten werden hier angezeigt.</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/mentor/sessions')}
          className="text-blue-600 hover:text-blue-700 mb-4"
        >
          ← Zurück zu Sessions
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'live-results' && <LiveResultsView session={session} />}
      {activeTab === 'analytics' && renderAnalyticsTab()}
      {activeTab === 'responses' && renderResponsesTab()}

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">QR Code</h3>
              <button
                onClick={() => setShowQRModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col items-center">
              <div className="bg-white p-6 border-4 border-gray-200 rounded-lg mb-4">
                <QRCodeSVG value={participantUrl} size={250} level="H" />
              </div>

              <div className="text-center mb-6">
                <div className="text-sm text-gray-600 mb-2">Access Code</div>
                <div className="text-3xl font-bold text-gray-900 tracking-wider">
                  {session.accessCode}
                </div>
              </div>

              <div className="text-sm text-gray-600 text-center mb-4">
                {session.title}
              </div>

              <button
                onClick={() => window.print()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Drucken
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
