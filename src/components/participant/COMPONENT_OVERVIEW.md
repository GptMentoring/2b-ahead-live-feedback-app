# Participant Components - Übersicht

## 📁 Dateistruktur

```
participant/
├── 📄 index.ts                    # Export aller Komponenten
├── 📄 README.md                   # Ausführliche Dokumentation
├── 📄 COMPONENT_OVERVIEW.md       # Diese Datei
│
├── 🎯 ParticipantFlow.tsx         # Haupt-Orchestrator
├── 🎭 ParticipantDemo.tsx         # Demo mit Mock-Daten
│
├── 1️⃣ JoinSession.tsx            # Code-Eingabe & Session-Join
├── 🎨 JoinSession.css
│
├── 2️⃣ FeedbackForm.tsx           # Multi-Step Form
├── 🎨 FeedbackForm.css
│
├── 3️⃣ ResultsView.tsx            # Live-Ergebnisse
├── 🎨 ResultsView.css
│
├── 4️⃣ ThankYouScreen.tsx         # Success Screen
├── 🎨 ThankYouScreen.css
│
└── questions/                     # Question Renderer
    ├── 🎨 QuestionStyles.css      # Shared Styles
    ├── ☑️  MultipleChoiceQuestion.tsx
    ├── 📊 ScaleQuestion.tsx
    ├── 💯 NPSQuestion.tsx
    ├── 😊 EmojiRatingQuestion.tsx
    ├── 📝 TextQuestion.tsx
    └── 🔢 RankingQuestion.tsx
```

## 🎯 Komponenten-Hierarchie

```
ParticipantFlow (Orchestrator)
│
├─► JoinSession
│   ├─ Code Input (6-stellig)
│   ├─ Session Info Display
│   └─ Email Input (optional)
│
├─► FeedbackForm
│   ├─ Progress Bar
│   ├─ Question Renderer (dynamisch)
│   │   ├─ MultipleChoiceQuestion
│   │   ├─ ScaleQuestion
│   │   ├─ NPSQuestion
│   │   ├─ EmojiRatingQuestion
│   │   ├─ TextQuestion
│   │   └─ RankingQuestion
│   ├─ Navigation (Back/Next)
│   └─ Question Dots
│
└─► ThankYouScreen
    ├─ Success Animation
    ├─ Session Info
    ├─ Action Buttons
    │   └─ View Results Button
    │       └─ ResultsView
    └─ Share Section
```

## 📱 User Flow

```
START
  │
  ▼
┌─────────────────┐
│  JoinSession    │  ◄── Eingabe: 6-stelliger Code
└────────┬────────┘      Optional: Email
         │
         ▼
┌─────────────────┐
│ FeedbackForm    │  ◄── Schritt-für-Schritt durch Fragen
│   Question 1    │      - Validation
│   Question 2    │      - Progress Tracking
│   Question 3    │      - Back/Next Navigation
│      ...        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ ThankYouScreen  │  ◄── Success Animation
└────────┬────────┘      Optional: Results & Share
         │
         ▼
    ┌────────┴────────┐
    ▼                 ▼
┌──────────┐    ┌──────────┐
│ Results  │    │  Share   │
│  View    │    │  Session │
└──────────┘    └──────────┘
```

## 🎨 Design-Prinzipien

### Mobile-First
- **90% der Teilnehmer sind auf Handy!**
- Touch-optimiert (min. 44px targets)
- Responsive Breakpoints
- Progressive Enhancement

### Animationen
- Smooth Transitions (0.2s - 0.4s)
- Success Checkmark Animation
- Progress Bar Transitions
- Slide-In Effects

### Farben
- Primary: `#667eea` → `#764ba2` (Gradient)
- Success: `#10b981`
- Warning: `#f59e0b`
- Error: `#ef4444`
- Neutral: `#6b7280`

### Typography
- Titles: 1.5rem - 2rem, Bold (700)
- Body: 1rem, Regular (400-500)
- Hints: 0.875rem, Medium (500-600)
- Monospace für Codes: Monaco, Courier New

## 🔧 Props Interface

### ParticipantFlow
```tsx
// Keine Props - komplett standalone
<ParticipantFlow />
```

### JoinSession
```tsx
<JoinSession
  onJoin={(sessionId, email?) => void}
  onSessionLoaded={(session) => void}
/>
```

### FeedbackForm
```tsx
<FeedbackForm
  sessionId={string}
  questions={Question[]}
  participantEmail={string?}
  onSubmit={(response) => void}
  onSuccess={() => void}
/>
```

### Question Renderers
```tsx
<QuestionComponent
  question={Question}
  value={string | number | string[] | undefined}
  onChange={(value) => void}
  error={string?}
/>
```

### ResultsView
```tsx
<ResultsView
  session={MentorSession}
  analytics={SessionAnalytics?}
/>
```

### ThankYouScreen
```tsx
<ThankYouScreen
  session={MentorSession}
  showResults={boolean}
  onNewResponse={() => void}
/>
```

## 📊 Question Types Matrix

| Type | Input | Value Type | Special Features |
|------|-------|------------|------------------|
| **multiple_choice** | Radio/Checkbox | `string \| string[]` | Single/Multi Select |
| **scale** | Buttons/Slider | `number` | 1-10 Scale |
| **nps** | Number Buttons | `number` | 0-10 + Categories |
| **emoji_rating** | Emoji Buttons | `number` | 1-5 (😞→😍) |
| **text** | Textarea | `string` | AI Analysis Badge |
| **ranking** | Drag & Drop | `string[]` | Ordered List |

## 🎯 Validation Rules

### JoinSession
- ✅ Code: Exakt 6 Ziffern
- ✅ Email: RFC-compliant Regex (wenn required)
- ✅ Session: Status = 'active'

### FeedbackForm
- ✅ Required Questions: Muss ausgefüllt sein
- ✅ Text: Max. 1000 Zeichen
- ✅ Ranking: Min. 1 Item

## 🚀 Performance

### Optimierungen
- CSS Animations (kein JS)
- Debounced Input
- Lazy Loading möglich
- Optimistic Updates
- Memoized Components

### Bundle Size
- Estimated: ~50-60kb (gzipped)
- Keine schweren Dependencies
- Tree-shakeable Exports

## ♿ Accessibility

### WCAG 2.1 AA Compliant
- ✅ Semantic HTML
- ✅ ARIA Labels
- ✅ Keyboard Navigation
- ✅ Focus Indicators
- ✅ Screen Reader Support
- ✅ Color Contrast (4.5:1)

### Keyboard Shortcuts
- `Tab/Shift+Tab`: Navigation
- `Enter/Space`: Button Activation
- `Escape`: Cancel/Back (in Dialogs)
- `Arrow Keys`: Scale/Radio Selection

## 🔄 State Management

### Flow State
```tsx
type FlowState = 'join' | 'feedback' | 'thanks';
```

### Form State
```tsx
{
  currentStep: number,
  answers: Map<string, Answer>,
  errors: Map<string, string>,
  isSubmitting: boolean
}
```

## 🌐 Browser Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Full |
| Safari | 14+ | ✅ Full |
| Firefox | 88+ | ✅ Full |
| Edge | 90+ | ✅ Full |
| iOS Safari | 14+ | ✅ Full |
| Chrome Mobile | 90+ | ✅ Full |

## 🐛 Error Handling

### Network Errors
- Retry Mechanism
- Offline Indicator
- Error Messages

### Validation Errors
- Inline Messages
- Visual Feedback
- Scroll to Error

### Session Errors
- Invalid Code
- Expired Session
- Not Found

## 📦 Dependencies

### Required
- React 19.2.0+
- React Router DOM 7.13.0+ (für Routing)
- Types aus `/src/types/index.ts`

### Optional
- Firebase (für Backend)
- React Spring (für advanced Animations)

## 🔮 Geplante Features

### Phase 2
- [ ] Offline Support (Service Worker)
- [ ] Auto-Save Drafts
- [ ] Question Preview
- [ ] Voice Input (Text Questions)
- [ ] Image Upload Support

### Phase 3
- [ ] Multi-Language (i18n)
- [ ] Dark Mode
- [ ] Custom Themes
- [ ] Advanced Analytics
- [ ] A/B Testing

## 📝 Usage Examples

### Basic Usage
```tsx
import { ParticipantFlow } from '@/components/participant';

function App() {
  return <ParticipantFlow />;
}
```

### With Demo Data
```tsx
import ParticipantDemo from '@/components/participant/ParticipantDemo';

function DemoApp() {
  return <ParticipantDemo />;
}
```

### Individual Components
```tsx
import { JoinSession, FeedbackForm } from '@/components/participant';

function CustomFlow() {
  const [step, setStep] = useState('join');

  return (
    <>
      {step === 'join' && (
        <JoinSession onJoin={() => setStep('feedback')} />
      )}
      {step === 'feedback' && (
        <FeedbackForm {...props} />
      )}
    </>
  );
}
```

## 🎓 Best Practices

### Do's ✅
- Nutze `ParticipantFlow` für kompletten Flow
- Validiere alle Inputs
- Zeige Loading States
- Nutze Error Boundaries
- Teste auf echten Mobile Devices

### Don'ts ❌
- Keine Custom Question Types ohne Type Extension
- Keine direkten Firebase Calls in Components
- Keine Inline Styles (nutze CSS)
- Keine schweren Animations (Performance!)
- Keine unvalidierten Submissions

## 📞 Support

- **Docs**: `/src/components/participant/README.md`
- **Types**: `/src/types/index.ts`
- **Issues**: GitHub Issues
- **Contact**: tech@2b-ahead.com

---

**Built with ❤️ by Agent 4 for 2B AHEAD**
