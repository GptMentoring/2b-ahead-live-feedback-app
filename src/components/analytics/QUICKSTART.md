# Analytics Components - Quick Start Guide

## 🚀 Installation & Setup

Die Analytics-Komponenten sind bereits installiert und einsatzbereit!

### Verzeichnisstruktur
```
src/components/analytics/
├── AnalyticsDashboard.tsx       # Haupt-Dashboard (empfohlen)
├── AIInsightsDashboard.tsx      # KI-Insights
├── LiveAnalytics.tsx            # Real-time Analytics
├── SentimentChart.tsx           # Sentiment Visualisierung
├── InsightsCard.tsx             # Insight Cards
├── RecommendationsPanel.tsx     # Empfehlungen
├── SessionComparison.tsx        # Session-Vergleich
├── BenchmarkView.tsx            # Benchmark-Ansicht
├── TrendAnalysis.tsx            # Trend-Analyse
├── ResponseAnalyzer.tsx         # Antwort-Analyse
├── hooks/
│   └── useAnalytics.ts          # Analytics Hook
├── index.ts                     # Barrel Export
├── README.md                    # Vollständige Dokumentation
└── QUICKSTART.md                # Dieser Guide
```

## 📦 Verwendung

### Option 1: Komplettes Dashboard (Empfohlen)

Für die meisten Anwendungsfälle ist das `AnalyticsDashboard` die beste Wahl:

```tsx
import { AnalyticsDashboard } from '@/components/analytics';

function SessionPage() {
  return (
    <AnalyticsDashboard
      sessionId="session_123"
      mentorId="mentor_456"
      mode="overview"  // 'live' | 'post-session' | 'overview'
      comparisonSessionIds={['session_abc', 'session_xyz']}
    />
  );
}
```

**Modes:**
- `live` - Für aktive Sessions mit Real-time Updates
- `post-session` - Für abgeschlossene Sessions mit vollständiger Analyse
- `overview` - Vollständige Ansicht mit allen Features

### Option 2: Einzelne Komponenten

Für individuellere Layouts kannst du einzelne Komponenten nutzen:

```tsx
import {
  AIInsightsDashboard,
  LiveAnalytics,
  SentimentChart,
  useAnalytics
} from '@/components/analytics';

function CustomAnalyticsPage({ sessionId }) {
  const { analytics, responses, loading } = useAnalytics(sessionId);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {/* Live Analytics */}
      <LiveAnalytics sessionId={sessionId} />

      {/* KI Insights */}
      <AIInsightsDashboard sessionId={sessionId} />

      {/* Sentiment Chart */}
      {analytics?.sentimentDistribution && (
        <SentimentChart
          distribution={analytics.sentimentDistribution}
          chartType="pie"
        />
      )}
    </div>
  );
}
```

## 🎯 Häufigste Use Cases

### 1. Live-Feedback während Workshop
```tsx
<AnalyticsDashboard
  sessionId={currentSessionId}
  mentorId={mentorId}
  mode="live"
/>
```

### 2. Post-Session Analyse
```tsx
<AnalyticsDashboard
  sessionId={completedSessionId}
  mentorId={mentorId}
  mode="post-session"
/>
```

### 3. Mehrere Sessions vergleichen
```tsx
<SessionComparison
  sessionIds={[session1, session2, session3]}
  maxSessions={4}
/>
```

### 4. Langzeit-Trends analysieren
```tsx
<TrendAnalysis
  mentorId={mentorId}
  timeRange="month"  // 'week' | 'month' | 'quarter' | 'year' | 'all'
/>
```

### 5. Detaillierte Text-Analyse
```tsx
<ResponseAnalyzer
  responses={responses}
  questions={questions}
  sessionTitle="Workshop Name"
/>
```

## 🔧 Custom Hook verwenden

Der `useAnalytics` Hook bietet die gesamte Logik:

```tsx
import { useAnalytics } from '@/components/analytics';

function MyComponent() {
  const {
    analytics,        // SessionAnalytics | null
    responses,        // Response[]
    session,          // MentorSession | null
    loading,          // boolean
    error,            // string | null
    isRefreshing,     // boolean
    refreshAnalytics, // () => Promise<void>
    generateAnalytics // () => Promise<SessionAnalytics>
  } = useAnalytics('session_123', {
    autoRefresh: true,      // Auto-refresh aktivieren
    refreshInterval: 30000  // Interval in ms (30 Sekunden)
  });

  // Verwende die Daten...
}
```

## 💡 Best Practices

### 1. Auto-Refresh nur bei Bedarf
```tsx
// ✅ GUT: Nur bei aktiven Sessions
const isActive = session?.status === 'active';
const { analytics } = useAnalytics(sessionId, {
  autoRefresh: isActive,
  refreshInterval: 30000
});

// ❌ SCHLECHT: Immer auto-refresh
const { analytics } = useAnalytics(sessionId, {
  autoRefresh: true  // Auch bei beendeten Sessions!
});
```

### 2. Loading States behandeln
```tsx
// ✅ GUT: Loading State anzeigen
if (loading) {
  return <div>Analytics werden geladen...</div>;
}

// ❌ SCHLECHT: Keine Loading States
return <AIInsightsDashboard sessionId={sessionId} />;
```

### 3. Error Handling
```tsx
// ✅ GUT: Error State behandeln
if (error) {
  return <div className="error">{error}</div>;
}

// ❌ SCHLECHT: Keine Error Behandlung
```

### 4. Cleanup bei Unmount
```tsx
// ✅ GUT: Hook übernimmt Cleanup automatisch
useEffect(() => {
  // useAnalytics Hook verwendet bereits Cleanup
}, []);

// ℹ️ Kein manueller Cleanup nötig!
```

## 🎨 Styling Anpassen

Die Komponenten nutzen Tailwind CSS und können einfach angepasst werden:

```tsx
// Custom className übergeben
<InsightsCard
  insight="Text"
  className="my-custom-class"
/>

// Wrapper mit eigenem Styling
<div className="custom-container">
  <AIInsightsDashboard sessionId={sessionId} />
</div>
```

## 📊 Verfügbare Charts

### 1. Sentiment Chart
```tsx
<SentimentChart
  distribution={{ positive: 25, neutral: 10, negative: 5 }}
  chartType="pie"  // oder 'bar'
  showPercentages={true}
/>
```

### 2. Trend Line Chart
```tsx
<TrendAnalysis
  mentorId={mentorId}
  timeRange="month"
/>
```

### 3. Radar Comparison
```tsx
<SessionComparison
  sessionIds={sessionIds}
  maxSessions={4}
/>
```

### 4. Live Area Chart
```tsx
<LiveAnalytics
  sessionId={sessionId}
  showRealTimeChart={true}
/>
```

## 🔥 Pro Tips

1. **Kombiniere Live & Post-Session Analytics:**
   ```tsx
   {session.status === 'active' ? (
     <LiveAnalytics sessionId={sessionId} />
   ) : (
     <AIInsightsDashboard sessionId={sessionId} />
   )}
   ```

2. **Nutze Caching für bessere Performance:**
   ```tsx
   // Hook cached automatisch für 5 Minuten
   const { analytics } = useAnalytics(sessionId);
   ```

3. **Export Funktion nutzen:**
   ```tsx
   <ResponseAnalyzer
     responses={responses}
     questions={questions}
     sessionTitle="Workshop"
     // Nutzer kann JSON Export verwenden!
   />
   ```

4. **Responsive Design ist eingebaut:**
   ```tsx
   // Automatisch responsiv
   <AnalyticsDashboard sessionId={sessionId} mentorId={mentorId} />
   ```

## 🐛 Troubleshooting

### Problem: "Cannot find module '@/components/analytics'"
**Lösung:** Import-Pfad anpassen:
```tsx
// Statt:
import { ... } from '@/components/analytics';

// Verwende:
import { ... } from '../components/analytics';
// oder
import { ... } from './components/analytics';
```

### Problem: Charts werden nicht angezeigt
**Lösung:** Recharts installieren:
```bash
npm install recharts
```

### Problem: AI-Analyse funktioniert nicht
**Lösung:** API Key prüfen:
```env
API_KEY=your_google_ai_api_key
```

### Problem: Firebase Listener funktionieren nicht
**Lösung:** Firebase Config prüfen und Firestore Rules anpassen.

## 📚 Weitere Ressourcen

- **Vollständige Doku:** `README.md`
- **AI Service:** `/src/services/aiService.ts`
- **DB Service:** `/src/services/dbService.ts`
- **Types:** `/src/types/index.ts`

## 🎓 Lernressourcen

1. **Recharts Docs:** https://recharts.org/
2. **Firebase Realtime:** https://firebase.google.com/docs/firestore
3. **Google AI:** https://ai.google.dev/

## 🚀 Next Steps

1. Importiere `AnalyticsDashboard` in deine Seite
2. Übergebe `sessionId` und `mentorId`
3. Wähle den passenden `mode`
4. Fertig! 🎉

---

**Version:** 1.0.0
**Support:** Bei Fragen siehe README.md oder kontaktiere das Dev-Team
