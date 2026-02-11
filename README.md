# 2B AHEAD - Live Feedback App

Real-time feedback system for mentoring sessions with AI-powered analysis using Google Gemini.

## Features

### For Mentors
- Create and manage mentoring sessions
- Generate unique session codes and QR codes
- Real-time feedback monitoring dashboard
- Live sentiment analysis
- AI-powered feedback summaries
- Session statistics and analytics
- Export session reports as PDF
- Session history and comparison

### For Participants
- Join sessions via code or QR code
- Anonymous feedback submission
- Multiple feedback types (text, rating, emoji)
- Real-time submission tracking
- Session progress visualization

### AI Capabilities
- Real-time sentiment analysis (positive, neutral, negative)
- Automated feedback categorization
- Smart summary generation
- Trend identification across sessions
- Action item extraction

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Database**: Firebase Firestore (real-time)
- **AI**: Google Gemini 1.5 Pro
- **Routing**: React Router v7
- **Charts**: Recharts
- **QR Codes**: qrcode.react
- **PDF Export**: html2canvas + jspdf
- **Styling**: CSS Modules

## Prerequisites

- Node.js 18+ and npm
- Firebase account and project
- Google Gemini API key

## Setup Instructions

### 1. Clone and Install

```bash
cd 2b-ahead-live-feedback-app
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable Firestore Database:
   - Go to Firestore Database
   - Click "Create database"
   - Start in **production mode**
   - Choose your region

4. Get your Firebase configuration:
   - Go to Project Settings (gear icon)
   - Scroll to "Your apps" section
   - Click the web icon (`</>`)
   - Copy the configuration values

5. Set up Firestore security rules:
   - Go to Firestore Database → Rules
   - Use the following rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Sessions collection
    match /sessions/{sessionId} {
      allow read: if true;
      allow create: if true;
      allow update: if true;
      allow delete: if request.auth != null;
    }

    // Feedback collection
    match /feedback/{feedbackId} {
      allow read: if true;
      allow create: if true;
      allow update: if true;
      allow delete: if request.auth != null;
    }

    // Participants collection
    match /participants/{participantId} {
      allow read: if true;
      allow create: if true;
    }
  }
}
```

### 3. Google Gemini API Setup

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy your API key

### 4. Environment Variables

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Edit `.env` and add your configuration:

```env
# Firebase Configuration (from Firebase Console)
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id

# Google Gemini AI
VITE_GEMINI_API_KEY=your-gemini-api-key

# App Configuration
VITE_APP_URL=http://localhost:5173
VITE_APP_ENV=development

# Optional
VITE_ENABLE_ANALYTICS=false
VITE_DEBUG_MODE=true
VITE_MAX_FILE_SIZE=10
```

### 5. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Clean build (removes old dist folder)
npm run build:clean

# Preview production build
npm run preview

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix

# Type checking only
npm run type-check

# Clean all generated files
npm run clean
```

## Project Structure

```
2b-ahead-live-feedback-app/
├── src/
│   ├── components/
│   │   ├── shared/          # Reusable components
│   │   ├── mentor/          # Mentor-specific views
│   │   └── participant/     # Participant-specific views
│   ├── services/
│   │   ├── firebase.ts      # Firebase configuration
│   │   ├── gemini.ts        # AI service
│   │   └── feedback.ts      # Feedback operations
│   ├── types/
│   │   └── index.ts         # TypeScript types
│   ├── hooks/               # Custom React hooks
│   ├── utils/               # Helper functions
│   ├── App.tsx              # Main app component
│   └── main.tsx             # Entry point
├── public/                  # Static assets
├── .env                     # Environment variables (not in git)
├── .env.example             # Environment template
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies and scripts
```

## Path Aliases

The project uses path aliases for cleaner imports:

```typescript
import { db } from '@/services/firebase';        // Instead of ../../../services/firebase
import Button from '@components/shared/Button';   // Instead of ../../components/shared/Button
import { Session } from '@types/index';           // Instead of ../types/index
```

Available aliases:
- `@/*` → `src/*`
- `@components/*` → `src/components/*`
- `@services/*` → `src/services/*`
- `@types/*` → `src/types/*`
- `@hooks/*` → `src/hooks/*`
- `@utils/*` → `src/utils/*`
- `@assets/*` → `src/assets/*`

## Key Features Implementation

### Real-time Updates
- Firestore listeners for live data synchronization
- Automatic UI updates when feedback arrives
- No manual refresh needed

### AI Analysis
- Sentiment analysis on individual feedback
- Batch processing for session summaries
- Smart categorization and trend detection

### Session Management
- Unique 6-digit session codes
- QR code generation for easy joining
- Session lifecycle tracking (active, paused, ended)

### Data Visualization
- Real-time charts with Recharts
- Sentiment distribution
- Feedback timeline
- Participant engagement metrics

## Environment Variables Guide

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_FIREBASE_API_KEY` | Firebase Web API Key | `AIzaSyC...` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain | `myapp.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID | `myapp-12345` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket | `myapp.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Sender ID | `123456789` |
| `VITE_FIREBASE_APP_ID` | Firebase App ID | `1:123:web:abc` |
| `VITE_GEMINI_API_KEY` | Google Gemini API Key | `AIzaSy...` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_APP_URL` | Application base URL | `http://localhost:5173` |
| `VITE_APP_ENV` | Environment | `development` |
| `VITE_ENABLE_ANALYTICS` | Enable analytics | `false` |
| `VITE_DEBUG_MODE` | Debug logging | `true` |
| `VITE_MAX_FILE_SIZE` | Max file size (MB) | `10` |

## Firebase Collections

### `sessions`
```typescript
{
  id: string;
  code: string;              // 6-digit code
  title: string;
  description: string;
  mentorName: string;
  status: 'active' | 'paused' | 'ended';
  createdAt: Timestamp;
  startedAt?: Timestamp;
  endedAt?: Timestamp;
  participantCount: number;
  feedbackCount: number;
}
```

### `feedback`
```typescript
{
  id: string;
  sessionId: string;
  participantId: string;
  type: 'text' | 'rating' | 'emoji';
  content: string;
  rating?: number;
  emoji?: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
  timestamp: Timestamp;
  isProcessed: boolean;
}
```

### `participants`
```typescript
{
  id: string;
  sessionId: string;
  displayName: string;
  joinedAt: Timestamp;
  feedbackCount: number;
}
```

## Troubleshooting

### Firebase initialization failed
- Check that all environment variables are set
- Verify Firebase project ID is correct
- Ensure Firestore is enabled in Firebase Console
- Restart the development server after changing .env

### Gemini API errors
- Verify API key is valid
- Check API quotas in Google Cloud Console
- Ensure billing is enabled for Gemini API

### Build errors
- Run `npm run clean` and reinstall: `npm install`
- Check Node.js version (18+ required)
- Clear TypeScript cache: `rm -rf node_modules/.tmp`

### Real-time updates not working
- Check Firestore security rules allow read/write
- Verify Firebase config is correct
- Check browser console for connection errors

## Performance Optimization

The build is optimized with:
- Code splitting by vendor (React, Firebase, Charts, PDF, AI)
- Tree shaking for unused code
- Minification with esbuild
- Source maps for debugging
- Asset optimization

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern mobile browsers

## Security Notes

- Never commit `.env` file (already in .gitignore)
- Keep Firebase API keys secure
- Use Firestore security rules for production
- Enable Firebase App Check for additional security
- Regularly rotate API keys

## Contributing

This is a private project for 2B AHEAD. For questions or issues, contact the development team.

## License

Proprietary - 2B AHEAD. All rights reserved.

## Support

For setup help or bug reports, see:
- `ARCHITECTURE.md` - System architecture details
- `DEPLOYMENT.md` - Deployment guide
- Firebase docs: https://firebase.google.com/docs
- Vite docs: https://vite.dev
- React docs: https://react.dev

---

Built with React + Vite + Firebase + Google Gemini
