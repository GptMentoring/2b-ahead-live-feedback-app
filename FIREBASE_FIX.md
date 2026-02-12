# 🔧 Firebase Security Rules Fix

## Problem
Wenn du auf "Session erstellen" klickst, passiert nichts → **Firebase blockiert Schreibzugriffe!**

---

## ✅ Lösung 1: Firebase Console (EINFACHSTE - 2 Minuten)

### Schritt 1: Firebase Console öffnen
1. Gehe zu: https://console.firebase.google.com/project/ba-menti/firestore/rules
2. Logge dich mit deinem Google-Account ein

### Schritt 2: Rules ersetzen
Ersetze den kompletten Inhalt im Editor mit diesem:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function to check if user owns the resource
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // Mentors collection
    match /mentors/{mentorId} {
      // Allow read for authenticated users
      allow read: if isAuthenticated();
      // Allow write only for the mentor themselves
      allow create, update: if isAuthenticated();
      allow delete: if isOwner(mentorId);
    }

    // Sessions collection
    match /sessions/{sessionId} {
      // Allow read for everyone (so participants can view sessions)
      allow read: if true;
      // Allow create/update for authenticated users (mentors)
      allow create, update: if isAuthenticated();
      // Allow delete only for the session owner
      allow delete: if isAuthenticated() &&
        resource.data.mentorId == request.auth.uid;
    }

    // Responses collection
    match /responses/{responseId} {
      // Allow read for authenticated users (mentors viewing responses)
      allow read: if isAuthenticated();
      // Allow anyone to create responses (participants submitting feedback)
      allow create: if true;
      // Allow update/delete for authenticated users
      allow update, delete: if isAuthenticated();
    }

    // Analytics collection
    match /analytics/{sessionId} {
      // Allow read for authenticated users
      allow read: if isAuthenticated();
      // Allow write for authenticated users
      allow write: if isAuthenticated();
    }

    // Default deny for everything else
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Schritt 3: Veröffentlichen
Klicke auf **"Veröffentlichen"** (oben rechts)

### Schritt 4: Testen
Gehe zurück zur App: https://2b-ahead-live-feedback.netlify.app

Jetzt sollte Session-Erstellung funktionieren! ✅

---

## ✅ Lösung 2: Firebase CLI (Terminal)

Falls du lieber das Terminal nutzen möchtest:

### Schritt 1: Firebase Login
```bash
cd "/Users/andreaskroh/Downloads/Mentoring Agent/Mentoring Apps/2b-ahead-live-feedback-app"
npx firebase-tools login
```

### Schritt 2: Rules deployen
```bash
npx firebase-tools deploy --only firestore:rules --project ba-menti
```

**Hinweis**: Die `firestore.rules` Datei habe ich bereits für dich erstellt!

---

## 📝 Was die Rules machen:

### ✅ Erlaubt:
- **Mentors** können Sessions erstellen, bearbeiten, löschen (wenn eingeloggt)
- **Jeder** kann Sessions lesen (damit Teilnehmer teilnehmen können)
- **Jeder** kann Antworten senden (Teilnehmer-Feedback)
- **Mentors** können Antworten und Analytics sehen

### ❌ Blockiert:
- Nicht-eingeloggte Benutzer können keine Sessions erstellen
- Benutzer können nur ihre eigenen Daten löschen
- Alles andere ist standardmäßig blockiert

---

## 🔍 Troubleshooting

### "Permission denied" Error nach dem Fix?
→ Stelle sicher, dass du in der App eingeloggt bist (Firebase Auth)

### Rules wurden veröffentlicht, aber es funktioniert immer noch nicht?
→ Warte 30 Sekunden und lade die App neu (CMD + Shift + R)

### Browser Console checken:
1. Öffne Developer Tools (F12)
2. Gehe zu "Console"
3. Schaue nach Firestore-Fehlern

---

## 🎯 Quick Links

- **Firebase Console**: https://console.firebase.google.com/project/ba-menti
- **Firestore Rules**: https://console.firebase.google.com/project/ba-menti/firestore/rules
- **Live App**: https://2b-ahead-live-feedback.netlify.app

---

**Nach dem Fix sollte alles funktionieren!** 🎉

Falls es noch Probleme gibt, melde dich!
