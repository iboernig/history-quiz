# Past Puzzle — Turniermodus

Ein Wordle-ähnliches Jahresrätsel-Spiel für Gruppen.  
Jeder Spieler öffnet dasselbe Link auf seinem Handy und spielt gleichzeitig.  
Ein Host-Bildschirm (Laptop/Beamer) zeigt die Live-Ergebnisse.

---

## Voraussetzungen

- **Node.js** muss installiert sein: https://nodejs.org  
  (einmal installieren, danach immer nutzbar — oder ohne Node.js als Container starten, siehe unten)
- Alle Spieler müssen sich im **gleichen WLAN** befinden wie der Server-Rechner.

---

## Dateien — alles in einem Ordner

```
📁 Questions/
   server.js                     ← Server-Programm
   puzzles.js                    ← Rätseldaten (9 Rätsel)
   past-puzzle-turnier.html      ← Spieler-Seite
   past-puzzle-turnier-host.html ← Host-Übersicht
   Containerfile                 ← Container-Build (optional)
```

> **Puzzle-Daten ändern:** Öffne `puzzles.js` in einem Texteditor und passe `year` und `hints` an.

---

## Server starten

1. Terminal / Eingabeaufforderung öffnen
2. In den Ordner mit den Dateien wechseln:
   ```
   cd C:\GitHub\Questions
   ```
3. Server starten:
   ```
   node server.js
   ```

Du siehst dann eine Ausgabe wie:

```
╔══════════════════════════════════════════════╗
║   Past Puzzle — Turniermodus                  ║
╠══════════════════════════════════════════════╣
║   Spieler : http://localhost:3000             ║
║   Host    : http://localhost:3000/host        ║
║   [Wi-Fi        ]  Spieler : http://192.168.1.42:3000
║                             Host    : http://192.168.1.42:3000/host
║   [vEthernet VPN]  Spieler : http://10.85.3.228:3000
║                             Host    : http://10.85.3.228:3000/host
╚══════════════════════════════════════════════╝
```

4. Die **Wi-Fi-URL** (z. B. `http://192.168.1.42:3000`) per Chat/QR-Code an die Spieler schicken.  
   Alle URLs führen zum gleichen Spiel — aber nur die Wi-Fi-IP ist von Handys im gleichen WLAN erreichbar.
5. Die **Host-URL** (`.../host`) auf deinem Laptop oder Beamer öffnen.

> Server läuft solange das Terminal offen ist. Mit **Strg+C** beenden.

---

## Server als Container starten (optional)

Statt Node.js zu installieren, kannst du den Server auch als Container starten. Basis ist das Node.js-Basis-Image der **Red Hat Hardened Images** (`registry.access.redhat.com/hi/nodejs` — anonymes Pullen ohne Login):

```
podman build --format docker -t past-puzzle .
podman run -d --name past-puzzle --init -p 3000:3000 past-puzzle
```

- Spieler- und Host-URLs wie oben (`http://<IP>:3000` bzw. `http://<IP>:3000/host`)
- `--format docker` bewahrt den Healthcheck im Image, `--init` sorgt für sauberes Stoppen
- Stoppen: `podman stop past-puzzle` — später mit `podman start past-puzzle` weitermachen
- Mit Docker funktioniert das Grundkommando analog (`docker build -t past-puzzle .`, `docker run -d --init …`)

**Spielstand dauerhaft sichern:** Im Container überlebt `game-data.json` Stop/Start — beim **Entfernen** (`podman rm`) geht er verloren. Wer ihn über Container-Wechsel hinweg behalten will, bindet die Datei ein:

```
touch game-data.json
podman run -d --name past-puzzle --init -p 3000:3000 \
  --userns=keep-id:uid=65532,gid=65532 \
  -v "$PWD/game-data.json:/app/game-data.json:Z" past-puzzle
```

> `--userns=keep-id:uid=65532,gid=65532` gehört zu Podman: der Server läuft im Container als Nicht-Root-User 65532, und so darf er die eingebundene Datei schreiben. Ohne die Option (z. B. unter Docker) stattdessen die Datei für den Container-User schreibbar machen: `sudo chown 65532 game-data.json`.

> Die Container-Kommandos sind für Linux/macOS geschrieben (getestet mit rootless Podman auf Fedora). Unter Windows am besten in WSL ausführen.

---

## Ablauf eines Turniers

### Vorbereitung
1. Server starten (s. o.)
2. Host-Seite auf dem Präsentationsbildschirm öffnen: `http://<IP>:3000/host`
3. Spieler-Link teilen — entweder als Text oder als QR-Code

### Runde spielen
1. Jeder Spieler öffnet den Link, gibt seinen Namen ein und drückt **„Spiel beitreten"**
2. Alle spielen **gleichzeitig** das gleiche Jahresrätsel auf ihrem Handy
3. 4 Versuche, 4 Hinweise — nach jedem falschen Versuch wird ein neuer Hinweis freigeschaltet
4. Nach dem letzten Versuch (oder wenn das Jahr erraten wurde) erscheint das Ergebnis automatisch
5. Sobald **alle Spieler** ihre Antwort abgegeben haben, startet die nächste Runde automatisch
6. Auf der Host-Seite siehst du den Fortschritt in Echtzeit

> Der Host-Button **„Nächste Runde"** erzwingt den Wechsel manuell — z. B. wenn ein Spieler hängt.

### Nach allen Runden
- Der Endstand erscheint automatisch, wenn alle 9 Runden abgeschlossen sind
- **„Spiel beenden"** beendet das Spiel vorzeitig
- Spieler sehen auf ihrem Handy ebenfalls den Endstand
- **„Neues Spiel"** löscht alle Ergebnisse und startet mit neuer Reihenfolge (Bestätigung erforderlich)

### Punkte
| Versuche | Punkte |
|----------|--------|
| 1        | 4 Pkt  |
| 2        | 3 Pkt  |
| 3        | 2 Pkt  |
| 4        | 1 Pkt  |
| Falsch   | 0 Pkt  |

---

## Lokal testen (kein zweites Gerät nötig)

Du kannst das komplette Turnier auf einem einzigen Rechner ausprobieren:

### Schnelltest mit zwei Tabs

1. Server starten: `node server.js`
2. Tab 1 → `http://localhost:3000` → Name **„Alice"** → spielen
3. Tab 2 → `http://localhost:3000` → Name **„Bob"** → spielen
4. Tab 3 (Host) → `http://localhost:3000/host` → Ergebnisse beobachten
5. Wenn Alice **und** Bob eine Runde abgeschlossen haben → nächste Runde startet **automatisch** in beiden Tabs
6. Nach allen 9 Runden → Endstand erscheint automatisch auf allen Tabs
7. **„Neues Spiel"** auf der Host-Seite → alles zurücksetzen, Tabs 1 & 2 können neuen Namen eingeben

> **Tipp:** Öffne Tab 1 und Tab 2 in **privaten / Inkognito-Fenstern**, damit beide unabhängige `localStorage`-Einträge haben und du keine Namenskollisionen bekommst.

### Was du beim Testen beobachten solltest

| Was zu sehen | Wo |
|---|---|
| Runde ohne Jahr in der Titelzeile (nur „Runde X von 9") | Spieler-Tab |
| Punktzahl und Lösungsjahr nach Abgabe | Spieler-Tab (Done-Screen) |
| „X von Y haben abgegeben — wechselt automatisch …" wenn alle fertig | Host-Tab (Statuszeile oben rechts) |
| Nächste Runde startet ohne Klick, sobald alle abgegeben haben | Spieler-Tabs (nach max. 3 Sek.) |
| Reihenfolge der Rätsel ändert sich bei „Neues Spiel" | Host-Spaltenkopf (Jahreszahlen wechseln) |

### Spielstand zurücksetzen

- **Im Browser:** „Neues Spiel" auf der Host-Seite
- **Manuell (bei gestopptem Server):** Datei `game-data.json` löschen — beim nächsten Start wird sie neu angelegt

---

## Häufige Probleme

| Problem | Lösung |
|---------|--------|
| Spieler können die Seite nicht öffnen | Beide im gleichen WLAN? Firewall auf dem Server-Rechner prüfen. Windows: bei der Firewall-Abfrage „Privates Netzwerk zulassen" bestätigen. |
| `node: command not found` | Node.js installieren: https://nodejs.org — oder die Container-Variante nutzen (s. o.) |
| `Error: Cannot find module './puzzles.js'` | Terminal-Verzeichnis prüfen — `cd` in den Ordner mit `server.js` |
| Ergebnis wird nicht gespeichert (Toast „Fehler") | Server noch aktiv? Terminal prüfen. Seite neu laden. |
| Spieler sieht noch altes Rätsel nach „Nächste Runde" | Automatische Aktualisierung alle 3 Sekunden — kurz warten. |
