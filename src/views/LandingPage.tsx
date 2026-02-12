import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input, Card, CardBody } from '../components/shared';
import { LOGO_URL } from '../constants';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { mentor, login, register, logout } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleMentorAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isRegisterMode) {
        if (!name.trim()) {
          setError('Bitte gib deinen Namen ein');
          setIsLoading(false);
          return;
        }
        await register(email, password, name);
      } else {
        await login(email, password);
      }

      setShowLoginModal(false);
      setIsRegisterMode(false);
      setEmail('');
      setPassword('');
      setName('');
      navigate('/mentor');
    } catch (err: any) {
      setError(err.message || (isRegisterMode ? 'Registrierung fehlgeschlagen' : 'Login fehlgeschlagen'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setError('');
  };

  const handleJoinSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (accessCode.length === 6) {
      navigate(`/session/${accessCode.toUpperCase()}`);
    } else {
      setError('Bitte gib einen 6-stelligen Code ein');
    }
  };

  const features = [
    {
      icon: '🎯',
      title: 'Live Feedback',
      description: 'Sammle Feedback in Echtzeit während deiner Workshops und Trainings'
    },
    {
      icon: '📊',
      title: 'Instant Analytics',
      description: 'Erhalte sofort aussagekräftige Analysen und Visualisierungen'
    },
    {
      icon: '🤖',
      title: 'KI-Powered',
      description: 'Automatische Sentiment-Analyse und Insights durch künstliche Intelligenz'
    },
    {
      icon: '📱',
      title: 'Mobile First',
      description: 'Optimiert für alle Geräte - Teilnehmer brauchen nur ihr Smartphone'
    },
    {
      icon: '🔒',
      title: 'Datenschutz',
      description: 'DSGVO-konform und optional anonyme Teilnahme möglich'
    },
    {
      icon: '⚡',
      title: 'Einfach & Schnell',
      description: 'Keine Installation nötig - in 60 Sekunden startklar'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="2b ahead Logo" className="h-8" />
            <span className="font-bold text-xl text-primary">Live Feedback</span>
          </div>
          <div className="flex gap-3">
            {mentor ? (
              <>
                <Button variant="outline" onClick={() => navigate('/mentor')}>
                  Dashboard
                </Button>
                <Button variant="outline" onClick={logout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setShowJoinModal(true)}>
                  Session beitreten
                </Button>
                <Button onClick={() => setShowLoginModal(true)}>Als Mentor starten</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-black text-primary mb-6 animate-slide-in-down">
            Live Feedback für deine Workshops
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8 animate-slide-in-up">
            Sammle in Echtzeit strukturiertes Feedback von deinen Teilnehmern und erhalte
            automatisch KI-gestützte Analysen und Insights.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-scale-in">
            {mentor ? (
              <Button size="lg" onClick={() => navigate('/mentor/create')}>
                Neue Session erstellen
              </Button>
            ) : (
              <>
                <Button size="lg" onClick={() => setShowLoginModal(true)}>
                  Als Mentor starten
                </Button>
                <Button size="lg" variant="outline" onClick={() => setShowJoinModal(true)}>
                  Session beitreten
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-primary mb-12">
          Warum 2b ahead Live Feedback?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="hover:shadow-lg transition-shadow animate-slide-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardBody>
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-primary mb-12">
            So einfach geht's
          </h2>
          <div className="max-w-4xl mx-auto space-y-8">
            {[
              {
                step: '1',
                title: 'Session erstellen',
                description: 'Erstelle eine neue Feedback-Session mit individuellen Fragen'
              },
              {
                step: '2',
                title: 'Code teilen',
                description: 'Teile den 6-stelligen Zugangs-Code oder QR-Code mit deinen Teilnehmern'
              },
              {
                step: '3',
                title: 'Feedback sammeln',
                description: 'Teilnehmer geben ihr Feedback ab - komplett anonym oder mit Kontaktdaten'
              },
              {
                step: '4',
                title: 'Insights erhalten',
                description: 'Erhalte automatisch Analysen, Charts und KI-gestützte Empfehlungen'
              }
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start animate-slide-in-left">
                <div className="flex-shrink-0 w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2 text-gray-900">{item.title}</h3>
                  <p className="text-gray-600 text-lg">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 md:py-24 text-center">
        <div className="max-w-3xl mx-auto bg-primary text-white rounded-2xl p-8 md:p-12 animate-scale-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Bereit, besseres Feedback zu sammeln?
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Starte jetzt kostenlos und erlebe die Zukunft des Live-Feedbacks
          </p>
          {mentor ? (
            <Button size="lg" variant="outline" onClick={() => navigate('/mentor/create')}>
              Jetzt Session erstellen
            </Button>
          ) : (
            <Button size="lg" variant="outline" onClick={() => setShowLoginModal(true)}>
              Als Mentor starten
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 2b ahead ThinkTank GmbH. Alle Rechte vorbehalten.</p>
          <div className="flex gap-6 justify-center mt-4">
            <a href="https://2bahead.com" className="hover:text-primary transition-colors">
              Über uns
            </a>
            <a href="https://2bahead.com/datenschutz" className="hover:text-primary transition-colors">
              Datenschutz
            </a>
            <a href="https://2bahead.com/impressum" className="hover:text-primary transition-colors">
              Impressum
            </a>
          </div>
        </div>
      </footer>

      {/* Mentor Login/Register Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <Card className="w-full max-w-md animate-scale-in">
            <CardBody>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {isRegisterMode ? 'Als Mentor registrieren' : 'Als Mentor anmelden'}
                </h2>
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setIsRegisterMode(false);
                    setError('');
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleMentorAuth} className="space-y-4">
                {isRegisterMode && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Name
                    </label>
                    <Input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dein Name"
                      required={isRegisterMode}
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    E-Mail
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="deine@email.de"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Passwort
                  </label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isRegisterMode ? "Mindestens 6 Zeichen" : "Dein Passwort"}
                    required
                    minLength={6}
                  />
                  {isRegisterMode && (
                    <p className="text-xs text-gray-500 mt-1">Mindestens 6 Zeichen erforderlich</p>
                  )}
                </div>
                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>
                )}
                <Button type="submit" fullWidth disabled={isLoading}>
                  {isLoading
                    ? (isRegisterMode ? 'Registriere...' : 'Anmelden...')
                    : (isRegisterMode ? 'Registrieren' : 'Anmelden')}
                </Button>
                <div className="text-center">
                  <button
                    type="button"
                    onClick={toggleAuthMode}
                    className="text-sm text-primary hover:underline"
                  >
                    {isRegisterMode
                      ? 'Bereits registriert? Jetzt anmelden'
                      : 'Noch kein Account? Jetzt registrieren'}
                  </button>
                </div>
                <p className="text-sm text-gray-500 text-center">
                  Mit der {isRegisterMode ? 'Registrierung' : 'Anmeldung'} akzeptierst du unsere
                  Datenschutzbestimmungen
                </p>
              </form>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Join Session Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <Card className="w-full max-w-md animate-scale-in">
            <CardBody>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Session beitreten</h2>
                <button
                  onClick={() => setShowJoinModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleJoinSession} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    6-stelliger Zugangs-Code
                  </label>
                  <Input
                    type="text"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                    placeholder="ABC123"
                    maxLength={6}
                    required
                    className="text-center text-2xl font-bold tracking-widest"
                  />
                </div>
                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>
                )}
                <Button type="submit" fullWidth>
                  Beitreten
                </Button>
              </form>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
