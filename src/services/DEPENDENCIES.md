# Required Dependencies for Services Layer

## NPM Packages

Installiere alle benötigten Packages:

```bash
npm install firebase @google/genai qrcode jspdf jspdf-autotable
```

### 1. Firebase (v10+)
**Verwendet in:** `firebaseService.ts`, `dbService.ts`

```bash
npm install firebase
```

**Features:**
- Firestore Database
- Authentication
- Realtime Listeners
- Batch Operations

---

### 2. Google Generative AI SDK
**Verwendet in:** `aiService.ts`

```bash
npm install @google/genai
```

**Features:**
- Gemini 3 Flash & Pro Models
- Text Analysis
- Sentiment Analysis
- Content Generation

---

### 3. QRCode
**Verwendet in:** `qrService.ts`

```bash
npm install qrcode
npm install --save-dev @types/qrcode  # TypeScript types
```

**Features:**
- QR Code Generation (Data URL)
- Canvas Support
- Error Correction Levels
- Custom Colors

---

### 4. jsPDF & jsPDF-AutoTable
**Verwendet in:** `pdfService.ts`

```bash
npm install jspdf jspdf-autotable
```

**Features:**
- PDF Generation
- Tables (autoTable)
- Text Formatting
- Multi-page Support

---

## TypeScript Types

Die meisten Packages haben bereits TypeScript-Support. Falls nicht:

```bash
npm install --save-dev @types/qrcode
```

---

## Environment Variables

Erstelle eine `.env` Datei im Root:

```env
# Firebase Configuration
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abc123

# Google Gemini AI
API_KEY=AIzaSy...
```

---

## Vite Configuration

Falls du Vite verwendest, stelle sicher dass ENV-Variablen richtig geladen werden:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  define: {
    'process.env.FIREBASE_API_KEY': JSON.stringify(process.env.FIREBASE_API_KEY),
    'process.env.FIREBASE_AUTH_DOMAIN': JSON.stringify(process.env.FIREBASE_AUTH_DOMAIN),
    'process.env.FIREBASE_PROJECT_ID': JSON.stringify(process.env.FIREBASE_PROJECT_ID),
    'process.env.FIREBASE_STORAGE_BUCKET': JSON.stringify(process.env.FIREBASE_STORAGE_BUCKET),
    'process.env.FIREBASE_MESSAGING_SENDER_ID': JSON.stringify(process.env.FIREBASE_MESSAGING_SENDER_ID),
    'process.env.FIREBASE_APP_ID': JSON.stringify(process.env.FIREBASE_APP_ID),
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY),
  }
});
```

---

## Firestore Rules

Empfohlene Security Rules für Firebase:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Mentors Collection
    match /mentors/{mentorId} {
      allow read: if true;
      allow write: if request.auth != null;
    }

    // Sessions Collection
    match /sessions/{sessionId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null
        && resource.data.mentorId == request.auth.uid;
    }

    // Responses Collection
    match /responses/{responseId} {
      allow read: if request.auth != null;
      allow create: if true; // Anonymous allowed
      allow delete: if request.auth != null;
    }

    // Analytics Collection
    match /analytics/{sessionId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

---

## Firebase Indexes

Erstelle diese Indexes in Firestore Console:

1. **sessions**
   - Collection: `sessions`
   - Fields: `mentorId` (ASC), `createdAt` (DESC)

2. **sessions (active)**
   - Collection: `sessions`
   - Fields: `status` (ASC), `startedAt` (DESC)

3. **responses**
   - Collection: `responses`
   - Fields: `sessionId` (ASC), `submittedAt` (DESC)

---

## Browser Compatibility

Die Services sind kompatibel mit:

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Hinweis:** QR Code Scanner benötigt HTTPS (außer localhost).

---

## Performance Hinweise

### Bundle Size Optimierung

```typescript
// Tree-shaking für Firebase
import { getFirestore, doc, getDoc } from 'firebase/firestore';
// Nicht: import * as firebase from 'firebase';

// Lazy Loading für PDF Service
const pdfService = await import('./services/pdfService');
```

### Gemini API Rate Limits

- Free Tier: 60 Requests / Minute
- Nutze Debouncing für häufige AI-Calls
- Batch Requests wenn möglich

---

## Testing Dependencies

Für Unit Tests:

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
npm install --save-dev @firebase/testing
```

---

## Optional: Additional Utilities

Falls mehr Features benötigt werden:

```bash
# Chart Library (für Visualisierungen)
npm install recharts

# Date Utilities
npm install date-fns

# Excel Export
npm install xlsx
```

---

## Troubleshooting

### Firebase Import Error
```
Cannot find module 'firebase/app'
```
**Lösung:** Stelle sicher dass Firebase v9+ installiert ist
```bash
npm install firebase@latest
```

### QRCode Canvas Error
```
Cannot read property 'getContext' of null
```
**Lösung:** Canvas muss gemountet sein bevor QR Code generiert wird

### jsPDF Font Error
```
TTFFont not found
```
**Lösung:** Nutze Standard-Fonts oder lade Custom Fonts
```typescript
doc.setFont('helvetica');
```

---

**Installation abgeschlossen! Die Services sind ready to use.**
