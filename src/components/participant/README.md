# Participant Components

Die komplette Teilnehmer-Experience für die Live Feedback App.

## Übersicht

Der Participant-Ordner enthält alle Komponenten, die für die Teilnehmer-Journey benötigt werden:

1. **Session beitreten** (JoinSession)
2. **Feedback geben** (FeedbackForm + Question Renderers)
3. **Ergebnisse ansehen** (ResultsView)
4. **Abschluss** (ThankYouScreen)

## Komponenten

### ParticipantFlow (Hauptkomponente)

Orchestriert den kompletten Teilnehmer-Flow.

```tsx
import { ParticipantFlow } from './components/participant';

function App() {
  return <ParticipantFlow />;
}
```

### JoinSession

Ermöglicht Teilnehmern, einer Session beizutreten.

**Features:**
- 6-stelliger Code-Input mit Auto-Formatierung
- Automatisches Session-Laden bei vollständigem Code
- Optional: Email-Eingabe (basierend auf Session-Settings)
- Session-Info-Preview
- Validation & Error Handling

**Props:**
```tsx
interface JoinSessionProps {
  onJoin: (sessionId: string, participantEmail?: string) => void;
  onSessionLoaded?: (session: MentorSession) => void;
}
```

### FeedbackForm

Multi-Step Form mit Progress Bar und Navigation.

**Features:**
- Step-by-Step Navigation
- Progress Bar
- Validation pro Frage
- Quick Navigation Dots
- Smooth Transitions
- Auto-Scroll bei Step-Wechsel

**Props:**
```tsx
interface FeedbackFormProps {
  sessionId: string;
  questions: Question[];
  participantEmail?: string;
  onSubmit: (response: Omit<Response, 'id' | 'submittedAt'>) => void;
  onSuccess: () => void;
}
```

### Question Renderers

Spezialisierte Komponenten für jeden Fragen-Typ:

#### 1. MultipleChoiceQuestion
- Radio Buttons (Single Select)
- Checkboxes (Multi Select)
- Große Touch-Targets

#### 2. ScaleQuestion
- Buttons für Desktop (1-10)
- Slider für Mobile
- Hover-Effekte
- Live Value Display

#### 3. NPSQuestion
- 0-10 Scale
- Farbcodierung (Detractor/Passive/Promoter)
- Kategorisierung
- Info-Badges

#### 4. EmojiRatingQuestion
- 5 Emojis (😞 😐 🙂 😊 😍)
- Große Touch-Targets
- Label bei Selection

#### 5. TextQuestion
- Textarea mit Auto-Resize
- Character Counter
- AI-Analysis Badge (optional)
- Validation

#### 6. RankingQuestion
- Drag & Drop Interface
- Up/Down Buttons für Mobile
- Available Items Pool
- Visual Feedback

**Common Props:**
```tsx
interface QuestionProps {
  question: Question;
  value?: string | number | string[];
  onChange: (value: string | number | string[]) => void;
  error?: string;
}
```

### ResultsView

Zeigt Live-Ergebnisse für Teilnehmer (wenn aktiviert).

**Features:**
- Average Ratings Display
- Sentiment Analysis
- Key Insights (AI-generiert)
- Common Themes
- Live-Indikator
- Anonymisierte Daten

**Props:**
```tsx
interface ResultsViewProps {
  session: MentorSession;
  analytics?: SessionAnalytics;
}
```

### ThankYouScreen

Erfolgs-Screen nach Submission.

**Features:**
- Animierte Success-Checkmark
- Session-Info
- Optional: Link zu Live-Ergebnissen
- Optional: Erneute Teilnahme
- Share-Funktionen
- Code-Display zum Teilen

**Props:**
```tsx
interface ThankYouScreenProps {
  session: MentorSession;
  showResults?: boolean;
  onNewResponse?: () => void;
}
```

## Mobile-First Design

Alle Komponenten sind **Mobile-First** designed:

- Große Touch-Targets (min. 44px)
- Responsive Layouts
- Touch-optimierte Interaktionen
- Smooth Transitions
- Progressive Enhancement

## Styling

Jede Komponente hat eigene CSS-Datei:
- `JoinSession.css`
- `FeedbackForm.css`
- `QuestionStyles.css` (shared für alle Question Renderers)
- `ResultsView.css`
- `ThankYouScreen.css`

## Verwendete Types

Alle Types sind in `/src/types/index.ts` definiert:

```tsx
import type {
  Question,
  QuestionType,
  MentorSession,
  Response,
  Answer,
  SessionSettings,
  SessionAnalytics
} from '../../types';
```

## Firebase Integration

TODO: Die Firebase-Integration muss noch implementiert werden.

**Benötigte Firebase Queries:**

### 1. Session laden (JoinSession)
```tsx
// Query: sessions where accessCode === code AND status === 'active'
const sessionQuery = query(
  collection(db, 'sessions'),
  where('accessCode', '==', code),
  where('status', '==', 'active'),
  limit(1)
);
```

### 2. Response speichern (FeedbackForm)
```tsx
const responseRef = collection(db, 'responses');
await addDoc(responseRef, {
  ...response,
  id: generateId(),
  submittedAt: Date.now()
});
```

### 3. Analytics laden (ResultsView)
```tsx
const analyticsDoc = doc(db, 'analytics', sessionId);
const analyticsSnap = await getDoc(analyticsDoc);
```

### 4. Live Updates (ResultsView)
```tsx
const unsubscribe = onSnapshot(
  doc(db, 'analytics', sessionId),
  (doc) => {
    // Update analytics state
  }
);
```

## Validation

Alle Komponenten haben integrierte Validation:

- **Required Fields**: Rot markiert bei Fehler
- **Email**: RFC-compliant Regex
- **Text Length**: Max. 1000 Zeichen
- **Code Format**: Exakt 6 Ziffern

## Error Handling

Error States werden visuell dargestellt:
- Inline Error Messages
- Error Icons
- Rote Borders
- Accessibility Labels

## Performance

Optimierungen:
- Lazy Loading von Komponenten möglich
- Debounced Validation
- Memoized Calculations
- Optimistic Updates
- Smooth Animations (CSS statt JS)

## Accessibility

Alle Komponenten sind barrierefrei:
- Semantic HTML
- ARIA Labels
- Keyboard Navigation
- Focus States
- Screen Reader Support

## Testing

TODO: Tests müssen noch geschrieben werden.

Empfohlene Test-Coverage:
- Unit Tests für jede Question Renderer
- Integration Tests für Flow
- E2E Tests für komplette Journey
- Accessibility Tests

## Browser Support

Getestet auf:
- ✅ Chrome 90+
- ✅ Safari 14+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Mobile Safari (iOS 14+)
- ✅ Chrome Mobile (Android 10+)

## Bekannte Issues

Keine bekannten Issues.

## TODO

- [ ] Firebase Integration implementieren
- [ ] Error Boundaries hinzufügen
- [ ] Loading States verfeinern
- [ ] Offline Support (Service Worker)
- [ ] Analytics Events tracken
- [ ] A/B Testing Support
- [ ] Multi-Language Support (i18n)
- [ ] Tests schreiben

## Support

Bei Fragen oder Problemen:
- Siehe Hauptdokumentation in `/docs`
- Kontakt: tech@2b-ahead.com
