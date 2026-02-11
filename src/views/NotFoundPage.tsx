import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/shared';
import { LOGO_URL } from '../constants';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoToDashboard = () => {
    navigate('/mentor');
  };

  return (
    <div className="min-h-screen bg-gradient">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="2b ahead Logo" className="h-8" />
            <h1 className="font-bold text-xl text-primary">Live Feedback</h1>
          </div>
        </div>
      </header>

      {/* 404 Content */}
      <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="max-w-2xl w-full text-center animate-scale-in">
          {/* Error Code */}
          <div className="text-9xl font-black text-primary mb-8 animate-bounce">404</div>

          {/* Error Icon */}
          <div className="text-6xl mb-6">🔍</div>

          {/* Error Message */}
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Seite nicht gefunden</h1>
          <p className="text-xl text-gray-600 mb-8">
            Die Seite, nach der du suchst, existiert nicht oder wurde verschoben.
          </p>

          {/* Suggestions */}
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Was kannst du tun?</h2>
            <ul className="text-left space-y-3 text-gray-700">
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>Überprüfe die URL auf Tippfehler</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>Gehe zurück zur Startseite und versuche es erneut</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>Nutze die Navigation, um zur gewünschten Seite zu gelangen</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary font-bold">•</span>
                <span>
                  Wenn du eine Session beitreten möchtest, stelle sicher, dass du den
                  korrekten 6-stelligen Code hast
                </span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={handleGoHome}>
              Zur Startseite
            </Button>
            <Button size="lg" variant="outline" onClick={handleGoToDashboard}>
              Zum Dashboard
            </Button>
          </div>

          {/* Additional Help */}
          <div className="mt-12 text-sm text-gray-500">
            <p>Brauchst du Hilfe? Kontaktiere uns unter</p>
            <a
              href="mailto:info@2bahead.com"
              className="text-primary hover:underline font-semibold"
            >
              info@2bahead.com
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8 mt-auto">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 2b ahead ThinkTank GmbH. Alle Rechte vorbehalten.</p>
        </div>
      </footer>
    </div>
  );
};

export default NotFoundPage;
