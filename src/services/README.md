# Live Feedback App - Services Layer

Die komplette Services-Schicht für die 2b AHEAD Live Feedback App.

## Übersicht

### 1. Firebase Service (`firebaseService.ts`)
Firebase Konfiguration und Initialisierung.

**Features:**
- Firebase App Initialisierung
- Firestore Database Export
- Auth Export

**Verwendung:**
```typescript
import { db, auth } from './services/firebaseService';
```

---

### 2. Database Service (`dbService.ts`)
Zentrale Datenbank-Operationen für alle Collections.

**Features:**
- **Mentor Operations:** getMentor, saveMentor, getAllMentors
- **Session Operations:** getSession, saveSession, updateSessionStatus, getMentorSessions, deleteSession
- **Response Operations:** saveResponse, getSessionResponses, deleteResponse
- **Analytics Operations:** getAnalytics, saveAnalytics, updateAnalytics
- **Realtime Listeners:** subscribeToSession, subscribeToSessionResponses, subscribeToAnalytics
- **Batch Operations:** batchDeleteResponses, duplicateSession
- **Query Helpers:** getActiveSessions, getRecentResponses, getSessionResponseCount

**Verwendung:**
```typescript
import { dbService } from './services/dbService';

// Session laden
const session = await dbService.getSession(sessionId);

// Realtime Updates
const unsubscribe = dbService.subscribeToSessionResponses(
  sessionId,
  (responses) => console.log(responses)
);
```

---

### 3. AI Service (`aiService.ts`)
KI-gestützte Analyse und Insights-Generierung.

**Features:**
- **Text Analysis:** analyzeText, analyzeBatchTexts
- **Sentiment Analysis:** analyzeSentiment (mit Distribution & Score)
- **Key Insights Extraction:** extractKeyInsights
- **Common Themes Extraction:** extractCommonThemes
- **Top Concerns Extraction:** extractTopConcerns
- **Recommendations:** generateRecommendations
- **Session Summary:** generateSessionSummary
- **Full Analytics:** generateFullAnalytics
- **Question Analysis:** analyzeQuestionResponses

**Verwendung:**
```typescript
import { aiService } from './services/aiService';

// Sentiment analysieren
const sentiment = await aiService.analyzeSentiment(responses, questionId);

// Komplette Analytics generieren
const analytics = await aiService.generateFullAnalytics(
  sessionId,
  sessionTitle,
  sessionDescription,
  responses
);
```

---

### 4. QR Code Service (`qrService.ts`)
QR-Code Generierung und Sharing-Funktionen.

**Features:**
- **QR Code Generation:** generateQRCode, generateSessionQRCode, generateQRCodeCanvas
- **Access Code:** generateAccessCode, validateAccessCode, formatAccessCode
- **Share Links:** generateShareLink, generateSessionShareData
- **Web Share API:** shareSession (mit Clipboard Fallback)
- **Download & Print:** downloadQRCode, printQRCode
- **Utilities:** copyAccessCode, copyShareLink

**Verwendung:**
```typescript
import { qrService } from './services/qrService';

// QR Code für Session generieren
const qrDataUrl = await qrService.generateSessionQRCode(sessionId, accessCode);

// Session teilen
const success = await qrService.shareSession(sessionTitle, accessCode);

// QR Code drucken
qrService.printQRCode(sessionTitle, accessCode, qrDataUrl, true);
```

---

### 5. PDF Service (`pdfService.ts`)
PDF-Export für Reports und Analytics.

**Features:**
- **Session Report:** exportSessionReport (mit Analytics, Insights, Q&A)
- **Analytics Report:** exportAnalyticsReport (Multi-Session Übersicht)
- **Quick Export:** exportResponses (Schneller Antworten-Export)
- **Helper Methods:** translateStatus, translateQuestionType, formatAnswerValue

**Verwendung:**
```typescript
import { pdfService } from './services/pdfService';

// Session Report exportieren
await pdfService.exportSessionReport(session, responses, analytics);

// Analytics Report für Mentor
await pdfService.exportAnalyticsReport(sessions, allResponses, mentorName);
```

---

### 6. Utils Service (`utils.ts`)
Hilfsfunktionen für Formatierung, Berechnungen und Validierung.

**Features:**
- **Date & Time:** formatDate, formatTime, formatDateTime, getRelativeTime, getDuration
- **Statistics:** calculateAverage, calculateMedian, calculateMode, calculateStandardDeviation
- **NPS:** calculateNPS, getNPSLabel, getNPSColor
- **Chart Data:** generateChartData
- **Validation:** validateEmail, validateAccessCode, validateUrl, isValidNumber
- **Browser & Device:** detectBrowser, detectDevice, isMobile, isTablet, getDeviceType
- **String Utilities:** truncate, capitalize, slugify, generateId
- **Array Utilities:** unique, groupBy, sortBy, shuffle
- **Number Formatting:** formatNumber, formatPercentage
- **Colors:** getSentimentColor, getScaleColor
- **Local Storage:** saveToLocalStorage, getFromLocalStorage, removeFromLocalStorage
- **Performance:** debounce, throttle

**Verwendung:**
```typescript
import { utils } from './services/utils';

// NPS berechnen
const npsBreakdown = utils.calculateNPS([9, 8, 10, 7, 6, 9, 10]);

// Chart Data generieren
const chartData = utils.generateChartData(responses, questionId, 'scale');

// Device Detection
const metadata = utils.getMetadata();

// Relative Zeit
const timeAgo = utils.getRelativeTime(timestamp);
```

---

## Installation

Die Services benötigen folgende Dependencies:

```bash
npm install firebase qrcode jspdf jspdf-autotable @google/genai
```

---

## Umgebungsvariablen

Erstelle eine `.env` Datei im Root:

```env
# Firebase Config
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# Google Gemini AI
API_KEY=your_gemini_api_key
```

---

## Architektur

```
services/
├── firebaseService.ts   # Firebase Setup
├── dbService.ts         # Database CRUD + Realtime
├── aiService.ts         # AI Analysis
├── qrService.ts         # QR & Sharing
├── pdfService.ts        # PDF Export
├── utils.ts             # Utilities
└── index.ts             # Central Export
```

---

## Best Practices

### Error Handling
Alle Services werfen aussagekräftige Fehler:

```typescript
try {
  await dbService.saveSession(session);
} catch (error) {
  console.error(error.message); // "Fehler beim Speichern der Session."
}
```

### Realtime Listeners
Immer unsubscribe aufrufen:

```typescript
const unsubscribe = dbService.subscribeToSessionResponses(sessionId, callback);

// Cleanup
useEffect(() => {
  return () => unsubscribe();
}, []);
```

### AI Service
AI-Funktionen sind async und können fehlschlagen. Immer Fallbacks verwenden:

```typescript
const insights = await aiService.extractKeyInsights(responses, title);
// Returns: ["Insight 1", ...] oder ["Fehler bei der Analyse."]
```

---

## Testing

Empfohlene Tests:

1. **dbService:** Mock Firestore mit Firebase Testing Library
2. **aiService:** Mock Google AI API Calls
3. **qrService:** Jest Tests für Code Generation
4. **pdfService:** Snapshot Tests für PDF Structure
5. **utils:** Unit Tests für alle Berechnungen

---

## Troubleshooting

### Firebase Connection Failed
- Überprüfe `.env` Variablen
- Firebase Project muss Firestore aktiviert haben

### AI Service Returns Fallbacks
- Überprüfe `API_KEY` in `.env`
- Gemini API muss aktiviert sein
- Rate Limits beachten

### QR Code nicht scanbar
- Error Correction Level erhöhen
- Größe anpassen (min. 300x300px)
- Kontrast prüfen

---

## Lizenz

2b AHEAD - Internal Use Only
