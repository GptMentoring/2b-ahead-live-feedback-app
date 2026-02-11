# App Integration Documentation

## Overview

This document describes the complete app integration with routing for the 2b ahead Live Feedback App. The integration includes authentication, routing, view components, and global configuration.

## Architecture

### Entry Point Flow

```
index.html
  └─> main.tsx (React root + providers)
      └─> App.tsx (routing + error boundary)
          └─> Views (page components)
              └─> Components (UI components)
```

### File Structure

```
src/
├── main.tsx                 # App entry point with providers
├── App.tsx                  # Main routing and error boundary
├── index.css               # Global styles and Tailwind
├── constants.ts            # App-wide constants
│
├── contexts/
│   ├── AuthContext.tsx     # Authentication context
│   └── index.ts           # Context exports
│
├── views/
│   ├── LandingPage.tsx            # Public landing page
│   ├── ParticipantPage.tsx        # Participant feedback flow
│   ├── MentorDashboard.tsx        # Mentor dashboard
│   ├── CreateSessionPage.tsx      # Session creation
│   ├── SessionDetailPage.tsx      # Session detail view
│   ├── TemplatesPage.tsx          # Template selection
│   ├── NotFoundPage.tsx           # 404 error page
│   ├── index.ts                   # View exports
│   └── README.md                  # View documentation
│
├── components/            # UI components (created by other agents)
├── services/             # Firebase, AI, PDF services
└── types/               # TypeScript type definitions
```

## Core Files

### 1. main.tsx

**Purpose:** Application entry point with React 19 setup and context providers.

**Key Features:**
- React 19 StrictMode
- BrowserRouter setup
- AuthProvider wrapper
- Global CSS imports

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```

### 2. App.tsx

**Purpose:** Main application component with routing and error handling.

**Key Features:**
- React Router v7 configuration
- Protected route wrapper
- Error boundary component
- Toast provider integration

**Routes:**
- `/` - Public landing page
- `/session/:accessCode` - Participant join
- `/mentor` - Mentor dashboard (protected)
- `/mentor/create` - Create session (protected)
- `/mentor/session/:id` - Session detail (protected)
- `/mentor/templates` - Templates (protected)
- `*` - 404 page

### 3. index.css

**Purpose:** Global styles, Tailwind configuration, and animations.

**Key Features:**
- Tailwind base imports
- CSS custom properties for colors
- Custom animations (fadeIn, slideIn, scaleIn, etc.)
- Utility classes
- Responsive typography
- Scrollbar styling
- Print styles

### 4. constants.ts

**Purpose:** Centralized app-wide constants and configuration.

**Key Exports:**
- `COLORS` - Brand color palette
- `ROUTES` - Route paths
- `SESSION_STATUS_LABELS` - Status translations
- `QUESTION_TYPE_LABELS` - Question type translations
- `DEFAULT_SESSION_SETTINGS` - Default session configuration
- `EMOJI_SETS` - Emoji collections for ratings
- `CHART_COLORS` - Chart color palette
- `FEATURE_FLAGS` - Feature toggles

### 5. contexts/AuthContext.tsx

**Purpose:** Authentication context for mentor login/logout.

**Key Features:**
- Email-based authentication
- Local storage persistence
- Auto-restore session on reload
- Mentor profile management

**API:**
```tsx
const { mentor, isLoading, login, logout, updateMentor } = useAuth();
```

## Views

### Public Views

#### LandingPage (`/`)
- Hero section with app introduction
- Feature showcase
- How-it-works section
- Mentor login modal
- Session join modal
- Responsive footer

#### ParticipantPage (`/session/:accessCode`)
- Access code validation
- Session join flow
- Feedback form
- Thank you screen
- Error handling

#### NotFoundPage (`*`)
- Friendly 404 error
- Navigation suggestions
- Help links

### Protected Views (Mentor Only)

#### MentorDashboard (`/mentor`)
- Statistics overview
- Quick actions
- Session list
- Real-time updates

#### CreateSessionPage (`/mentor/create`)
- Session creation form
- Question builder
- Template support

#### SessionDetailPage (`/mentor/session/:id`)
- Session overview
- Tab navigation
- Live results
- QR code display
- Export functionality

#### TemplatesPage (`/mentor/templates`)
- Template gallery
- Template selection
- Category filtering

## Routing System

### Route Configuration

Routes are defined in `App.tsx` using React Router v7:

```tsx
<Routes>
  {/* Public Routes */}
  <Route path="/" element={<LandingPage />} />
  <Route path="/session/:accessCode" element={<ParticipantPage />} />

  {/* Protected Routes */}
  <Route path="/mentor" element={<ProtectedRoute><MentorDashboard /></ProtectedRoute>} />
  <Route path="/mentor/create" element={<ProtectedRoute><CreateSessionPage /></ProtectedRoute>} />
  <Route path="/mentor/session/:id" element={<ProtectedRoute><SessionDetailPage /></ProtectedRoute>} />
  <Route path="/mentor/templates" element={<ProtectedRoute><TemplatesPage /></ProtectedRoute>} />

  {/* 404 */}
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

### Protected Routes

Protected routes use a wrapper component that:
1. Checks authentication status
2. Shows loading state while checking
3. Redirects to home if not authenticated
4. Renders protected content if authenticated

```tsx
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { mentor, isLoading } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (!mentor) return <Navigate to="/" replace />;
  return <>{children}</>;
};
```

### Navigation

Views use `useNavigate` for programmatic navigation:

```tsx
const navigate = useNavigate();

// Simple navigation
navigate('/mentor');

// With state
navigate('/mentor/create', { state: { template } });

// Back navigation
navigate(-1);
```

### Route Parameters

Views use `useParams` to access route parameters:

```tsx
const { id } = useParams<{ id: string }>();
const { accessCode } = useParams<{ accessCode: string }>();
```

## Authentication Flow

### Login Flow

1. User enters email and name on LandingPage
2. `AuthContext.login()` called
3. Check if mentor exists in Firebase
4. Create new mentor if not exists
5. Store email in localStorage
6. Set mentor in context
7. Redirect to `/mentor`

### Logout Flow

1. User clicks logout
2. `AuthContext.logout()` called
3. Clear localStorage
4. Clear mentor from context
5. Redirect to home

### Session Persistence

1. On app load, check localStorage for stored email
2. If found, fetch mentor from Firebase
3. Set mentor in context
4. User stays logged in

## Error Handling

### Error Boundary

Top-level error boundary in `App.tsx` catches all React errors:

```tsx
class ErrorBoundary extends React.Component {
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorScreen />;
    }
    return this.props.children;
  }
}
```

### View-Level Error Handling

Each view handles its own errors:
- Try-catch blocks around async operations
- Error state variables
- User-friendly error messages
- Fallback UI

## Styling System

### Tailwind CSS

All views use Tailwind CSS utilities:

```tsx
<div className="min-h-screen bg-gradient">
  <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
    <Button variant="outline" size="lg">Click me</Button>
  </header>
</div>
```

### Custom Properties

CSS variables defined in `index.css`:

```css
:root {
  --color-primary: #64162D;
  --color-primary-light: #8E2442;
  --transition-fast: 150ms;
  /* ... */
}
```

### Animations

Custom animations available:

- `animate-fade-in`
- `animate-slide-in-up`
- `animate-slide-in-down`
- `animate-scale-in`
- `animate-spin`
- `animate-pulse`
- `animate-bounce`

## State Management

### Context-Based

- **AuthContext:** Global authentication state
- **ToastContext:** Global toast notifications

### Component State

Views manage their own state:
- Loading states
- Error states
- Form data
- Modal visibility

### Data Flow

```
Firebase (Backend)
  ↓
dbService (Data Layer)
  ↓
View Component (State Management)
  ↓
Child Components (Props)
```

## Performance

### Optimization Strategies

1. **Code Splitting:** Could add lazy loading for routes
2. **Memoization:** Use React.memo for expensive components
3. **Debouncing:** Implemented for search/filter inputs
4. **Caching:** React state caches Firebase data

### Loading States

All data operations show loading states:
- Skeleton loaders
- Spinner animations
- Loading messages

## Accessibility

### Features

- Semantic HTML structure
- Proper heading hierarchy
- Focus management
- Keyboard navigation
- ARIA labels where needed
- Color contrast compliance

## Deployment Checklist

Before deploying:

1. ✅ Install dependencies: `npm install`
2. ✅ Configure environment variables (`.env`)
3. ✅ Build project: `npm run build`
4. ✅ Test all routes manually
5. ✅ Verify authentication flow
6. ✅ Test error states
7. ✅ Check mobile responsiveness
8. ✅ Validate Firebase connection

## Development

### Start Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Type Check

```bash
npm run type-check
```

### Lint Code

```bash
npm run lint
```

## Environment Variables

Required in `.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_GEMINI_API_KEY=your_gemini_key
```

## Testing Guide

### Manual Testing

1. **Landing Page**
   - Visit `/`
   - Test mentor login modal
   - Test session join modal
   - Verify responsive design

2. **Authentication**
   - Login as mentor
   - Verify redirect to dashboard
   - Logout and verify redirect to home
   - Refresh page and verify session persistence

3. **Mentor Flow**
   - Create new session
   - View session details
   - Edit session
   - Start/stop session
   - View analytics

4. **Participant Flow**
   - Join session via code
   - Fill feedback form
   - Submit feedback
   - View thank you screen

5. **Error Handling**
   - Try invalid access codes
   - Try accessing protected routes without auth
   - Test network errors
   - Verify error messages

## Common Issues & Solutions

### Issue: Tailwind styles not working

**Solution:** Ensure `tailwind.config.js` and `postcss.config.js` are present and run:
```bash
npm install -D tailwindcss postcss autoprefixer
```

### Issue: Authentication not persisting

**Solution:** Check browser localStorage and ensure Firebase is configured correctly.

### Issue: Routes not found (404)

**Solution:** Verify BrowserRouter is wrapping App in `main.tsx` and routes are defined in `App.tsx`.

### Issue: TypeScript errors

**Solution:** Most TypeScript config errors don't affect Vite build. Run `npm run dev` to verify.

## Future Improvements

1. Add lazy loading for code splitting
2. Implement service workers for offline support
3. Add analytics tracking
4. Enhance mobile UX
5. Add unit tests
6. Implement E2E tests
7. Add Storybook for component documentation
8. Implement advanced caching strategies

## Support

For questions or issues:
- Check documentation in `/docs`
- Review component README files
- Contact: info@2bahead.com

---

**Version:** 2.0.0
**Last Updated:** 2024-02-11
**Agent:** Agent 5 - App Integration
