import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import JoinSession from '../components/participant/JoinSession';
import FeedbackForm from '../components/participant/FeedbackForm';
import ThankYouScreen from '../components/participant/ThankYouScreen';
import { Loader } from '../components/shared';
import type { MentorSession, Response } from '../types';
import { dbService } from '../services/dbService';
import { LOGO_URL } from '../constants';

type FlowState = 'loading' | 'join' | 'feedback' | 'thanks' | 'error';

const ParticipantPage: React.FC = () => {
  const { accessCode } = useParams<{ accessCode: string }>();
  const navigate = useNavigate();
  const [flowState, setFlowState] = useState<FlowState>('loading');
  const [session, setSession] = useState<MentorSession | null>(null);
  const [participantEmail, setParticipantEmail] = useState<string | undefined>();
  const [error, setError] = useState('');

  useEffect(() => {
    if (accessCode) {
      loadSessionByAccessCode(accessCode);
    } else {
      setFlowState('join');
    }
  }, [accessCode]);

  const loadSessionByAccessCode = async (code: string) => {
    setFlowState('loading');
    setError('');

    try {
      const sessionData = await dbService.getSessionByAccessCode(code);

      if (!sessionData) {
        setError('Session nicht gefunden. Bitte überprüfe den Code.');
        setFlowState('error');
        return;
      }

      if (sessionData.status !== 'active') {
        setError('Diese Session ist nicht mehr aktiv.');
        setFlowState('error');
        return;
      }

      setSession(sessionData);
      setFlowState('feedback');
    } catch (err) {
      console.error('Error loading session:', err);
      setError('Fehler beim Laden der Session.');
      setFlowState('error');
    }
  };

  const handleJoinSession = async (sessionId: string, email?: string) => {
    setError('');
    setParticipantEmail(email);

    try {
      const sessionData = await dbService.getSession(sessionId);

      if (!sessionData) {
        setError('Session nicht gefunden');
        setFlowState('error');
        return;
      }

      if (sessionData.status !== 'active') {
        setError('Diese Session ist nicht mehr aktiv');
        setFlowState('error');
        return;
      }

      setSession(sessionData);
      setFlowState('feedback');
    } catch (err) {
      console.error('Error joining session:', err);
      setError('Fehler beim Beitreten der Session');
      setFlowState('error');
    }
  };

  const handleSessionLoaded = (loadedSession: MentorSession) => {
    setSession(loadedSession);
  };

  const handleSubmitFeedback = async (response: Omit<Response, 'id' | 'submittedAt'>) => {
    try {
      await dbService.saveResponse({
        ...response,
        id: `response_${Date.now()}`,
        submittedAt: Date.now()
      });
    } catch (err) {
      console.error('Error submitting feedback:', err);
      throw err;
    }
  };

  const handleSuccess = () => {
    setFlowState('thanks');
  };

  const handleNewResponse = () => {
    setFlowState('feedback');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  // Loading State
  if (flowState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient flex items-center justify-center">
        <div className="text-center">
          <Loader size="lg" />
          <p className="text-lg text-gray-700 mt-4">Lade Session...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (flowState === 'error') {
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
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Fehler</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={handleBackToHome}
              className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
            >
              Zur Startseite
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Join State
  if (flowState === 'join') {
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
        <div className="container mx-auto px-4 py-8">
          <JoinSession onJoin={handleJoinSession} onSessionLoaded={handleSessionLoaded} />
        </div>
      </div>
    );
  }

  // Feedback State
  if (flowState === 'feedback' && session) {
    return (
      <div className="min-h-screen bg-gradient">
        <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="2b ahead Logo" className="h-8" />
              <div>
                <h1 className="font-bold text-xl text-primary">Live Feedback</h1>
                <p className="text-sm text-gray-600">{session.title}</p>
              </div>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8">
          <FeedbackForm
            sessionId={session.id}
            questions={session.questions}
            participantEmail={participantEmail}
            onSubmit={handleSubmitFeedback}
            onSuccess={handleSuccess}
          />
        </div>
      </div>
    );
  }

  // Thanks State
  if (flowState === 'thanks' && session) {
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
        <div className="container mx-auto px-4 py-8">
          <ThankYouScreen
            session={session}
            showResults={session.settings.showLiveResults}
            onNewResponse={session.settings.allowMultipleSubmissions ? handleNewResponse : undefined}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default ParticipantPage;
