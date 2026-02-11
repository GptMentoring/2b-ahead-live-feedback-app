import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SessionTemplates } from '../components/mentor';
import { Button } from '../components/shared';
import type { SessionTemplate } from '../types';
import { LOGO_URL } from '../constants';

const TemplatesPage: React.FC = () => {
  const navigate = useNavigate();

  const handleCreateFromTemplate = async (template: SessionTemplate) => {
    // Navigate to create page with template data
    navigate('/mentor/create', { state: { template } });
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
                <h1 className="font-bold text-xl text-primary">Session Templates</h1>
                <p className="text-sm text-gray-600">
                  Wähle ein vorgefertigtes Template für deine Session
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleBack}>
                Zurück
              </Button>
              <Button onClick={() => navigate('/mentor/create')}>
                Leer erstellen
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Info Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8 animate-slide-in-down">
            <div className="flex gap-4">
              <div className="text-3xl">💡</div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Templates nutzen</h3>
                <p className="text-gray-700">
                  Spare Zeit mit vorgefertigten Feedback-Templates für verschiedene Szenarien.
                  Du kannst jedes Template nach der Auswahl noch individuell anpassen.
                </p>
              </div>
            </div>
          </div>

          {/* Templates Component */}
          <SessionTemplates onCreateFromTemplate={handleCreateFromTemplate} />
        </div>
      </div>
    </div>
  );
};

export default TemplatesPage;
