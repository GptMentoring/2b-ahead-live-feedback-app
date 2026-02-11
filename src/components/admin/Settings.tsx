import React, { useState } from 'react';
import { Card, CardHeader, CardBody } from '../shared/Card';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { Modal } from '../shared/Modal';

interface AppSettings {
  appName: string;
  supportEmail: string;
  maxResponsesPerSession: number;
  enableAIAnalysis: boolean;
  autoDeleteOldSessions: boolean;
  sessionRetentionDays: number;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
}

interface NotificationSettings {
  emailOnNewResponse: boolean;
  emailOnSessionEnd: boolean;
  emailOnWeeklyReport: boolean;
  slackWebhookUrl: string;
}

interface APIKey {
  id: string;
  name: string;
  key: string;
  createdAt: number;
  lastUsed?: number;
}

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'app' | 'email' | 'notifications' | 'api'>('app');

  // App Settings State
  const [appSettings, setAppSettings] = useState<AppSettings>({
    appName: '2B Ahead Live Feedback',
    supportEmail: 'support@2bahead.de',
    maxResponsesPerSession: 1000,
    enableAIAnalysis: true,
    autoDeleteOldSessions: false,
    sessionRetentionDays: 365
  });

  // Email Templates State
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([
    {
      id: '1',
      name: 'Willkommens-Email',
      subject: 'Willkommen bei Live Feedback!',
      body: 'Hallo {{mentorName}},\n\nvielen Dank für Ihre Registrierung bei Live Feedback...'
    },
    {
      id: '2',
      name: 'Session gestartet',
      subject: 'Ihre Session ist jetzt live!',
      body: 'Hallo {{mentorName}},\n\nIhre Session "{{sessionTitle}}" ist jetzt aktiv...'
    }
  ]);

  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailOnNewResponse: true,
    emailOnSessionEnd: true,
    emailOnWeeklyReport: false,
    slackWebhookUrl: ''
  });

  // API Keys State
  const [apiKeys, setApiKeys] = useState<APIKey[]>([
    {
      id: '1',
      name: 'Production Key',
      key: 'sk_live_' + Math.random().toString(36).substring(2, 15),
      createdAt: Date.now(),
      lastUsed: Date.now() - 86400000
    }
  ]);

  const [isAPIKeyModalOpen, setIsAPIKeyModalOpen] = useState(false);
  const [newAPIKeyName, setNewAPIKeyName] = useState('');

  const handleSaveAppSettings = () => {
    // Save to localStorage or backend
    localStorage.setItem('appSettings', JSON.stringify(appSettings));
    alert('Einstellungen gespeichert!');
  };

  const handleSaveEmailTemplate = () => {
    if (!editingTemplate) return;

    if (editingTemplate.id) {
      // Update existing template
      setEmailTemplates(prev =>
        prev.map(t => (t.id === editingTemplate.id ? editingTemplate : t))
      );
    } else {
      // Create new template
      setEmailTemplates(prev => [
        ...prev,
        { ...editingTemplate, id: Date.now().toString() }
      ]);
    }

    setIsTemplateModalOpen(false);
    setEditingTemplate(null);
    alert('Email-Template gespeichert!');
  };

  const handleDeleteEmailTemplate = (id: string) => {
    if (window.confirm('Möchten Sie dieses Template wirklich löschen?')) {
      setEmailTemplates(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleSaveNotifications = () => {
    localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
    alert('Notification-Einstellungen gespeichert!');
  };

  const handleCreateAPIKey = () => {
    if (!newAPIKeyName.trim()) {
      alert('Bitte geben Sie einen Namen für den API-Key ein.');
      return;
    }

    const newKey: APIKey = {
      id: Date.now().toString(),
      name: newAPIKeyName,
      key: 'sk_live_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
      createdAt: Date.now()
    };

    setApiKeys(prev => [...prev, newKey]);
    setIsAPIKeyModalOpen(false);
    setNewAPIKeyName('');
    alert('API-Key erfolgreich erstellt!');
  };

  const handleDeleteAPIKey = (id: string) => {
    if (window.confirm('Möchten Sie diesen API-Key wirklich löschen?')) {
      setApiKeys(prev => prev.filter(k => k.id !== id));
    }
  };

  const handleCopyAPIKey = (key: string) => {
    navigator.clipboard.writeText(key);
    alert('API-Key in Zwischenablage kopiert!');
  };

  return (
    <div className="max-w-7xl mx-auto p-8 pb-32">
      {/* Header */}
      <header className="mb-12">
        <span className="text-[11px] font-black text-[#64162D] uppercase tracking-[0.4em] mb-2 block">
          Settings
        </span>
        <h1 className="text-5xl font-black tracking-tight text-gray-900">
          App Einstellungen
        </h1>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto">
        {[
          { id: 'app', label: 'App-Einstellungen', icon: '⚙️' },
          { id: 'email', label: 'Email-Templates', icon: '📧' },
          { id: 'notifications', label: 'Benachrichtigungen', icon: '🔔' },
          { id: 'api', label: 'API-Keys', icon: '🔑' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-3 rounded-2xl font-black text-sm transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#64162D] text-white shadow-lg'
                : 'bg-white text-gray-600 border-2 border-gray-200 hover:border-gray-300'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* App Settings Tab */}
      {activeTab === 'app' && (
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-black text-gray-900">
              Allgemeine Einstellungen
            </h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  App Name
                </label>
                <Input
                  type="text"
                  value={appSettings.appName}
                  onChange={(e) =>
                    setAppSettings({ ...appSettings, appName: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Support E-Mail
                </label>
                <Input
                  type="email"
                  value={appSettings.supportEmail}
                  onChange={(e) =>
                    setAppSettings({ ...appSettings, supportEmail: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Max. Responses pro Session
                </label>
                <Input
                  type="number"
                  value={appSettings.maxResponsesPerSession}
                  onChange={(e) =>
                    setAppSettings({
                      ...appSettings,
                      maxResponsesPerSession: parseInt(e.target.value)
                    })
                  }
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="enableAI"
                  checked={appSettings.enableAIAnalysis}
                  onChange={(e) =>
                    setAppSettings({
                      ...appSettings,
                      enableAIAnalysis: e.target.checked
                    })
                  }
                  className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
                />
                <label htmlFor="enableAI" className="text-sm font-bold text-gray-700">
                  AI-Analyse aktivieren
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="autoDelete"
                  checked={appSettings.autoDeleteOldSessions}
                  onChange={(e) =>
                    setAppSettings({
                      ...appSettings,
                      autoDeleteOldSessions: e.target.checked
                    })
                  }
                  className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
                />
                <label htmlFor="autoDelete" className="text-sm font-bold text-gray-700">
                  Alte Sessions automatisch löschen
                </label>
              </div>

              {appSettings.autoDeleteOldSessions && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Aufbewahrungsdauer (Tage)
                  </label>
                  <Input
                    type="number"
                    value={appSettings.sessionRetentionDays}
                    onChange={(e) =>
                      setAppSettings({
                        ...appSettings,
                        sessionRetentionDays: parseInt(e.target.value)
                      })
                    }
                  />
                </div>
              )}

              <Button onClick={handleSaveAppSettings} variant="primary">
                Einstellungen speichern
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Email Templates Tab */}
      {activeTab === 'email' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-gray-900">
                  Email-Templates
                </h2>
                <p className="text-sm text-gray-500 font-bold mt-1">
                  Verwalten Sie automatische Email-Benachrichtigungen
                </p>
              </div>
              <Button
                onClick={() => {
                  setEditingTemplate({
                    id: '',
                    name: '',
                    subject: '',
                    body: ''
                  });
                  setIsTemplateModalOpen(true);
                }}
                variant="primary"
                size="sm"
              >
                + Neues Template
              </Button>
            </div>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {emailTemplates.map((template) => (
                <div
                  key={template.id}
                  className="p-6 bg-gray-50 rounded-2xl"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-black text-gray-900">
                        {template.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        <strong>Betreff:</strong> {template.subject}
                      </p>
                      <p className="text-sm text-gray-500 mt-2 whitespace-pre-wrap line-clamp-3">
                        {template.body}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        onClick={() => {
                          setEditingTemplate(template);
                          setIsTemplateModalOpen(true);
                        }}
                        variant="secondary"
                        size="sm"
                      >
                        Bearbeiten
                      </Button>
                      <Button
                        onClick={() => handleDeleteEmailTemplate(template.id)}
                        variant="danger"
                        size="sm"
                      >
                        Löschen
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-black text-gray-900">
              Benachrichtigungs-Einstellungen
            </h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-6 max-w-2xl">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="emailNewResponse"
                    checked={notificationSettings.emailOnNewResponse}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailOnNewResponse: e.target.checked
                      })
                    }
                    className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
                  />
                  <label
                    htmlFor="emailNewResponse"
                    className="text-sm font-bold text-gray-700"
                  >
                    Email bei neuer Response
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="emailSessionEnd"
                    checked={notificationSettings.emailOnSessionEnd}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailOnSessionEnd: e.target.checked
                      })
                    }
                    className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
                  />
                  <label
                    htmlFor="emailSessionEnd"
                    className="text-sm font-bold text-gray-700"
                  >
                    Email bei Session-Ende
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="emailWeeklyReport"
                    checked={notificationSettings.emailOnWeeklyReport}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailOnWeeklyReport: e.target.checked
                      })
                    }
                    className="w-5 h-5 rounded border-2 border-gray-300 text-[#64162D]"
                  />
                  <label
                    htmlFor="emailWeeklyReport"
                    className="text-sm font-bold text-gray-700"
                  >
                    Wöchentlicher Report per Email
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Slack Webhook URL (optional)
                </label>
                <Input
                  type="url"
                  placeholder="https://hooks.slack.com/services/..."
                  value={notificationSettings.slackWebhookUrl}
                  onChange={(e) =>
                    setNotificationSettings({
                      ...notificationSettings,
                      slackWebhookUrl: e.target.value
                    })
                  }
                />
                <p className="text-xs text-gray-500 mt-2">
                  Verbinden Sie Slack für Echtzeit-Benachrichtigungen
                </p>
              </div>

              <Button onClick={handleSaveNotifications} variant="primary">
                Benachrichtigungen speichern
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* API Keys Tab */}
      {activeTab === 'api' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-gray-900">
                  API-Keys Management
                </h2>
                <p className="text-sm text-gray-500 font-bold mt-1">
                  Verwalten Sie API-Keys für externe Integrationen
                </p>
              </div>
              <Button
                onClick={() => setIsAPIKeyModalOpen(true)}
                variant="primary"
                size="sm"
              >
                + Neuer API-Key
              </Button>
            </div>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {apiKeys.length === 0 ? (
                <p className="text-center text-gray-400 py-8">
                  Keine API-Keys vorhanden
                </p>
              ) : (
                apiKeys.map((apiKey) => (
                  <div
                    key={apiKey.id}
                    className="p-6 bg-gray-50 rounded-2xl"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-black text-gray-900">
                          {apiKey.name}
                        </h3>
                        <div className="flex items-center gap-3 mt-3">
                          <code className="px-4 py-2 bg-gray-900 text-green-400 rounded-lg text-sm font-mono">
                            {apiKey.key}
                          </code>
                          <Button
                            onClick={() => handleCopyAPIKey(apiKey.key)}
                            variant="secondary"
                            size="sm"
                          >
                            Kopieren
                          </Button>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">
                          Erstellt:{' '}
                          {new Date(apiKey.createdAt).toLocaleDateString('de-DE')}
                          {apiKey.lastUsed && (
                            <>
                              {' · '}
                              Zuletzt verwendet:{' '}
                              {new Date(apiKey.lastUsed).toLocaleDateString('de-DE')}
                            </>
                          )}
                        </p>
                      </div>
                      <Button
                        onClick={() => handleDeleteAPIKey(apiKey.id)}
                        variant="danger"
                        size="sm"
                      >
                        Löschen
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Email Template Modal */}
      <Modal
        isOpen={isTemplateModalOpen}
        onClose={() => {
          setIsTemplateModalOpen(false);
          setEditingTemplate(null);
        }}
        title={editingTemplate?.id ? 'Template bearbeiten' : 'Neues Template'}
        size="lg"
      >
        {editingTemplate && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Template Name
              </label>
              <Input
                type="text"
                value={editingTemplate.name}
                onChange={(e) =>
                  setEditingTemplate({ ...editingTemplate, name: e.target.value })
                }
                placeholder="z.B. Willkommens-Email"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Email-Betreff
              </label>
              <Input
                type="text"
                value={editingTemplate.subject}
                onChange={(e) =>
                  setEditingTemplate({ ...editingTemplate, subject: e.target.value })
                }
                placeholder="z.B. Willkommen bei Live Feedback"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Email-Body
              </label>
              <textarea
                value={editingTemplate.body}
                onChange={(e) =>
                  setEditingTemplate({ ...editingTemplate, body: e.target.value })
                }
                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl text-sm font-bold focus:border-[#64162D] outline-none resize-none"
                rows={10}
                placeholder="Verwenden Sie {{mentorName}}, {{sessionTitle}}, etc."
              />
              <p className="text-xs text-gray-500 mt-2">
                Verfügbare Variablen: {'{'}
                {'{'}mentorName{'}'}
                {'}'}, {'{'}
                {'{'}sessionTitle{'}'}
                {'}'}, {'{'}
                {'{'}accessCode{'}'}
                {'}'}
              </p>
            </div>

            <div className="flex gap-4">
              <Button onClick={handleSaveEmailTemplate} variant="primary" fullWidth>
                Speichern
              </Button>
              <Button
                onClick={() => {
                  setIsTemplateModalOpen(false);
                  setEditingTemplate(null);
                }}
                variant="secondary"
                fullWidth
              >
                Abbrechen
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* API Key Modal */}
      <Modal
        isOpen={isAPIKeyModalOpen}
        onClose={() => {
          setIsAPIKeyModalOpen(false);
          setNewAPIKeyName('');
        }}
        title="Neuen API-Key erstellen"
        size="md"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              API-Key Name
            </label>
            <Input
              type="text"
              value={newAPIKeyName}
              onChange={(e) => setNewAPIKeyName(e.target.value)}
              placeholder="z.B. Production Key"
            />
          </div>

          <div className="flex gap-4">
            <Button onClick={handleCreateAPIKey} variant="primary" fullWidth>
              Erstellen
            </Button>
            <Button
              onClick={() => {
                setIsAPIKeyModalOpen(false);
                setNewAPIKeyName('');
              }}
              variant="secondary"
              fullWidth
            >
              Abbrechen
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
