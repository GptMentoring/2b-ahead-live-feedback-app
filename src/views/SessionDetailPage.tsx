import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { SessionDetail } from '../components/mentor';
import { Button, Loader } from '../components/shared';
import type { MentorSession } from '../types';
import { dbService } from '../services/dbService';
import { LOGO_URL } from '../constants';

const SessionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { mentor } = useAuth();
  const [session, setSession] = useState<MentorSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSession();
  }, [id]);

  const loadSession = async () => {
    if (!id || !mentor) return;

    setIsLoading(true);
    setError('');

    try {
      const sessionData = await dbService.getSession(id);

      if (!sessionData) {
        setError('Session nicht gefunden');
        return;
      }

      // Check if mentor owns this session
      if (sessionData.mentorId !== mentor.id) {
        setError('Du hast keine Berechtigung, diese Session zu sehen');
        return;
      }

      setSession(sessionData);
    } catch (err) {
      console.error('Error loading session:', err);
      setError('Fehler beim Laden der Session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartSession = async (sessionId: string) => {
    await dbService.updateSessionStatus(sessionId, 'active');
    loadSession();
  };

  const handleEndSession = async (sessionId: string) => {
    await dbService.updateSessionStatus(sessionId, 'ended');
    loadSession();
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (window.confirm('Session wirklich löschen?')) {
      await dbService.deleteSession(sessionId);
      navigate('/mentor');
    }
  };

  const handleBack = () => {
    navigate('/mentor');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient flex items-center justify-center">
        <div className="text-center">
          <Loader size="lg" />
          <p className="text-lg text-gray-700 mt-4">Lade Session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient">
        <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="2b ahead Logo" className="h-8" />
              <h1 className="font-bold text-xl text-primary">Live Feedback</h1>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Fehler</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={handleBack}>Zurück zum Dashboard</Button>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="text-gray-600 hover:text-primary transition-colors"
              >
                ←
              </button>
              <img src={LOGO_URL} alt="2b ahead Logo" className="h-8" />
              <div>
                <h1 className="font-bold text-xl text-primary">Session Details</h1>
                <p className="text-sm text-gray-600">{session.title}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleBack}>
                Zurück
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Session Detail Component */}
      <div className="container mx-auto px-4 py-8">
        <SessionDetail
          session={session}
          onStartSession={handleStartSession}
          onEndSession={handleEndSession}
          onDeleteSession={handleDeleteSession}
        />
      </div>
    </div>
  );
};

export default SessionDetailPage;
