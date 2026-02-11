import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { SessionList } from '../components/mentor';
import { Button, Card, CardHeader, CardBody, Loader } from '../components/shared';
import type { MentorSession } from '../types';
import { dbService } from '../services/dbService';
import { LOGO_URL } from '../constants';

const MentorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { mentor, logout } = useAuth();
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    draft: 0,
    ended: 0,
    totalResponses: 0
  });

  useEffect(() => {
    loadSessions();
  }, [mentor]);

  const loadSessions = async () => {
    if (!mentor) return;

    setIsLoading(true);
    try {
      const mentorSessions = await dbService.getMentorSessions(mentor.id);
      setSessions(mentorSessions);
      calculateStats(mentorSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = async (sessions: MentorSession[]) => {
    const total = sessions.length;
    const active = sessions.filter((s) => s.status === 'active').length;
    const draft = sessions.filter((s) => s.status === 'draft').length;
    const ended = sessions.filter((s) => s.status === 'ended').length;

    let totalResponses = 0;
    for (const session of sessions) {
      const responses = await dbService.getSessionResponses(session.id);
      totalResponses += responses.length;
    }

    setStats({ total, active, draft, ended, totalResponses });
  };

  const handleCreateSession = () => {
    navigate('/mentor/create');
  };

  const handleTemplates = () => {
    navigate('/mentor/templates');
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (window.confirm('Session wirklich löschen?')) {
      await dbService.deleteSession(sessionId);
      loadSessions();
    }
  };

  const handleStartSession = async (sessionId: string) => {
    await dbService.updateSessionStatus(sessionId, 'active');
    loadSessions();
  };

  const handleEndSession = async (sessionId: string) => {
    await dbService.updateSessionStatus(sessionId, 'ended');
    loadSessions();
  };

  return (
    <div className="min-h-screen bg-gradient">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="2b ahead Logo" className="h-8" />
              <div>
                <h1 className="font-bold text-xl text-primary">Live Feedback Dashboard</h1>
                <p className="text-sm text-gray-600">Willkommen, {mentor?.name}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => navigate('/')}>
                Home
              </Button>
              <Button variant="outline" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardBody>
              <div className="text-3xl font-bold text-primary mb-1">{stats.total}</div>
              <div className="text-sm text-gray-600">Gesamt Sessions</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="text-3xl font-bold text-green-600 mb-1">{stats.active}</div>
              <div className="text-sm text-gray-600">Aktive Sessions</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="text-3xl font-bold text-yellow-600 mb-1">{stats.draft}</div>
              <div className="text-sm text-gray-600">Entwürfe</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="text-3xl font-bold text-gray-600 mb-1">{stats.ended}</div>
              <div className="text-sm text-gray-600">Beendet</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="text-3xl font-bold text-blue-600 mb-1">{stats.totalResponses}</div>
              <div className="text-sm text-gray-600">Antworten</div>
            </CardBody>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <h2 className="text-xl font-bold text-gray-900">Schnellaktionen</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={handleCreateSession}
                className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <div className="text-4xl">➕</div>
                <div className="font-semibold text-gray-900 group-hover:text-primary">
                  Neue Session erstellen
                </div>
                <div className="text-sm text-gray-500 text-center">
                  Erstelle eine neue Feedback-Session von Grund auf
                </div>
              </button>

              <button
                onClick={handleTemplates}
                className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <div className="text-4xl">📋</div>
                <div className="font-semibold text-gray-900 group-hover:text-primary">
                  Aus Template erstellen
                </div>
                <div className="text-sm text-gray-500 text-center">
                  Nutze vorgefertigte Templates für schnelle Sessions
                </div>
              </button>

              <button
                onClick={() => navigate('/')}
                className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <div className="text-4xl">📊</div>
                <div className="font-semibold text-gray-900 group-hover:text-primary">
                  Alle Analysen
                </div>
                <div className="text-sm text-gray-500 text-center">
                  Übersicht über alle Session-Analysen
                </div>
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Sessions List */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Meine Sessions</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleTemplates}>
                  Templates
                </Button>
                <Button size="sm" onClick={handleCreateSession}>
                  Neue Session
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardBody>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader size="lg" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Noch keine Sessions
                </h3>
                <p className="text-gray-600 mb-6">
                  Erstelle deine erste Feedback-Session und starte durch!
                </p>
                <Button onClick={handleCreateSession}>Jetzt Session erstellen</Button>
              </div>
            ) : (
              <SessionList
                sessions={sessions}
                onDeleteSession={handleDeleteSession}
                onStartSession={handleStartSession}
                onEndSession={handleEndSession}
              />
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default MentorDashboard;
