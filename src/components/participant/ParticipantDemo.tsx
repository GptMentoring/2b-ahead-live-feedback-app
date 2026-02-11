import { useState } from 'react';
import type { MentorSession, Question } from '../../types';
import ParticipantFlow from './ParticipantFlow';

/**
 * ParticipantDemo - Demo component with mock data
 *
 * This component provides a demo environment for testing the participant flow
 * with mock session data. Useful for development and testing.
 *
 * Usage:
 * ```tsx
 * import { ParticipantDemo } from './components/participant/ParticipantDemo';
 *
 * function App() {
 *   return <ParticipantDemo />;
 * }
 * ```
 */

// Mock Questions
const mockQuestions: Question[] = [
  {
    id: 'q1',
    type: 'multiple_choice',
    question: 'Wie hat dir der Workshop gefallen?',
    options: ['Sehr gut', 'Gut', 'Okay', 'Nicht so gut', 'Gar nicht'],
    required: true,
    order: 1
  },
  {
    id: 'q2',
    type: 'scale',
    question: 'Wie wahrscheinlich wirst du das Gelernte anwenden?',
    scaleMin: 1,
    scaleMax: 10,
    scaleLabels: { min: 'Unwahrscheinlich', max: 'Sehr wahrscheinlich' },
    required: true,
    order: 2
  },
  {
    id: 'q3',
    type: 'nps',
    question: 'Wie wahrscheinlich würdest du uns weiterempfehlen?',
    required: true,
    order: 3
  },
  {
    id: 'q4',
    type: 'emoji_rating',
    question: 'Wie fühlst du dich nach dem Workshop?',
    emojiSet: ['😞', '😐', '🙂', '😊', '😍'],
    required: false,
    order: 4
  },
  {
    id: 'q5',
    type: 'text',
    question: 'Was war dein wichtigstes Learning?',
    aiAnalysis: true,
    required: true,
    order: 5
  },
  {
    id: 'q6',
    type: 'ranking',
    question: 'Priorisiere die folgenden Themen nach Wichtigkeit',
    options: [
      'KI im Marketing',
      'Social Media Strategie',
      'Content Creation',
      'Analytics & Reporting',
      'Team Management'
    ],
    required: false,
    order: 6
  }
];

// Mock Session
const mockSession: MentorSession = {
  id: 'demo-session-123',
  mentorId: 'mentor-1',
  title: 'KI im Marketing Workshop',
  description: 'Lerne, wie du KI effektiv in deinem Marketing einsetzt',
  createdAt: Date.now(),
  startedAt: Date.now(),
  status: 'active',
  accessCode: '123456',
  questions: mockQuestions,
  settings: {
    showLiveResults: true,
    allowAnonymous: true,
    requireEmail: false,
    allowMultipleSubmissions: true
  }
};

export default function ParticipantDemo() {
  const [demoMode, setDemoMode] = useState(true);

  if (!demoMode) {
    return <ParticipantFlow />;
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Demo Badge */}
      <div
        style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 9999,
          background: '#fef3c7',
          border: '2px solid #f59e0b',
          borderRadius: '0.75rem',
          padding: '0.75rem 1rem',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
            color: '#92400e'
          }}
        >
          <span>🎭</span>
          <span>DEMO MODE</span>
        </div>
        <div style={{ fontSize: '0.75rem', color: '#78350f' }}>
          Session-Code: <strong>123456</strong>
        </div>
        <button
          onClick={() => setDemoMode(false)}
          style={{
            padding: '0.375rem 0.75rem',
            background: '#f59e0b',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Switch to Live Mode
        </button>
      </div>

      {/* Mock data info */}
      <div
        style={{
          position: 'fixed',
          bottom: '1rem',
          right: '1rem',
          zIndex: 9999,
          background: 'rgba(0, 0, 0, 0.8)',
          color: 'white',
          padding: '0.75rem 1rem',
          borderRadius: '0.75rem',
          fontSize: '0.75rem',
          maxWidth: '300px'
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
          Mock Session Data:
        </div>
        <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem', lineHeight: '1.5' }}>
          <li>{mockQuestions.length} Questions</li>
          <li>Live Results: Enabled</li>
          <li>Anonymous: Allowed</li>
          <li>Multiple Submissions: Yes</li>
        </ul>
      </div>

      <ParticipantFlow />
    </div>
  );
}

// Export mock data for testing
export { mockSession, mockQuestions };
