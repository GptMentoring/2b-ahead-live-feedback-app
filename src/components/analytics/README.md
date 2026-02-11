# Analytics Components

Umfassende Analytics-Komponenten für die Live-Feedback-App mit KI-Integration.

## Komponenten-Übersicht

### 1. AIInsightsDashboard
Haupt-Dashboard für KI-generierte Insights und Analytics.

**Features:**
- Real-time KI-Analyse von Session-Feedback
- Tab-basierte Navigation (Insights, Sentiment, Themes, Recommendations)
- Auto-Refresh Funktionalität
- Key Insights Cards mit Prioritäts-Indikatoren
- Sentiment-Analyse Visualisierung
- Common Themes & Top Concerns
- KI-Empfehlungen

**Usage:**
```tsx
import { AIInsightsDashboard } from '@/components/analytics';

<AIInsightsDashboard
  sessionId="session123"
  autoRefresh={true}
  refreshInterval={30000}
/>
```

### 2. SentimentChart
Visualisierung der Sentiment-Verteilung.

**Features:**
- Pie Chart oder Bar Chart Darstellung
- Prozentuale Verteilung (Positive/Neutral/Negative)
- Farbcodierung (Grün/Grau/Rot)
- Detaillierte Statistiken

**Usage:**
```tsx
import { SentimentChart } from '@/components/analytics';

<SentimentChart
  distribution={{ positive: 25, neutral: 15, negative: 5 }}
  chartType="pie"
  showPercentages={true}
/>
```

### 3. InsightsCard
Karte für einzelne KI-Insights.

**Features:**
- Icon + Text Display
- Prioritäts-Indikator (High/Medium/Low)
- Type-basierte Farben (Positive/Negative/Neutral/Info)
- KI-Badge

**Usage:**
```tsx
import { InsightsCard } from '@/components/analytics';

<InsightsCard
  insight="Teilnehmer schätzen die interaktiven Elemente sehr."
  priority="high"
  type="positive"
  showAIBadge={true}
/>
```

### 4. RecommendationsPanel
Panel mit kategorisierten KI-Empfehlungen.

**Features:**
- Kategorisierung (Inhalt, Präsentation, Interaktion, Allgemein)
- Checkboxen zum Abhaken (To-Do System)
- Progress Bar
- Action Items mit Icons
- Verbesserungsvorschläge

**Usage:**
```tsx
import { RecommendationsPanel } from '@/components/analytics';

<RecommendationsPanel
  recommendations={[
    "Mehr interaktive Elemente einbauen",
    "Präsentationsfolien optimieren",
    "Mehr Zeit für Q&A einplanen"
  ]}
  onToggle={(index) => console.log('Toggled:', index)}
/>
```

### 5. SessionComparison
Vergleich mehrerer Sessions nebeneinander.

**Features:**
- Radar Chart für Performance-Vergleich
- Side-by-Side Metriken Tabelle
- Delta Indicators (Trending Up/Down)
- Best Performer Highlight
- Best Practices Zusammenfassung

**Usage:**
```tsx
import { SessionComparison } from '@/components/analytics';

<SessionComparison
  sessionIds={['session1', 'session2', 'session3']}
  maxSessions={4}
/>
```

### 6. BenchmarkView
Vergleich mit Durchschnitten und Percentile Rankings.

**Features:**
- Percentile Rankings (Better than X%)
- Benchmark-Charts (Session vs. Durchschnitt)
- Performance-Labels (Exzellent/Gut/Durchschnittlich/Verbesserungsbedarf)
- Verbesserungsvorschläge
- Color-coded Performance Indicators

**Usage:**
```tsx
import { BenchmarkView } from '@/components/analytics';

<BenchmarkView
  sessionId="session123"
  analytics={analyticsData}
/>
```

### 7. TrendAnalysis
Session-Trends über Zeit mit Predictive Insights.

**Features:**
- Line Charts für Sentiment & Teilnahme-Trends
- Moving Averages (3-Session Glättung)
- Trend-Richtung Indikator (Up/Down/Neutral)
- Predictive Insights basierend auf Trend
- Zeitraum-Filter (Week/Month/Quarter/Year/All)

**Usage:**
```tsx
import { TrendAnalysis } from '@/components/analytics';

<TrendAnalysis
  mentorId="mentor123"
  timeRange="month"
/>
```

### 8. ResponseAnalyzer
Tiefe Text-Analyse mit Keyword Extraction und Category Clustering.

**Features:**
- Keyword Extraction mit Sentiment
- Category Clustering
- Volltext-Suche
- Question Filter
- Export als JSON Report
- KI-gestützte Analyse

**Usage:**
```tsx
import { ResponseAnalyzer } from '@/components/analytics';

<ResponseAnalyzer
  responses={responsesData}
  questions={questionsData}
  sessionTitle="Workshop XYZ"
/>
```

### 9. LiveAnalytics
Real-time Analytics während aktiver Session.

**Features:**
- Live Response Rate Graph
- Live Sentiment Tracking (letzte 10 Antworten)
- Engagement Score (0-100)
- Durchschnittliche Antwortzeit
- Auto-Update mit Firebase onSnapshot
- Live Indicator

**Usage:**
```tsx
import { LiveAnalytics } from '@/components/analytics';

<LiveAnalytics
  sessionId="session123"
  updateInterval={5000}
  showRealTimeChart={true}
/>
```

### 10. useAnalytics Hook
Custom Hook für Analytics-Logik mit Caching.

**Features:**
- Real-time Firebase Integration
- AI Service Calls
- Auto-Refresh Option
- Caching (5 Minuten)
- Loading & Error States

**Usage:**
```tsx
import { useAnalytics } from '@/components/analytics';

function MyComponent() {
  const {
    analytics,
    responses,
    session,
    loading,
    error,
    isRefreshing,
    refreshAnalytics,
    generateAnalytics
  } = useAnalytics('session123', {
    autoRefresh: true,
    refreshInterval: 30000
  });

  // Use analytics data...
}
```

## KI-Integration

Alle Analytics-Komponenten nutzen den `aiService` aus `/src/services/aiService.ts`:

### Verfügbare AI-Services:
- `analyzeText()` - Einzelne Text-Analyse
- `analyzeBatchTexts()` - Batch Text-Analyse
- `analyzeSentiment()` - Sentiment-Analyse
- `extractKeyInsights()` - Key Insights Extraktion
- `extractCommonThemes()` - Themen-Extraktion
- `extractTopConcerns()` - Top Concerns Extraktion
- `generateRecommendations()` - Empfehlungs-Generierung
- `generateFullAnalytics()` - Komplette Analytics-Generierung

## Firebase Integration

Alle Komponenten nutzen `dbService` für Echtzeit-Updates:

### Real-time Listeners:
- `subscribeToSession()` - Session Updates
- `subscribeToSessionResponses()` - Response Updates
- `subscribeToAnalytics()` - Analytics Updates

### Data Operations:
- `getAnalytics()` - Analytics abrufen
- `saveAnalytics()` - Analytics speichern
- `updateAnalytics()` - Analytics aktualisieren

## Charts mit Recharts

Die Komponenten nutzen Recharts für Visualisierungen:

### Verwendete Chart-Typen:
- **PieChart** - Sentiment Distribution
- **BarChart** - Benchmark Comparison
- **LineChart** - Trend Analysis
- **AreaChart** - Live Response Rate
- **RadarChart** - Session Comparison

## Performance-Optimierungen

### Caching:
- Analytics werden für 5 Minuten gecacht
- Verhindert unnötige AI API Calls
- Map-basierter Cache-Mechanismus

### Real-time Updates:
- Firebase onSnapshot für Live-Updates
- Debouncing für häufige Updates
- Cleanup bei Component Unmount

### Lazy Loading:
- Komponenten können lazy geladen werden
- Analytics nur bei Bedarf generieren
- Progressive Loading von Daten

## Best Practices

1. **Auto-Refresh mit Bedacht nutzen:**
   - Nur bei aktiven Sessions aktivieren
   - Interval nicht zu kurz setzen (min. 30s)
   - Deaktivieren wenn Tab nicht aktiv

2. **Error Handling:**
   - Alle Komponenten haben Error States
   - Fallback-Daten bei API-Fehlern
   - User-freundliche Error Messages

3. **Loading States:**
   - Skeleton Loaders verwenden
   - Progressive Loading
   - Optimistische Updates

4. **Accessibility:**
   - Semantic HTML
   - ARIA Labels
   - Keyboard Navigation

## Beispiel-Integration

```tsx
import React from 'react';
import {
  AIInsightsDashboard,
  LiveAnalytics,
  TrendAnalysis,
  useAnalytics
} from '@/components/analytics';

function SessionAnalyticsPage({ sessionId }: { sessionId: string }) {
  const { analytics, loading, error } = useAnalytics(sessionId, {
    autoRefresh: true,
    refreshInterval: 30000
  });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="space-y-6">
      {/* Live Analytics während aktiver Session */}
      <LiveAnalytics sessionId={sessionId} />

      {/* KI-Insights Dashboard */}
      <AIInsightsDashboard sessionId={sessionId} autoRefresh={true} />

      {/* Trend Analysis */}
      <TrendAnalysis mentorId={analytics?.mentorId || ''} timeRange="month" />
    </div>
  );
}

export default SessionAnalyticsPage;
```

## Environment Variables

Stelle sicher, dass folgende Environment Variables gesetzt sind:

```env
API_KEY=your_google_ai_api_key
FIREBASE_CONFIG=your_firebase_config
```

## Dependencies

- `react` >= 18.0.0
- `recharts` >= 2.0.0
- `lucide-react` >= 0.260.0
- `firebase` >= 10.0.0
- `@google/genai` - Google AI SDK

## Troubleshooting

### Problem: Analytics werden nicht aktualisiert
**Lösung:** Prüfe Firebase Listeners und Cache-Einstellungen

### Problem: AI-Analyse dauert zu lange
**Lösung:** Nutze Batch-Analyse statt einzelner Calls, reduziere Anzahl der analysierten Texte

### Problem: Charts werden nicht angezeigt
**Lösung:** Prüfe ob Recharts korrekt installiert ist und Daten im richtigen Format vorliegen

## Support

Bei Fragen oder Problemen:
1. Prüfe die Console auf Fehler
2. Verifiziere Firebase & AI Service Konfiguration
3. Teste mit Demo-Daten
4. Kontaktiere das Entwickler-Team

---

**Version:** 1.0.0
**Zuletzt aktualisiert:** 2026-02-11
**Autor:** Agent 8 - Analytics Integration Team
