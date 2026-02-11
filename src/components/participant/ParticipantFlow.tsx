import { useState } from 'react';
import type { MentorSession, Response } from '../../types';
import JoinSession from './JoinSession';
import FeedbackForm from './FeedbackForm';
import ThankYouScreen from './ThankYouScreen';

type FlowState = 'join' | 'feedback' | 'thanks';

/**
 * ParticipantFlow - Complete participant experience flow
 *
 * This component orchestrates the entire participant journey:
 * 1. Join Session (enter code)
 * 2. Fill out Feedback Form
 * 3. Thank You Screen (with optional results)
 *
 * Usage:
 * ```tsx
 * import { ParticipantFlow } from './components/participant';
 *
 * function App() {
 *   return <ParticipantFlow />;
 * }
 * ```
 */
export default function ParticipantFlow() {
  const [flowState, setFlowState] = useState<FlowState>('join');
  const [session, setSession] = useState<MentorSession | null>(null);
  const [participantEmail, setParticipantEmail] = useState<string | undefined>();

  const handleJoinSession = async (sessionId: string, email?: string) => {
    // TODO: Implement actual Firebase fetch
    // For now, this is a placeholder
    console.log('Joining session:', sessionId, email);
    setParticipantEmail(email);
    setFlowState('feedback');
  };

  const handleSessionLoaded = (loadedSession: MentorSession) => {
    setSession(loadedSession);
  };

  const handleSubmitFeedback = async (response: Omit<Response, 'id' | 'submittedAt'>) => {
    // TODO: Implement actual Firebase submission
    console.log('Submitting response:', response);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // TODO: Save to Firebase
    // const responseRef = collection(db, 'responses');
    // await addDoc(responseRef, {
    //   ...response,
    //   id: generateId(),
    //   submittedAt: Date.now()
    // });
  };

  const handleSuccess = () => {
    setFlowState('thanks');
  };

  const handleNewResponse = () => {
    setFlowState('feedback');
  };

  // Render based on current flow state
  switch (flowState) {
    case 'join':
      return (
        <JoinSession
          onJoin={handleJoinSession}
          onSessionLoaded={handleSessionLoaded}
        />
      );

    case 'feedback':
      if (!session) {
        // Fallback if session is not loaded
        return (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <p>Lade Session...</p>
          </div>
        );
      }
      return (
        <FeedbackForm
          sessionId={session.id}
          questions={session.questions}
          participantEmail={participantEmail}
          onSubmit={handleSubmitFeedback}
          onSuccess={handleSuccess}
        />
      );

    case 'thanks':
      if (!session) {
        return null;
      }
      return (
        <ThankYouScreen
          session={session}
          showResults={session.settings.showLiveResults}
          onNewResponse={session.settings.allowMultipleSubmissions ? handleNewResponse : undefined}
        />
      );

    default:
      return null;
  }
}
