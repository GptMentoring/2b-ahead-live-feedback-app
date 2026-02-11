import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SessionTemplate, Question, SessionSettings } from '../../types/index';

interface SessionTemplatesProps {
  onCreateFromTemplate: (template: SessionTemplate) => Promise<void>;
}

export default function SessionTemplates({ onCreateFromTemplate }: SessionTemplatesProps) {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<SessionTemplate | null>(null);
  const [loading, setLoading] = useState(false);

  // Default Templates
  const defaultTemplates: SessionTemplate[] = [
    {
      id: 'workshop-feedback',
      name: 'Workshop Feedback',
      description: 'Sammeln Sie Feedback zu Ihrem Workshop mit bewährten Fragen zur Zufriedenheit, Lernerfolg und Verbesserungsvorschlägen.',
      category: 'workshop',
      isDefault: true,
      settings: {
        showLiveResults: true,
        allowAnonymous: true,
        requireEmail: false,
        allowMultipleSubmissions: false
      },
      questions: [
        {
          type: 'scale',
          question: 'Wie zufrieden waren Sie insgesamt mit dem Workshop?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Sehr unzufrieden', max: 'Sehr zufrieden' },
          required: true,
          order: 0
        },
        {
          type: 'multiple_choice',
          question: 'Welche Aspekte des Workshops haben Ihnen am besten gefallen?',
          options: [
            'Inhalt und Themen',
            'Präsentationsstil',
            'Interaktive Übungen',
            'Praxisbeispiele',
            'Diskussionen'
          ],
          required: true,
          order: 1
        },
        {
          type: 'nps',
          question: 'Wie wahrscheinlich würden Sie diesen Workshop weiterempfehlen?',
          scaleMin: 0,
          scaleMax: 10,
          scaleLabels: { min: 'Unwahrscheinlich', max: 'Sehr wahrscheinlich' },
          required: true,
          order: 2
        },
        {
          type: 'text',
          question: 'Was können wir beim nächsten Mal verbessern?',
          aiAnalysis: true,
          required: false,
          order: 3
        },
        {
          type: 'emoji_rating',
          question: 'Wie fühlen Sie sich nach dem Workshop?',
          emojiSet: ['😞', '😐', '😊', '😄', '🤩'],
          required: false,
          order: 4
        }
      ]
    },
    {
      id: 'training-feedback',
      name: 'Training Feedback',
      description: 'Bewerten Sie die Effektivität Ihres Trainings mit Fragen zu Lernerfolg, Trainer-Performance und praktischer Anwendbarkeit.',
      category: 'training',
      isDefault: true,
      settings: {
        showLiveResults: true,
        allowAnonymous: false,
        requireEmail: true,
        allowMultipleSubmissions: false
      },
      questions: [
        {
          type: 'scale',
          question: 'Wie bewerten Sie die Kompetenz des Trainers?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Sehr schlecht', max: 'Sehr gut' },
          required: true,
          order: 0
        },
        {
          type: 'scale',
          question: 'Wie praxisrelevant waren die Trainingsinhalte?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Nicht relevant', max: 'Sehr relevant' },
          required: true,
          order: 1
        },
        {
          type: 'multiple_choice',
          question: 'Welche Trainingsmethoden haben Ihnen am meisten geholfen?',
          options: [
            'Präsentationen',
            'Praktische Übungen',
            'Gruppendiskussionen',
            'Fallstudien',
            'Selbststudium'
          ],
          required: true,
          order: 2
        },
        {
          type: 'text',
          question: 'Was haben Sie konkret gelernt, das Sie in der Praxis anwenden werden?',
          aiAnalysis: true,
          required: true,
          order: 3
        },
        {
          type: 'scale',
          question: 'Würden Sie weitere Trainings zu diesem Thema besuchen?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Auf keinen Fall', max: 'Auf jeden Fall' },
          required: false,
          order: 4
        }
      ]
    },
    {
      id: 'presentation-feedback',
      name: 'Präsentations-Feedback',
      description: 'Erhalten Sie schnelles Feedback zu Ihrer Präsentation mit Fokus auf Verständlichkeit und Engagement.',
      category: 'presentation',
      isDefault: true,
      settings: {
        showLiveResults: true,
        allowAnonymous: true,
        requireEmail: false,
        allowMultipleSubmissions: false
      },
      questions: [
        {
          type: 'emoji_rating',
          question: 'Wie hat Ihnen die Präsentation gefallen?',
          emojiSet: ['😞', '😐', '😊', '😄', '🤩'],
          required: true,
          order: 0
        },
        {
          type: 'scale',
          question: 'Wie verständlich waren die Inhalte?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Unklar', max: 'Sehr klar' },
          required: true,
          order: 1
        },
        {
          type: 'scale',
          question: 'Wie interessant fanden Sie die Präsentation?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Langweilig', max: 'Sehr interessant' },
          required: true,
          order: 2
        },
        {
          type: 'text',
          question: 'Was hat Sie am meisten angesprochen?',
          aiAnalysis: false,
          required: false,
          order: 3
        }
      ]
    },
    {
      id: 'meeting-feedback',
      name: 'Meeting Feedback',
      description: 'Optimieren Sie Ihre Meetings mit strukturiertem Feedback zu Effizienz, Moderation und Ergebnissen.',
      category: 'meeting',
      isDefault: true,
      settings: {
        showLiveResults: false,
        allowAnonymous: true,
        requireEmail: false,
        allowMultipleSubmissions: false
      },
      questions: [
        {
          type: 'scale',
          question: 'Wie effizient war das Meeting?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Ineffizient', max: 'Sehr effizient' },
          required: true,
          order: 0
        },
        {
          type: 'scale',
          question: 'Wie gut war die Moderation?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Schlecht', max: 'Sehr gut' },
          required: true,
          order: 1
        },
        {
          type: 'multiple_choice',
          question: 'Wurden die Meeting-Ziele erreicht?',
          options: ['Vollständig', 'Teilweise', 'Kaum', 'Gar nicht'],
          required: true,
          order: 2
        },
        {
          type: 'text',
          question: 'Was können wir beim nächsten Meeting besser machen?',
          aiAnalysis: true,
          required: false,
          order: 3
        }
      ]
    },
    {
      id: 'quick-pulse',
      name: 'Quick Pulse Check',
      description: 'Schnelle Stimmungsabfrage mit nur 3 Fragen für zwischendurch.',
      category: 'other',
      isDefault: true,
      settings: {
        showLiveResults: true,
        allowAnonymous: true,
        requireEmail: false,
        allowMultipleSubmissions: true
      },
      questions: [
        {
          type: 'emoji_rating',
          question: 'Wie geht es Ihnen gerade?',
          emojiSet: ['😞', '😐', '😊', '😄', '🤩'],
          required: true,
          order: 0
        },
        {
          type: 'scale',
          question: 'Wie motiviert fühlen Sie sich?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Unmotiviert', max: 'Sehr motiviert' },
          required: true,
          order: 1
        },
        {
          type: 'text',
          question: 'Was beschäftigt Sie aktuell?',
          aiAnalysis: false,
          required: false,
          order: 2
        }
      ]
    },
    {
      id: 'customer-satisfaction',
      name: 'Kunden-Zufriedenheit',
      description: 'Messen Sie die Zufriedenheit Ihrer Kunden mit einem umfassenden Feedback-Bogen.',
      category: 'other',
      isDefault: true,
      settings: {
        showLiveResults: false,
        allowAnonymous: false,
        requireEmail: true,
        allowMultipleSubmissions: false
      },
      questions: [
        {
          type: 'nps',
          question: 'Wie wahrscheinlich würden Sie uns weiterempfehlen?',
          scaleMin: 0,
          scaleMax: 10,
          scaleLabels: { min: 'Unwahrscheinlich', max: 'Sehr wahrscheinlich' },
          required: true,
          order: 0
        },
        {
          type: 'scale',
          question: 'Wie zufrieden sind Sie mit unserer Dienstleistung?',
          scaleMin: 1,
          scaleMax: 5,
          scaleLabels: { min: 'Sehr unzufrieden', max: 'Sehr zufrieden' },
          required: true,
          order: 1
        },
        {
          type: 'multiple_choice',
          question: 'Was schätzen Sie an unserem Service am meisten?',
          options: [
            'Qualität',
            'Geschwindigkeit',
            'Preis-Leistung',
            'Kundenservice',
            'Zuverlässigkeit'
          ],
          required: true,
          order: 2
        },
        {
          type: 'text',
          question: 'Was können wir verbessern?',
          aiAnalysis: true,
          required: false,
          order: 3
        }
      ]
    }
  ];

  const categories = [
    { id: 'all', label: 'Alle', icon: '📋' },
    { id: 'workshop', label: 'Workshop', icon: '👥' },
    { id: 'training', label: 'Training', icon: '🎓' },
    { id: 'presentation', label: 'Präsentation', icon: '📊' },
    { id: 'meeting', label: 'Meeting', icon: '🤝' },
    { id: 'other', label: 'Sonstiges', icon: '✨' }
  ];

  const filteredTemplates = selectedCategory === 'all'
    ? defaultTemplates
    : defaultTemplates.filter(t => t.category === selectedCategory);

  const handleUseTemplate = async (template: SessionTemplate) => {
    setLoading(true);
    try {
      await onCreateFromTemplate(template);
      navigate('/mentor/create-session');
    } catch (error) {
      console.error('Error using template:', error);
      alert('Fehler beim Laden des Templates');
    } finally {
      setLoading(false);
    }
  };

  const renderTemplateCard = (template: SessionTemplate) => (
    <div
      key={template.id}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => setSelectedTemplate(template)}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
        {template.isDefault && (
          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
            Standard
          </span>
        )}
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
        {template.description}
      </p>

      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
        <div>
          <span className="font-medium">{template.questions.length}</span> Fragen
        </div>
        <div>
          {template.settings.allowAnonymous ? '🔓 Anonym' : '🔒 Mit Login'}
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          handleUseTemplate(template);
        }}
        disabled={loading}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        Template verwenden
      </button>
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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Session Templates</h1>
        <p className="text-gray-600">
          Starten Sie schnell mit vorgefertigten Templates für verschiedene Feedback-Szenarien.
        </p>
      </div>

      {/* Category Filter */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              selectedCategory === category.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <span className="mr-2">{category.icon}</span>
            {category.label}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {filteredTemplates.map(renderTemplateCard)}
      </div>

      {/* Custom Template Card */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
        <h3 className="text-xl font-bold mb-2">Eigenes Template erstellen</h3>
        <p className="mb-4 text-purple-100">
          Erstellen Sie eine neue Session von Grund auf und passen Sie alle Fragen individuell an.
        </p>
        <button
          onClick={() => navigate('/mentor/create-session')}
          className="px-6 py-2 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition-colors font-medium"
        >
          Neue Session erstellen
        </button>
      </div>

      {/* Template Preview Modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {selectedTemplate.name}
                  </h2>
                  <p className="text-gray-600">{selectedTemplate.description}</p>
                </div>
                <button
                  onClick={() => setSelectedTemplate(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Settings */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Einstellungen</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <span className={selectedTemplate.settings.showLiveResults ? 'text-green-600' : 'text-gray-400'}>
                      {selectedTemplate.settings.showLiveResults ? '✓' : '✗'}
                    </span>
                    <span className="text-sm">Live-Ergebnisse</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className={selectedTemplate.settings.allowAnonymous ? 'text-green-600' : 'text-gray-400'}>
                      {selectedTemplate.settings.allowAnonymous ? '✓' : '✗'}
                    </span>
                    <span className="text-sm">Anonyme Teilnahme</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className={selectedTemplate.settings.requireEmail ? 'text-green-600' : 'text-gray-400'}>
                      {selectedTemplate.settings.requireEmail ? '✓' : '✗'}
                    </span>
                    <span className="text-sm">E-Mail erforderlich</span>
                  </li>
                </ul>
              </div>

              {/* Questions */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">
                  Fragen ({selectedTemplate.questions.length})
                </h3>
                <div className="space-y-4">
                  {selectedTemplate.questions.map((question, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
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

            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-end gap-3">
              <button
                onClick={() => setSelectedTemplate(null)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Schließen
              </button>
              <button
                onClick={() => handleUseTemplate(selectedTemplate)}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Lade...' : 'Template verwenden'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
