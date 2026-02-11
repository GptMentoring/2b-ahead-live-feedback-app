# Views Documentation

This directory contains all page-level components (views) for the 2b ahead Live Feedback App.

## Overview

Views are the top-level components that correspond to routes in the application. They compose together smaller components from the `components/` directory to create full pages.

## Available Views

### Public Views

#### `LandingPage.tsx`
- **Route:** `/`
- **Description:** Main landing page with hero section, features, and CTAs
- **Features:**
  - Hero section with app introduction
  - Feature cards showcasing key benefits
  - How-it-works section
  - Mentor login modal
  - Session join modal
  - Responsive design
- **Access:** Public (no authentication required)

#### `ParticipantPage.tsx`
- **Route:** `/session/:accessCode`
- **Description:** Complete participant experience for joining and completing feedback
- **Features:**
  - Session join via access code
  - Feedback form completion
  - Thank you screen with optional results
  - Error handling for invalid codes
  - Support for anonymous and identified participants
- **Access:** Public (requires valid session access code)

#### `NotFoundPage.tsx`
- **Route:** `*` (catch-all)
- **Description:** 404 error page
- **Features:**
  - Friendly error message
  - Navigation suggestions
  - Links to home and dashboard
  - Help contact information
- **Access:** Public

### Protected Views (Mentor Only)

#### `MentorDashboard.tsx`
- **Route:** `/mentor`
- **Description:** Main dashboard for mentors
- **Features:**
  - Statistics overview (total sessions, active, drafts, responses)
  - Quick actions (create session, use templates)
  - Session list with status indicators
  - Real-time data updates
- **Access:** Protected (requires mentor authentication)

#### `CreateSessionPage.tsx`
- **Route:** `/mentor/create`
- **Description:** Page for creating new feedback sessions
- **Features:**
  - Session creation form
  - Question builder integration
  - Template support (via navigation state)
  - Redirect to session detail after creation
- **Access:** Protected (requires mentor authentication)

#### `SessionDetailPage.tsx`
- **Route:** `/mentor/session/:id`
- **Description:** Detailed view of a specific session
- **Features:**
  - Session overview with metadata
  - Tab navigation (Overview, Live Results, Analytics, Responses)
  - QR code display
  - Session status management
  - Real-time response monitoring
  - Export functionality
- **Access:** Protected (requires mentor authentication + session ownership)

#### `TemplatesPage.tsx`
- **Route:** `/mentor/templates`
- **Description:** Template selection page
- **Features:**
  - Display of available session templates
  - Template categories
  - Template preview
  - Navigate to create page with selected template
- **Access:** Protected (requires mentor authentication)

## Architecture Patterns

### Authentication Protection

All protected routes are wrapped with the `ProtectedRoute` component defined in `App.tsx`:

```tsx
<Route
  path="/mentor"
  element={
    <ProtectedRoute>
      <MentorDashboard />
    </ProtectedRoute>
  }
/>
```

### Common View Structure

Each view follows this general structure:

```tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card } from '../components/shared';
import { LOGO_URL } from '../constants';

const ViewName: React.FC = () => {
  const navigate = useNavigate();
  const { mentor } = useAuth();

  return (
    <div className="min-h-screen bg-gradient">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        {/* Header content */}
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Page content */}
      </div>
    </div>
  );
};

export default ViewName;
```

### State Management

Views manage their own local state using React hooks:
- `useState` for component-level state
- `useEffect` for side effects and data loading
- `useAuth` for authentication state
- `useNavigate` for programmatic navigation
- `useParams` for route parameters

### Data Loading Pattern

```tsx
const [data, setData] = useState<DataType[]>([]);
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  loadData();
}, [dependency]);

const loadData = async () => {
  setIsLoading(true);
  setError('');
  try {
    const result = await dbService.getData();
    setData(result);
  } catch (err) {
    console.error('Error loading data:', err);
    setError('Error message');
  } finally {
    setIsLoading(false);
  }
};
```

### Error Handling

All views implement proper error handling:
1. Try-catch blocks around async operations
2. Error state variables
3. User-friendly error messages
4. Fallback UI for error states

### Navigation

Views use React Router's `useNavigate` hook for navigation:

```tsx
const navigate = useNavigate();

// Navigate to route
navigate('/mentor/dashboard');

// Navigate with state
navigate('/mentor/create', { state: { template } });

// Navigate back
navigate(-1);
```

## Styling

All views use:
- Tailwind CSS utility classes
- Custom CSS variables from `index.css`
- Animation classes for smooth transitions
- Responsive design patterns
- Consistent color scheme from `constants.ts`

### Common Classes

- `min-h-screen` - Full viewport height
- `bg-gradient` - App background gradient
- `container mx-auto px-4 py-8` - Content container
- `animate-fade-in`, `animate-slide-in-up`, etc. - Animations

## Component Composition

Views compose components from:
- `components/shared/` - Reusable UI components (Button, Card, Input, etc.)
- `components/mentor/` - Mentor-specific components
- `components/participant/` - Participant-specific components

## Accessibility

All views implement:
- Semantic HTML structure
- Proper heading hierarchy
- Focus management
- Keyboard navigation support
- ARIA labels where needed

## Performance Considerations

- Lazy loading not currently implemented (could be added)
- Optimistic UI updates where appropriate
- Efficient re-rendering with proper dependency arrays
- Data caching via React state

## Future Enhancements

Potential improvements:
1. Add lazy loading for code splitting
2. Implement loading skeletons
3. Add view transitions
4. Enhance mobile responsiveness
5. Add breadcrumb navigation
6. Implement better SEO with meta tags
7. Add analytics tracking

## Testing

To test views:
1. Start development server: `npm run dev`
2. Navigate to routes manually
3. Test authentication flows
4. Verify protected routes redirect correctly
5. Test error states by simulating failures

## Related Files

- `/src/App.tsx` - Main routing configuration
- `/src/main.tsx` - App entry point with providers
- `/src/contexts/AuthContext.tsx` - Authentication context
- `/src/constants.ts` - App-wide constants
- `/src/index.css` - Global styles
