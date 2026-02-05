# Playground

## Aufgaben-Board (Demo)

Eine kleine Web-App, in der deine Freundin Aufgaben erstellen, priorisieren und dir zuweisen kann.
Du kannst die Aufgaben abhaken – danach erhält sie eine Benachrichtigung (lokale Push-Notification via Service Worker).

### Features
- Login für zwei Rollen (Managerin/"Freundin" und Bearbeiter/"Ich")
- Aufgaben anlegen, priorisieren und anzeigen
- Aufgaben als erledigt markieren
- Benachrichtigung, wenn eine Aufgabe erledigt wurde

### Lokales Ausführen
```bash
python3 -m http.server 8080
```
Anschließend `http://localhost:8080` öffnen.

### Demo-Logins
- freundin / 1234
- ich / 1234
