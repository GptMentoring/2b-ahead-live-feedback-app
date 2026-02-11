# Analytics Integration Guide

Anleitung zur Integration der Analytics-Komponenten in bestehende App-Seiten.

## 📋 Übersicht

Die Analytics-Komponenten sind modular aufgebaut und können in verschiedenen Teilen der App integriert werden:

1. **Mentor Dashboard** - Übersicht aller Sessions mit Quick-Analytics
2. **Session Detail Page** - Vollständiges Analytics Dashboard
3. **Live Session View** - Real-time Analytics während aktiver Session
4. **Reports Page** - Historische Trends und Vergleiche

## 🎯 Integration Scenarios

### Scenario 1: Mentor Dashboard Integration

**Ziel:** Zeige Quick-Analytics für jede Session im Mentor Dashboard

**Location:** `/src/pages/MentorDashboard.tsx` (oder ähnlich)

```tsx
import { useAnalytics } from '@/components/analytics';
import { TrendingUp, Users, AlertCircle } from 'lucide-react';

function SessionCard({ session }: { session: MentorSession }) {
  const { analytics, responses, loading } = useAnalytics(session.id, {
    autoRefresh: session.status === 'active',
    refreshInterval: 60000
  });

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-4 bg-white rounded-lg border">
      <h3 className="font-semibold">{session.title}</h3>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <div className="text-center">
          <Users className="w-4 h-4 mx-auto text-blue-500" />
          <div className="text-lg font-bold">{responses.length}</div>
          <div className="text-xs text-gray-600">Teilnehmer</div>
        </div>

        <div className="text-center">
          <TrendingUp className="w-4 h-4 mx-auto text-green-500" />
          <div className="text-lg font-bold">
            {analytics?.sentimentScore?.toFixed(2) || 'N/A'}
          </div>
          <div className="text-xs text-gray-600">Sentiment</div>
        </div>

        <div className="text-center">
          <AlertCircle className="w-4 h-4 mx-auto text-red-500" />
          <div className="text-lg font-bold">
            {analytics?.topConcerns?.length || 0}
          </div>
          <div className="text-xs text-gray-600">Concerns</div>
        </div>
      </div>

      {/* View Full Analytics Button */}
      <button
        onClick={() => navigateToAnalytics(session.id)}
        className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded"
      >
        Analytics anzeigen
      </button>
    </div>
  );
}
```

### Scenario 2: Session Detail Page Integration

**Ziel:** Vollständiges Analytics Dashboard auf dedizierter Seite

**Location:** `/src/pages/SessionAnalytics.tsx` (neu erstellen)

```tsx
import { useParams } from 'react-router-dom';
import { AnalyticsDashboard } from '@/components/analytics';
import { useAuth } from '@/hooks/useAuth';

function SessionAnalyticsPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user } = useAuth(); // Angenommen, du hast einen Auth Hook

  if (!sessionId) {
    return <div>Session ID fehlt</div>;
  }

  return (
    <div>
      <AnalyticsDashboard
        sessionId={sessionId}
        mentorId={user.id}
        mode="overview"
      />
    </div>
  );
}

export default SessionAnalyticsPage;
```

**Router Setup:**
```tsx
// In deinem Router (z.B. App.tsx oder Router.tsx)
import SessionAnalyticsPage from './pages/SessionAnalytics';

<Route
  path="/sessions/:sessionId/analytics"
  element={<SessionAnalyticsPage />}
/>
```

### Scenario 3: Live Session View Integration

**Ziel:** Real-time Analytics während einer aktiven Session

**Location:** `/src/pages/LiveSessionView.tsx` (bestehend)

```tsx
import { useState } from 'react';
import { LiveAnalytics } from '@/components/analytics';

function LiveSessionView({ sessionId }: { sessionId: string }) {
  const [showAnalytics, setShowAnalytics] = useState(true);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Linke Spalte: Session Content */}
      <div className="lg:col-span-2">
        <SessionContent sessionId={sessionId} />
      </div>

      {/* Rechte Spalte: Live Analytics */}
      <div className="lg:col-span-1">
        <div className="sticky top-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Live Analytics</h3>
            <button
              onClick={() => setShowAnalytics(!showAnalytics)}
              className="text-sm text-blue-600"
            >
              {showAnalytics ? 'Ausblenden' : 'Einblenden'}
            </button>
          </div>

          {showAnalytics && (
            <LiveAnalytics
              sessionId={sessionId}
              updateInterval={5000}
              showRealTimeChart={true}
            />
          )}
        </div>
      </div>
    </div>
  );
}
```

### Scenario 4: Embedded Analytics Widgets

**Ziel:** Einzelne Analytics-Widgets in verschiedene Views einbetten

**Location:** Verschiedene Komponenten

```tsx
import {
  SentimentChart,
  InsightsCard,
  RecommendationsPanel
} from '@/components/analytics';

// In Session Summary Component
function SessionSummary({ analytics }: { analytics: SessionAnalytics }) {
  return (
    <div>
      <h2>Session Zusammenfassung</h2>

      {/* Sentiment Widget */}
      {analytics.sentimentDistribution && (
        <div className="my-4">
          <h3>Sentiment-Übersicht</h3>
          <SentimentChart
            distribution={analytics.sentimentDistribution}
            chartType="bar"
            showPercentages={true}
          />
        </div>
      )}

      {/* Key Insights */}
      <div className="my-4">
        <h3>Wichtigste Erkenntnisse</h3>
        <div className="space-y-2">
          {analytics.keyInsights.map((insight, idx) => (
            <InsightsCard
              key={idx}
              insight={insight}
              priority={idx === 0 ? 'high' : 'medium'}
            />
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {analytics.recommendations && (
        <div className="my-4">
          <h3>Empfehlungen</h3>
          <RecommendationsPanel recommendations={analytics.recommendations} />
        </div>
      )}
    </div>
  );
}
```

### Scenario 5: Reports & Trends Page

**Ziel:** Historische Analyse und Trends über mehrere Sessions

**Location:** `/src/pages/Reports.tsx` (neu erstellen)

```tsx
import { useState } from 'react';
import {
  TrendAnalysis,
  SessionComparison,
  BenchmarkView
} from '@/components/analytics';
import { useAuth } from '@/hooks/useAuth';

function ReportsPage() {
  const { user } = useAuth();
  const [selectedSessionIds, setSelectedSessionIds] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Analytics & Reports</h1>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        <button
          onClick={() => setTimeRange('week')}
          className={timeRange === 'week' ? 'btn-active' : 'btn'}
        >
          Letzte Woche
        </button>
        <button
          onClick={() => setTimeRange('month')}
          className={timeRange === 'month' ? 'btn-active' : 'btn'}
        >
          Letzter Monat
        </button>
        <button
          onClick={() => setTimeRange('quarter')}
          className={timeRange === 'quarter' ? 'btn-active' : 'btn'}
        >
          Letztes Quartal
        </button>
      </div>

      {/* Trend Analysis */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Performance-Trends</h2>
        <TrendAnalysis
          mentorId={user.id}
          timeRange={timeRange}
        />
      </section>

      {/* Session Comparison */}
      {selectedSessionIds.length >= 2 && (
        <section>
          <h2 className="text-2xl font-semibold mb-4">Session-Vergleich</h2>
          <SessionComparison
            sessionIds={selectedSessionIds}
            maxSessions={4}
          />
        </section>
      )}
    </div>
  );
}

export default ReportsPage;
```

## 🔧 Step-by-Step Integration

### Schritt 1: Imports hinzufügen

```tsx
// In deiner Komponente
import {
  AnalyticsDashboard,
  LiveAnalytics,
  useAnalytics
} from '@/components/analytics';
```

### Schritt 2: Session ID verfügbar machen

```tsx
// Über React Router
import { useParams } from 'react-router-dom';
const { sessionId } = useParams();

// Oder über Props
interface Props {
  sessionId: string;
}
```

### Schritt 3: Analytics Hook verwenden (optional)

```tsx
const {
  analytics,
  responses,
  session,
  loading,
  error
} = useAnalytics(sessionId, {
  autoRefresh: true,
  refreshInterval: 30000
});
```

### Schritt 4: Komponenten einbinden

```tsx
return (
  <div>
    {loading ? (
      <LoadingSpinner />
    ) : error ? (
      <ErrorMessage error={error} />
    ) : (
      <AnalyticsDashboard
        sessionId={sessionId}
        mentorId={mentorId}
        mode="overview"
      />
    )}
  </div>
);
```

## 🎨 UI/UX Best Practices

### 1. Progressive Loading

```tsx
function SessionAnalytics({ sessionId }) {
  const { analytics, loading } = useAnalytics(sessionId);

  return (
    <div>
      {/* Zeige sofort verfügbare Daten */}
      <QuickStats sessionId={sessionId} />

      {/* Lade KI-Analytics progressiv */}
      {loading ? (
        <AnalyticsSkeleton />
      ) : (
        <AIInsightsDashboard sessionId={sessionId} />
      )}
    </div>
  );
}
```

### 2. Conditional Rendering basierend auf Session Status

```tsx
function SessionView({ session }) {
  const isActive = session.status === 'active';
  const isEnded = session.status === 'ended';

  return (
    <div>
      {isActive && (
        <LiveAnalytics sessionId={session.id} />
      )}

      {isEnded && (
        <AIInsightsDashboard sessionId={session.id} />
      )}
    </div>
  );
}
```

### 3. Mobile-Responsive Layout

```tsx
function ResponsiveAnalytics({ sessionId }) {
  return (
    <div className="space-y-6">
      {/* Mobile: Tabs */}
      <div className="block lg:hidden">
        <TabNavigation />
        <TabContent />
      </div>

      {/* Desktop: Side-by-side */}
      <div className="hidden lg:grid lg:grid-cols-3 gap-6">
        <div className="col-span-2">
          <AIInsightsDashboard sessionId={sessionId} />
        </div>
        <div>
          <LiveAnalytics sessionId={sessionId} />
        </div>
      </div>
    </div>
  );
}
```

## 🔐 Permissions & Access Control

```tsx
function ProtectedAnalytics({ sessionId }) {
  const { user } = useAuth();
  const { session } = useAnalytics(sessionId);

  // Nur Mentor kann Analytics sehen
  if (session?.mentorId !== user.id && !user.isAdmin) {
    return <div>Keine Berechtigung</div>;
  }

  return <AnalyticsDashboard sessionId={sessionId} mentorId={user.id} />;
}
```

## 📊 Performance Optimierungen

### 1. Lazy Loading

```tsx
import { lazy, Suspense } from 'react';

const AnalyticsDashboard = lazy(() =>
  import('@/components/analytics').then(m => ({ default: m.AnalyticsDashboard }))
);

function SessionPage() {
  return (
    <Suspense fallback={<AnalyticsLoader />}>
      <AnalyticsDashboard sessionId={sessionId} mentorId={mentorId} />
    </Suspense>
  );
}
```

### 2. Memoization

```tsx
import { useMemo } from 'react';

function OptimizedAnalytics({ sessionId }) {
  const { analytics } = useAnalytics(sessionId);

  const chartData = useMemo(() => {
    return processChartData(analytics);
  }, [analytics]);

  return <SentimentChart data={chartData} />;
}
```

## 🚀 Deployment Checklist

- [ ] Environment Variables gesetzt (API_KEY, FIREBASE_CONFIG)
- [ ] Recharts installiert (`npm install recharts`)
- [ ] Firebase Firestore Rules aktualisiert
- [ ] Analytics Collection in Firestore erstellt
- [ ] AI Service API Key getestet
- [ ] Alle Routes konfiguriert
- [ ] Error Boundaries implementiert
- [ ] Loading States überall vorhanden
- [ ] Mobile Responsiveness getestet
- [ ] Performance optimiert (Lazy Loading, Memoization)

## 📚 Weitere Ressourcen

- **Vollständige Dokumentation:** `README.md`
- **Quick Start:** `QUICKSTART.md`
- **Beispiel-Tests:** `__tests__/SentimentChart.test.tsx`

---

**Support:** Bei Fragen zur Integration kontaktiere das Dev-Team oder siehe README.md
