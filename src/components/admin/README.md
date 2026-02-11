# Admin Panel - Live Feedback App

Komplettes Admin Panel für die 2B Ahead Live Feedback Applikation.

## Komponenten-Übersicht

### 1. AdminDashboard.tsx
**Hauptdashboard mit Gesamtstatistiken**

**Features:**
- Gesamtstatistiken (Total Sessions, Total Responses, Active Sessions, Avg Response Rate)
- Top Performing Sessions
- Sessions über Zeit (Line Chart)
- Response Verteilung (Bar Chart)
- Session Status Breakdown (Pie Chart)
- Filter nach Zeitraum, Mentor und Status

**Props:** Keine

**Verwendung:**
```tsx
import { AdminDashboard } from '@/components/admin';

function App() {
  return <AdminDashboard />;
}
```

---

### 2. MentorManagement.tsx
**Mentoren-Verwaltung**

**Features:**
- Liste aller Mentoren mit Statistiken
- Mentor hinzufügen/bearbeiten/löschen
- Admin-Status Toggle
- Suchfunktion
- Statistiken pro Mentor (Sessions, Responses, Active Sessions)

**Props:** Keine

**Verwendung:**
```tsx
import { MentorManagement } from '@/components/admin';

function App() {
  return <MentorManagement />;
}
```

---

### 3. SessionOverview.tsx
**Übersicht aller Sessions**

**Features:**
- Alle Sessions (alle Mentoren)
- Filter & Suche (Titel, Mentor, Access Code)
- Bulk-Aktionen (Delete, Export)
- Session-Details-Modal mit Analytics
- Checkbox-Auswahl für Bulk-Operationen
- CSV-Export

**Props:** Keine

**Verwendung:**
```tsx
import { SessionOverview } from '@/components/admin';

function App() {
  return <SessionOverview />;
}
```

---

### 4. AnalyticsDashboard.tsx
**Multi-Session Analytics & Vergleiche**

**Features:**
- Session-Auswahl (bis zu 5 Sessions)
- Multi-Session Vergleich
- Response & Sentiment Comparison Charts
- Radar Chart für Multi-Dimensional Vergleich
- Benchmark-Daten vs. Industry Standards
- Export als PDF
- Detaillierte Session-Insights

**Props:** Keine

**Verwendung:**
```tsx
import { AnalyticsDashboard } from '@/components/admin';

function App() {
  return <AnalyticsDashboard />;
}
```

---

### 5. Settings.tsx
**App-Einstellungen & Konfiguration**

**Features:**

#### Tab 1: App-Einstellungen
- App Name
- Support Email
- Max. Responses pro Session
- AI-Analyse aktivieren/deaktivieren
- Auto-Delete alter Sessions
- Aufbewahrungsdauer konfigurieren

#### Tab 2: Email-Templates
- Email-Templates verwalten
- Neue Templates erstellen
- Templates bearbeiten/löschen
- Variablen-System ({{mentorName}}, {{sessionTitle}}, etc.)

#### Tab 3: Benachrichtigungen
- Email bei neuer Response
- Email bei Session-Ende
- Wöchentlicher Report
- Slack Webhook Integration

#### Tab 4: API-Keys
- API-Keys erstellen/löschen
- Keys anzeigen & kopieren
- Usage-Tracking (Last Used)

**Props:** Keine

**Verwendung:**
```tsx
import { Settings } from '@/components/admin';

function App() {
  return <Settings />;
}
```

---

## Barrel Export

Alle Komponenten sind über einen zentralen Export verfügbar:

```tsx
import {
  AdminDashboard,
  MentorManagement,
  SessionOverview,
  AnalyticsDashboard,
  Settings
} from '@/components/admin';
```

---

## Dependencies

Das Admin Panel nutzt folgende Services und Komponenten:

### Services
- `dbService` - Firestore-Datenbankoperationen
- `aiService` - AI-gestützte Analytics

### Shared Components
- `Card`, `CardHeader`, `CardBody` - Card-Layout
- `Button` - Konsistente Buttons
- `Input` - Eingabefelder
- `Modal` - Modale Dialoge
- `Loader` - Loading-States
- `Badge` - Status-Badges

### Charts (Recharts)
- `LineChart` - Zeitverlauf
- `BarChart` - Vergleichsdaten
- `PieChart` - Prozentuale Verteilung
- `RadarChart` - Multi-Dimensional Comparison

---

## Design-System

Das Admin Panel folgt dem 2B Ahead Design-System:

### Farben
- **Primary:** `#64162D` (Burgundy)
- **Secondary:** Grautöne
- **Success:** `#10B981` (Grün)
- **Danger:** `#EF4444` (Rot)
- **Warning:** `#F59E0B` (Orange)

### Typography
- **Font:** System Font Stack
- **Weights:**
  - Regular: 400
  - Bold: 700
  - Black: 900

### Spacing
- Konsistente Abstände (8px-Grid)
- Rounded Corners: `rounded-2xl` (16px)

---

## Routing-Beispiel

Admin-Komponenten in ein Routing-System integrieren:

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import {
  AdminDashboard,
  MentorManagement,
  SessionOverview,
  AnalyticsDashboard,
  Settings
} from '@/components/admin';

function AdminPanel() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/mentors" element={<MentorManagement />} />
        <Route path="/admin/sessions" element={<SessionOverview />} />
        <Route path="/admin/analytics" element={<AnalyticsDashboard />} />
        <Route path="/admin/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## Features im Detail

### Filter & Suche
Alle Listen-Views unterstützen:
- Echtzeit-Suche
- Multiple Filter-Optionen
- Kombinierte Filter

### Bulk-Operationen
- Checkbox-Auswahl
- Bulk-Delete
- Bulk-Export (CSV)

### Export-Funktionen
- CSV-Export mit UTF-8 BOM
- PDF-Export (via pdfService)
- Korrekte Formatierung für Excel

### Responsive Design
- Mobile-First Ansatz
- Grid-Layout für Desktop
- Stack-Layout für Mobile
- Touch-optimierte Buttons

---

## Performance-Optimierungen

- `useMemo` für teure Berechnungen
- `useEffect` mit Dependencies
- Lazy Loading von Analytics
- Debounced Search
- Batch-Loading von Daten

---

## Error Handling

Alle Komponenten beinhalten:
- Try-Catch Blocks
- User-friendly Error Messages
- Loading States
- Empty States

---

## Accessibility

- Semantische HTML-Struktur
- ARIA-Labels
- Keyboard-Navigation
- Focus-Management in Modals

---

## Testing-Hinweise

Empfohlene Tests:
1. Filter-Funktionalität
2. Bulk-Operationen
3. Modal-Interaktionen
4. Data-Loading States
5. Export-Funktionen

---

## Erweiterungsmöglichkeiten

Potenzielle Erweiterungen:
- Real-time Updates via WebSocket
- Advanced Analytics mit ML
- Custom Report Builder
- Scheduling für Reports
- Multi-Tenant Support
- Role-Based Access Control (RBAC)

---

## Support

Bei Fragen oder Problemen:
- Email: support@2bahead.de
- Dokumentation: siehe `/docs`
- Code-Review: Vor Deployment

---

**Version:** 1.0.0
**Erstellt:** Februar 2026
**Agent:** Agent 6 - Admin Panel Specialist
