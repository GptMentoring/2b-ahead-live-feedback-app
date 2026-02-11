import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MentorSession, SessionStatus } from '../../types/index';

interface SessionListProps {
  sessions: MentorSession[];
  onDeleteSession: (sessionId: string) => void;
  onStartSession: (sessionId: string) => void;
  onEndSession: (sessionId: string) => void;
}

export default function SessionList({
  sessions,
  onDeleteSession,
  onStartSession,
  onEndSession
}: SessionListProps) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<SessionStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSessions = sessions.filter(session => {
    const matchesFilter = filter === 'all' || session.status === filter;
    const matchesSearch = session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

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

  const getResponseCount = (sessionId: string) => {
    // TODO: Fetch from Firebase
    return Math.floor(Math.random() * 50);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Meine Sessions</h1>
        <button
          onClick={() => navigate('/mentor/create-session')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Neue Session
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Sessions durchsuchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />

        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Alle
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'active'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Live
          </button>
          <button
            onClick={() => setFilter('draft')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'draft'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Entwürfe
          </button>
          <button
            onClick={() => setFilter('ended')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'ended'
                ? 'bg-gray-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Beendet
          </button>
        </div>
      </div>

      {/* Sessions Grid */}
      {filteredSessions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 mb-4">
            {searchTerm
              ? 'Keine Sessions gefunden.'
              : filter === 'all'
              ? 'Noch keine Sessions erstellt.'
              : `Keine ${filter === 'active' ? 'aktiven' : filter === 'draft' ? 'Entwurf-' : 'beendeten'} Sessions.`}
          </p>
          <button
            onClick={() => navigate('/mentor/create-session')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Erste Session erstellen
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              {/* Card Header */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{session.title}</h3>
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getStatusBadgeClass(session.status)}`}>
                    {getStatusLabel(session.status)}
                  </span>
                </div>
              </div>

              {/* Description */}
              {session.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {session.description}
                </p>
              )}

              {/* Stats */}
              <div className="flex gap-4 mb-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">{session.questions.length}</span> Fragen
                </div>
                <div>
                  <span className="font-medium">{getResponseCount(session.id)}</span> Antworten
                </div>
              </div>

              {/* Meta Info */}
              <div className="text-xs text-gray-500 mb-4">
                <div>Erstellt: {formatDate(session.createdAt)}</div>
                {session.startedAt && (
                  <div>Gestartet: {formatDate(session.startedAt)}</div>
                )}
                {session.endedAt && (
                  <div>Beendet: {formatDate(session.endedAt)}</div>
                )}
              </div>

              {/* Access Code */}
              {session.status === 'active' && (
                <div className="mb-4 p-2 bg-blue-50 rounded text-center">
                  <div className="text-xs text-gray-600 mb-1">Access Code</div>
                  <div className="text-2xl font-bold text-blue-600 tracking-wider">
                    {session.accessCode}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/mentor/session/${session.id}`)}
                  className="flex-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Details
                </button>

                {session.status === 'draft' && (
                  <button
                    onClick={() => onStartSession(session.id)}
                    className="flex-1 px-3 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    Starten
                  </button>
                )}

                {session.status === 'active' && (
                  <button
                    onClick={() => onEndSession(session.id)}
                    className="flex-1 px-3 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                  >
                    Beenden
                  </button>
                )}

                {session.status === 'draft' && (
                  <button
                    onClick={() => {
                      if (confirm('Session wirklich löschen?')) {
                        onDeleteSession(session.id);
                      }
                    }}
                    className="px-3 py-2 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                  >
                    Löschen
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
