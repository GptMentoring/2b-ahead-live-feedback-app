# 2B AHEAD Live Feedback App - Architecture Documentation

## System Overview

The Live Feedback App is a real-time feedback collection and analysis system designed for mentoring sessions. It enables mentors to gather anonymous feedback from participants during sessions and provides AI-powered insights through Google Gemini.

### Key Architectural Principles

1. **Real-time First**: All data flows through Firebase Firestore with live listeners
2. **Separation of Concerns**: Clear boundaries between UI, business logic, and data
3. **Type Safety**: Full TypeScript coverage with strict typing
4. **Scalability**: Designed to handle multiple concurrent sessions
5. **Offline Resilience**: Firebase handles offline/online transitions automatically

## Technology Stack

### Frontend
- **React 19**: Latest React with concurrent features
- **TypeScript**: Strict type checking
- **Vite**: Fast build tool and dev server
- **React Router v7**: Client-side routing

### Backend/Database
- **Firebase Firestore**: NoSQL real-time database
- **Firebase Hosting**: Optional static site hosting

### AI/ML
- **Google Gemini 1.5 Pro**: Sentiment analysis and text generation

### Libraries
- **recharts**: Data visualization
- **qrcode.react**: QR code generation
- **html2canvas + jspdf**: PDF export
- **firebase**: Firebase SDK

## Project Structure

```
2b-ahead-live-feedback-app/
├── src/
│   ├── components/              # React components
│   │   ├── shared/             # Reusable UI components
│   │   │   ├── Button/
│   │   │   ├── Modal/
│   │   │   ├── Card/
│   │   │   ├── Loading/
│   │   │   └── ErrorBoundary/
│   │   ├── mentor/             # Mentor-specific views
│   │   │   ├── CreateSession/
│   │   │   ├── Dashboard/
│   │   │   ├── SessionAnalytics/
│   │   │   ├── FeedbackList/
│   │   │   ├── AIInsights/
│   │   │   └── ExportPDF/
│   │   └── participant/        # Participant views
│   │       ├── JoinSession/
│   │       ├── FeedbackForm/
│   │       ├── SessionInfo/
│   │       └── ThankYou/
│   │
│   ├── services/               # Business logic & API
│   │   ├── firebase.ts         # Firebase config & initialization
│   │   ├── gemini.ts           # Google Gemini AI service
│   │   ├── session.ts          # Session management
│   │   ├── feedback.ts         # Feedback operations
│   │   ├── participant.ts      # Participant management
│   │   └── analytics.ts        # Analytics & reporting
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useSession.ts       # Session state management
│   │   ├── useFeedback.ts      # Real-time feedback listener
│   │   ├── useParticipants.ts  # Participant tracking
│   │   ├── useAnalytics.ts     # Analytics data
│   │   └── useAI.ts            # AI analysis
│   │
│   ├── types/                  # TypeScript definitions
│   │   ├── index.ts            # Main type exports
│   │   ├── session.ts          # Session types
│   │   ├── feedback.ts         # Feedback types
│   │   ├── participant.ts      # Participant types
│   │   └── analytics.ts        # Analytics types
│   │
│   ├── utils/                  # Helper functions
│   │   ├── sessionCode.ts      # Session code generation
│   │   ├── qrCode.ts           # QR code utilities
│   │   ├── pdf.ts              # PDF generation
│   │   ├── date.ts             # Date formatting
│   │   └── validation.ts       # Input validation
│   │
│   ├── App.tsx                 # Main app component & routing
│   ├── main.tsx                # Entry point
│   └── index.css               # Global styles
│
├── public/                     # Static assets
│   ├── favicon.ico
│   └── logo.png
│
├── .env                        # Environment variables (gitignored)
├── .env.example                # Environment template
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript config
├── tsconfig.app.json           # App TypeScript config
├── package.json                # Dependencies
└── README.md                   # Setup guide
```

## Component Hierarchy

```
App
├── Router
│   ├── HomePage (/)
│   │   ├── Hero
│   │   └── Navigation
│   │       ├── Link to /mentor
│   │       └── Link to /join
│   │
│   ├── MentorFlow (/mentor)
│   │   ├── CreateSession
│   │   │   ├── SessionForm
│   │   │   ├── QRCodeDisplay
│   │   │   └── ShareOptions
│   │   │
│   │   └── Dashboard (/mentor/session/:id)
│   │       ├── SessionHeader
│   │       │   ├── SessionInfo
│   │       │   ├── SessionControls (pause/resume/end)
│   │       │   └── ParticipantCount
│   │       │
│   │       ├── FeedbackStream
│   │       │   ├── FeedbackCard (real-time list)
│   │       │   └── SentimentBadge
│   │       │
│   │       ├── Analytics
│   │       │   ├── SentimentChart
│   │       │   ├── TimelineChart
│   │       │   ├── ParticipationStats
│   │       │   └── WordCloud
│   │       │
│   │       ├── AIInsights
│   │       │   ├── SummarySection
│   │       │   ├── KeyThemes
│   │       │   ├── ActionItems
│   │       │   └── RefreshButton
│   │       │
│   │       └── ExportOptions
│   │           ├── PDFExport
│   │           └── DataExport (CSV/JSON)
│   │
│   └── ParticipantFlow (/join)
│       ├── JoinSession
│       │   ├── CodeInput
│       │   ├── QRScanner
│       │   └── NameForm
│       │
│       ├── FeedbackView (/join/:code)
│       │   ├── SessionInfo
│       │   ├── FeedbackForm
│       │   │   ├── TextInput
│       │   │   ├── RatingInput
│       │   │   ├── EmojiPicker
│       │   │   └── SubmitButton
│       │   │
│       │   ├── FeedbackHistory
│       │   └── SessionStatus
│       │
│       └── ThankYou
│           └── SessionSummary
```

## Data Flow

### Session Creation Flow

```
Mentor Action
    ↓
CreateSession Component
    ↓
sessionService.createSession()
    ↓
Generate unique 6-digit code
    ↓
Firestore: Add to 'sessions' collection
    ↓
Return session ID + code
    ↓
Navigate to Dashboard
    ↓
Display QR code with join URL
```

### Feedback Submission Flow

```
Participant Input
    ↓
FeedbackForm Component
    ↓
Validation (client-side)
    ↓
feedbackService.submitFeedback()
    ↓
Firestore: Add to 'feedback' collection
    ↓
Trigger: AI sentiment analysis (async)
    ↓
Firestore: Update feedback with sentiment
    ↓
Real-time listener fires
    ↓
Dashboard updates automatically
```

### Real-time Updates Flow

```
Firestore Listener Setup
    ↓
useFeedback() hook
    ↓
onSnapshot(query(collection('feedback'), where('sessionId', '==', id)))
    ↓
On new document:
    ↓
Update local state
    ↓
React re-renders components
    ↓
UI shows new feedback instantly
```

### AI Analysis Flow

```
Mentor clicks "Generate Insights"
    ↓
Gather all session feedback
    ↓
geminiService.analyzeFeedback()
    ↓
Send to Gemini API
    ↓
Receive structured analysis
    ↓
Display insights in UI
    ↓
Option to save to Firestore
```

## Firebase Collections

### Collection: `sessions`

**Purpose**: Store mentoring session metadata

```typescript
{
  id: string;                          // Auto-generated by Firestore
  code: string;                        // 6-digit unique code (e.g., "A1B2C3")
  title: string;                       // Session title
  description: string;                 // Session description
  mentorName: string;                  // Mentor's name
  status: 'active' | 'paused' | 'ended';
  createdAt: Timestamp;                // When session was created
  startedAt?: Timestamp;               // When session started accepting feedback
  endedAt?: Timestamp;                 // When session ended
  participantCount: number;            // Number of participants
  feedbackCount: number;               // Total feedback submissions
  settings: {
    allowAnonymous: boolean;
    requireName: boolean;
    feedbackTypes: string[];           // ['text', 'rating', 'emoji']
  }
}
```

**Indexes**:
- `code` (unique)
- `status` + `createdAt` (for queries)

### Collection: `feedback`

**Purpose**: Store individual feedback items

```typescript
{
  id: string;                          // Auto-generated
  sessionId: string;                   // Reference to session
  participantId: string;               // Reference to participant
  type: 'text' | 'rating' | 'emoji';
  content: string;                     // Feedback content
  rating?: number;                     // 1-5 stars (if type = 'rating')
  emoji?: string;                      // Emoji unicode (if type = 'emoji')
  sentiment?: 'positive' | 'neutral' | 'negative';  // AI-generated
  sentimentScore?: number;             // -1 to 1
  timestamp: Timestamp;                // When submitted
  isProcessed: boolean;                // Has AI analyzed it?
  tags?: string[];                     // AI-generated tags
}
```

**Indexes**:
- `sessionId` + `timestamp` (for real-time queries)
- `sessionId` + `sentiment` (for analytics)

### Collection: `participants`

**Purpose**: Track session participants

```typescript
{
  id: string;                          // Auto-generated
  sessionId: string;                   // Reference to session
  displayName: string;                 // Participant's chosen name
  isAnonymous: boolean;
  joinedAt: Timestamp;
  lastActiveAt: Timestamp;
  feedbackCount: number;               // How many feedback items submitted
  deviceInfo?: {
    userAgent: string;
    language: string;
  }
}
```

**Indexes**:
- `sessionId` + `joinedAt`

### Collection: `analytics` (optional)

**Purpose**: Store pre-computed analytics for sessions

```typescript
{
  id: string;                          // session ID
  sessionId: string;
  computedAt: Timestamp;
  metrics: {
    totalFeedback: number;
    sentimentDistribution: {
      positive: number;
      neutral: number;
      negative: number;
    };
    averageRating: number;
    topEmojis: Array<{ emoji: string; count: number }>;
    participationRate: number;
  };
  aiSummary?: {
    keyThemes: string[];
    summary: string;
    actionItems: string[];
    generatedAt: Timestamp;
  }
}
```

## Services Layer

### firebase.ts
- Initializes Firebase app
- Exports Firestore instance
- Validates environment variables
- Provides collection name constants

### gemini.ts
```typescript
class GeminiService {
  async analyzeSentiment(text: string): Promise<Sentiment>
  async summarizeSession(feedbackList: Feedback[]): Promise<Summary>
  async extractThemes(feedbackList: Feedback[]): Promise<string[]>
  async generateActionItems(feedbackList: Feedback[]): Promise<string[]>
}
```

### session.ts
```typescript
class SessionService {
  async createSession(data: CreateSessionData): Promise<Session>
  async getSession(id: string): Promise<Session | null>
  async getSessionByCode(code: string): Promise<Session | null>
  async updateSessionStatus(id: string, status: SessionStatus): Promise<void>
  async endSession(id: string): Promise<void>
  generateSessionCode(): string  // 6 random chars
}
```

### feedback.ts
```typescript
class FeedbackService {
  async submitFeedback(data: FeedbackData): Promise<string>
  async getFeedbackForSession(sessionId: string): Promise<Feedback[]>
  listenToFeedback(sessionId: string, callback: (feedback: Feedback[]) => void): Unsubscribe
  async analyzeFeedbackSentiment(feedbackId: string): Promise<void>
}
```

### participant.ts
```typescript
class ParticipantService {
  async joinSession(sessionCode: string, displayName: string): Promise<Participant>
  async getParticipants(sessionId: string): Promise<Participant[]>
  listenToParticipants(sessionId: string, callback: (participants: Participant[]) => void): Unsubscribe
}
```

### analytics.ts
```typescript
class AnalyticsService {
  async calculateSessionMetrics(sessionId: string): Promise<Metrics>
  async generateReport(sessionId: string): Promise<Report>
  async exportToPDF(sessionId: string): Promise<Blob>
  async exportToCSV(sessionId: string): Promise<string>
}
```

## State Management

The app uses a combination of:

1. **React State** (useState): Local component state
2. **React Context**: Shared session/participant context
3. **Real-time Listeners**: Firestore onSnapshot for live data
4. **Custom Hooks**: Encapsulate data fetching and subscriptions

### Custom Hooks

#### useSession
```typescript
function useSession(sessionId: string) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const unsubscribe = listenToSession(sessionId, setSession);
    return () => unsubscribe();
  }, [sessionId]);

  return { session, loading, error };
}
```

#### useFeedback
```typescript
function useFeedback(sessionId: string) {
  const [feedback, setFeedback] = useState<Feedback[]>([]);

  useEffect(() => {
    const unsubscribe = feedbackService.listenToFeedback(sessionId, setFeedback);
    return () => unsubscribe();
  }, [sessionId]);

  return { feedback };
}
```

## Routing Structure

```
/                           → HomePage
/mentor                     → MentorLanding
/mentor/create              → CreateSession
/mentor/session/:id         → Dashboard (protected)
/join                       → JoinSession
/join/:code                 → ParticipantView
/session/:id/summary        → SessionSummary (post-session)
```

## Security Model

### Firestore Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Anyone can read/create sessions
    match /sessions/{sessionId} {
      allow read: if true;
      allow create: if true;
      allow update: if true;
      // Only delete if authenticated (future auth)
      allow delete: if request.auth != null;
    }

    // Anyone can read/submit feedback
    match /feedback/{feedbackId} {
      allow read: if true;
      allow create: if true;
      allow update: if true;
      allow delete: if request.auth != null;
    }

    // Anyone can join as participant
    match /participants/{participantId} {
      allow read: if true;
      allow create: if true;
      allow update: if resource.data.id == request.resource.data.id;
    }
  }
}
```

### Environment Variables Security

- All sensitive keys stored in `.env` (gitignored)
- Vite prefixes: `VITE_*` for client exposure
- Firebase API key is safe to expose (protected by Firestore rules)
- Gemini API key requires request quotas

## Performance Optimizations

### Build Optimization
- Code splitting by vendor
- Tree shaking
- Minification with esbuild
- Dynamic imports for large components

### Runtime Optimization
- React.memo for expensive components
- useMemo for computed values
- useCallback for stable callbacks
- Lazy loading for routes

### Database Optimization
- Composite indexes for common queries
- Pagination for large result sets
- Limit listeners to active sessions
- Cleanup listeners on unmount

## Error Handling

### Levels
1. **UI Level**: ErrorBoundary components
2. **Service Level**: Try-catch with logging
3. **Network Level**: Retry logic for API calls
4. **User Level**: User-friendly error messages

### Example
```typescript
try {
  await feedbackService.submitFeedback(data);
} catch (error) {
  if (error.code === 'permission-denied') {
    toast.error('Session has ended');
  } else {
    toast.error('Failed to submit feedback. Please try again.');
    logger.error('Feedback submission failed', error);
  }
}
```

## Testing Strategy

### Unit Tests
- Services (mocked Firestore)
- Utilities (pure functions)
- Custom hooks (React Testing Library)

### Integration Tests
- Component interactions
- Real Firebase (emulator)

### E2E Tests
- Full user flows
- Multi-user scenarios
- Real-time sync verification

## Deployment Architecture

```
Developer Machine
    ↓
Git Push
    ↓
GitHub/GitLab
    ↓
CI/CD Pipeline (Netlify/Vercel/Firebase)
    ↓
Build (npm run build)
    ↓
Deploy static files
    ↓
CDN Distribution
    ↓
Users access via HTTPS
```

## Monitoring & Analytics

### Client-side
- Firebase Analytics (optional)
- Error tracking (Sentry/similar)
- Performance monitoring

### Server-side (Firebase)
- Firestore usage metrics
- API quota monitoring
- Cloud Functions logs (if added)

## Future Enhancements

1. **Authentication**: Firebase Auth for mentor login
2. **Multi-language**: i18n support
3. **Notifications**: Push notifications for mentors
4. **Advanced AI**: Emotion detection, speaker diarization
5. **Video Integration**: Record + sync feedback with video timeline
6. **Mobile App**: React Native version
7. **Collaboration**: Multiple mentors per session

## Troubleshooting Guide

### Real-time not working
- Check Firestore rules
- Verify listener cleanup
- Check network console

### AI analysis slow
- Check Gemini API quota
- Implement request batching
- Add loading states

### Build fails
- Clear node_modules
- Check TypeScript errors
- Verify environment variables

---

**Last Updated**: 2026-02-11
**Version**: 1.0.0
