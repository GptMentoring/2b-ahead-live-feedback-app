import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CreateSession } from '../components/mentor';
import { Button } from '../components/shared';
import type { MentorSession } from '../types';
import { LOGO_URL } from '../constants';

const CreateSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const { mentor } = useAuth();

  const handleCreateSession = async (sessionData: {
    title: string;
    description: string;
    questions: any[];
    settings: any;
  }) => {
    const newSession: MentorSession = {
      id: `session_${Date.now()}`,
      mentorId: mentor?.id || '',
      title: sessionData.title,
      description: sessionData.description,
      questions: sessionData.questions,
      settings: sessionData.settings,
      status: 'draft',
      accessCode: Math.floor(100000 + Math.random() * 900000).toString(),
      createdAt: Date.now()
    };
    await import('../services/dbService').then(({ dbService }) => dbService.saveSession(newSession));
    navigate(`/mentor/session/${newSession.id}`);
  };

  const handleBack = () => {
    navigate('/mentor');
  };

  return (
    <div className="min-h-screen bg-gradient">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="text-gray-600 hover:text-primary transition-colors text-2xl"
              >
                ←
              </button>
              <img src={LOGO_URL} alt="2b ahead Logo" className="h-8" />
              <div>
                <h1 className="font-bold text-xl text-primary">Neue Session erstellen</h1>
                <p className="text-sm text-gray-600">Erstelle eine neue Feedback-Session</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleBack}>
                Abbrechen
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <CreateSession
            onCreateSession={handleCreateSession}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateSessionPage;
