# Services - Beispiele

Praktische Beispiele für die Verwendung der Services.

## 1. Session erstellen und starten

```typescript
import { dbService, qrService } from './services';

// Session erstellen
const newSession = {
  id: dbService.generateId('session'),
  mentorId: mentor.id,
  title: "Workshop Feedback",
  description: "Feedback für unseren KI-Workshop",
  createdAt: Date.now(),
  status: 'draft',
  accessCode: dbService.generateAccessCode(),
  questions: [
    {
      id: 'q1',
      type: 'scale',
      question: 'Wie zufrieden bist du mit dem Workshop?',
      scaleMin: 1,
      scaleMax: 10,
      scaleLabels: { min: 'Sehr unzufrieden', max: 'Sehr zufrieden' },
      required: true,
      order: 1
    },
    {
      id: 'q2',
      type: 'text',
      question: 'Was hat dir am besten gefallen?',
      aiAnalysis: true,
      required: false,
      order: 2
    }
  ],
  settings: {
    showLiveResults: true,
    allowAnonymous: true,
    requireEmail: false,
    allowMultipleSubmissions: false
  }
};

// Session speichern
await dbService.saveSession(newSession);

// QR Code generieren
const qrCode = await qrService.generateSessionQRCode(
  newSession.id,
  newSession.accessCode
);

// Session starten
await dbService.updateSessionStatus(newSession.id, 'active');
```

---

## 2. Realtime Session Monitoring

```typescript
import { dbService } from './services';
import { useEffect, useState } from 'react';

function SessionMonitor({ sessionId }) {
  const [session, setSession] = useState(null);
  const [responses, setResponses] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    // Subscribe to session updates
    const unsubSession = dbService.subscribeToSession(
      sessionId,
      setSession
    );

    // Subscribe to responses
    const unsubResponses = dbService.subscribeToSessionResponses(
      sessionId,
      setResponses
    );

    // Subscribe to analytics
    const unsubAnalytics = dbService.subscribeToAnalytics(
      sessionId,
      setAnalytics
    );

    // Cleanup
    return () => {
      unsubSession();
      unsubResponses();
      unsubAnalytics();
    };
  }, [sessionId]);

  return (
    <div>
      <h2>{session?.title}</h2>
      <p>Status: {session?.status}</p>
      <p>Antworten: {responses.length}</p>
      <p>NPS Score: {analytics?.npsScore || 'N/A'}</p>
    </div>
  );
}
```

---

## 3. Antwort einreichen (Participant)

```typescript
import { dbService, utils } from './services';

async function submitResponse(sessionId, answers, email) {
  const response = {
    id: utils.generateId('response'),
    sessionId,
    participantEmail: email || undefined,
    submittedAt: Date.now(),
    answers: answers.map(a => ({
      questionId: a.questionId,
      value: a.value,
      timestamp: Date.now()
    })),
    metadata: utils.getMetadata() // Browser, Device, UserAgent
  };

  await dbService.saveResponse(response);
  return response;
}

// Verwendung
const answers = [
  { questionId: 'q1', value: 9 },
  { questionId: 'q2', value: 'Die praktischen Übungen!' }
];

await submitResponse('session_123', answers, 'user@example.com');
```

---

## 4. AI Analytics generieren

```typescript
import { dbService, aiService } from './services';

async function generateAnalytics(sessionId) {
  // Session und Responses laden
  const session = await dbService.getSession(sessionId);
  const responses = await dbService.getSessionResponses(sessionId);

  if (!session || responses.length === 0) {
    console.log('Nicht genug Daten für Analytics');
    return;
  }

  // AI Analytics generieren
  const aiAnalytics = await aiService.generateFullAnalytics(
    sessionId,
    session.title,
    session.description,
    responses
  );

  // Mit bestehenden Analytics zusammenführen
  const existingAnalytics = await dbService.getAnalytics(sessionId);

  const fullAnalytics = {
    ...existingAnalytics,
    ...aiAnalytics,
    sessionId,
    totalResponses: responses.length,
    updatedAt: Date.now()
  };

  // Speichern
  await dbService.saveAnalytics(fullAnalytics);

  console.log('Analytics generiert:', fullAnalytics);
  return fullAnalytics;
}
```

---

## 5. Live Dashboard mit Auto-Refresh

```typescript
import { dbService, aiService, utils } from './services';
import { useEffect, useState } from 'react';

function LiveDashboard({ sessionId }) {
  const [responses, setResponses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  // Realtime Responses
  useEffect(() => {
    const unsubscribe = dbService.subscribeToSessionResponses(
      sessionId,
      (newResponses) => {
        setResponses(newResponses);
        setLastUpdate(Date.now());
      }
    );
    return () => unsubscribe();
  }, [sessionId]);

  // Auto-Regenerate Analytics bei neuen Antworten
  useEffect(() => {
    const regenerateAnalytics = utils.debounce(async () => {
      if (responses.length === 0) return;

      const session = await dbService.getSession(sessionId);
      const newAnalytics = await aiService.generateFullAnalytics(
        sessionId,
        session.title,
        session.description,
        responses
      );

      await dbService.saveAnalytics(newAnalytics);
    }, 5000); // 5 Sekunden debounce

    regenerateAnalytics();
  }, [responses]);

  // Subscribe to Analytics
  useEffect(() => {
    const unsubscribe = dbService.subscribeToAnalytics(
      sessionId,
      setAnalytics
    );
    return () => unsubscribe();
  }, [sessionId]);

  return (
    <div>
      <h2>Live Dashboard</h2>
      <p>Letztes Update: {utils.getRelativeTime(lastUpdate)}</p>
      <p>Antworten: {responses.length}</p>

      {analytics && (
        <div>
          <h3>Key Insights</h3>
          <ul>
            {analytics.keyInsights.map((insight, i) => (
              <li key={i}>{insight}</li>
            ))}
          </ul>

          <h3>Top Concerns</h3>
          <ul>
            {analytics.topConcerns.map((concern, i) => (
              <li key={i}>{concern}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

---

## 6. QR Code Share & Print

```typescript
import { qrService } from './services';

async function shareSession(session) {
  // 1. QR Code generieren
  const qrDataUrl = await qrService.generateSessionQRCode(
    session.id,
    session.accessCode
  );

  // 2. Option: Web Share API (mit Fallback)
  const shared = await qrService.shareSession(
    session.title,
    session.accessCode
  );

  if (shared) {
    console.log('Via Share API geteilt');
  } else {
    console.log('Link in Zwischenablage kopiert (Fallback)');
  }

  // 3. Option: QR Code drucken
  qrService.printQRCode(
    session.title,
    session.accessCode,
    qrDataUrl,
    true // Mit Anleitung
  );

  // 4. Option: QR Code download
  await qrService.downloadQRCode(session.title, qrDataUrl);
}
```

---

## 7. PDF Report exportieren

```typescript
import { dbService, pdfService } from './services';

async function exportReport(sessionId) {
  // Daten laden
  const session = await dbService.getSession(sessionId);
  const responses = await dbService.getSessionResponses(sessionId);
  const analytics = await dbService.getAnalytics(sessionId);

  // PDF generieren und downloaden
  await pdfService.exportSessionReport(session, responses, analytics);
}

// Multi-Session Analytics Report
async function exportMentorReport(mentorId, mentorName) {
  const sessions = await dbService.getMentorSessions(mentorId);
  const allResponses = await Promise.all(
    sessions.map(s => dbService.getSessionResponses(s.id))
  ).then(results => results.flat());

  await pdfService.exportAnalyticsReport(
    sessions,
    allResponses,
    mentorName
  );
}
```

---

## 8. NPS Score berechnen und visualisieren

```typescript
import { utils } from './services';

function NPSAnalysis({ responses, questionId }) {
  // NPS-Werte aus Antworten extrahieren
  const npsValues = responses
    .map(r => r.answers.find(a => a.questionId === questionId))
    .filter(a => a && typeof a.value === 'number')
    .map(a => a.value as number);

  // NPS berechnen
  const npsBreakdown = utils.calculateNPS(npsValues);

  return (
    <div>
      <h3>NPS Score: {npsBreakdown.score}</h3>
      <p>Label: {utils.getNPSLabel(npsBreakdown.score)}</p>

      <div style={{ color: utils.getNPSColor(npsBreakdown.score) }}>
        <p>Promoters (9-10): {npsBreakdown.promoters}</p>
        <p>Passives (7-8): {npsBreakdown.passives}</p>
        <p>Detractors (0-6): {npsBreakdown.detractors}</p>
      </div>
    </div>
  );
}
```

---

## 9. Chart Data für Visualisierungen

```typescript
import { utils } from './services';
import { BarChart, Bar, XAxis, YAxis } from 'recharts';

function QuestionChart({ responses, question }) {
  // Chart Data generieren
  const chartData = utils.generateChartData(
    responses,
    question.id,
    question.type
  );

  return (
    <div>
      <h3>{question.question}</h3>
      <BarChart width={600} height={300} data={chartData}>
        <XAxis dataKey="name" />
        <YAxis />
        <Bar dataKey="value" fill="#3b82f6" />
      </BarChart>

      <ul>
        {chartData.map(point => (
          <li key={point.name}>
            {point.name}: {point.value} ({point.percentage?.toFixed(1)}%)
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

## 10. Session duplizieren

```typescript
import { dbService } from './services';

async function duplicateSession(originalSessionId, mentorId) {
  // Session duplizieren (mit neuem Access Code)
  const duplicatedSession = await dbService.duplicateSession(
    originalSessionId,
    mentorId
  );

  console.log('Neue Session:', duplicatedSession.id);
  console.log('Neuer Access Code:', duplicatedSession.accessCode);

  return duplicatedSession;
}
```

---

## 11. Batch Operations

```typescript
import { dbService } from './services';

async function cleanupOldResponses(sessionId, keepLastN = 100) {
  const responses = await dbService.getSessionResponses(sessionId);

  if (responses.length <= keepLastN) {
    console.log('Keine Bereinigung nötig');
    return;
  }

  // Älteste Responses löschen
  const toDelete = responses
    .slice(keepLastN)
    .map(r => r.id);

  await dbService.batchDeleteResponses(toDelete);

  console.log(`${toDelete.length} alte Responses gelöscht`);
}
```

---

## 12. Error Handling Best Practices

```typescript
import { dbService, aiService } from './services';

async function safeAnalyticsGeneration(sessionId) {
  try {
    const session = await dbService.getSession(sessionId);

    if (!session) {
      throw new Error('Session nicht gefunden');
    }

    const responses = await dbService.getSessionResponses(sessionId);

    if (responses.length === 0) {
      console.warn('Keine Antworten vorhanden');
      return null;
    }

    const analytics = await aiService.generateFullAnalytics(
      sessionId,
      session.title,
      session.description,
      responses
    );

    await dbService.saveAnalytics(analytics);
    return analytics;

  } catch (error) {
    console.error('Analytics Generation Error:', error);

    // Fallback: Basis-Analytics ohne AI
    const responses = await dbService.getSessionResponses(sessionId);
    return {
      sessionId,
      totalResponses: responses.length,
      keyInsights: ['Automatische Analyse fehlgeschlagen'],
      updatedAt: Date.now()
    };
  }
}
```

---

## 13. Local Storage für Session State

```typescript
import { utils } from './services';

// Session State speichern
function saveSessionState(sessionId, state) {
  utils.saveToLocalStorage(`session_${sessionId}`, state);
}

// Session State laden
function loadSessionState(sessionId) {
  return utils.getFromLocalStorage(`session_${sessionId}`);
}

// Verwendung in Component
function SessionBuilder({ sessionId }) {
  const [formState, setFormState] = useState(() => {
    return loadSessionState(sessionId) || {
      title: '',
      description: '',
      questions: []
    };
  });

  // Auto-save mit debounce
  useEffect(() => {
    const debouncedSave = utils.debounce(() => {
      saveSessionState(sessionId, formState);
    }, 1000);

    debouncedSave();
  }, [formState]);

  // ...
}
```

---

## Weitere Tipps

### Performance Optimierung
```typescript
// Debounce für Suche
const debouncedSearch = utils.debounce(async (term) => {
  const results = await searchFunction(term);
  setResults(results);
}, 300);

// Throttle für Scroll Events
const throttledScroll = utils.throttle(() => {
  console.log('Scroll event');
}, 100);
```

### Validierung
```typescript
import { utils } from './services';

// Email validieren
if (!utils.validateEmail(email)) {
  console.error('Ungültige Email');
}

// Access Code validieren
if (!utils.validateAccessCode(code)) {
  console.error('Access Code muss 6 Ziffern haben');
}
```

### Device Detection
```typescript
import { utils } from './services';

if (utils.isMobile()) {
  // Mobile-optimierte UI
}

const deviceType = utils.getDeviceType(); // 'mobile' | 'tablet' | 'desktop'
const metadata = utils.getMetadata();
```

---

**Viel Erfolg beim Entwickeln!**
