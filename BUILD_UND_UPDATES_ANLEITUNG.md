# ⚡ Elektro Studio – Desktop-App (.exe) & Updates

Dieses Verzeichnis enthält das fertige **Electron Desktop-App-Projekt** für **Elektro Studio**.

---

## 1. Wo werden meine Daten gespeichert? (Update-sicher!)
Sobald du **Elektro Studio** als Desktop-App startest, werden **alle Fächer, PDFs, FUP/SCL-Programme, HMI-Panels und sPlan-Schaltpläne** automatisch doppelt gesichert:
1. In der App-eigenen **IndexedDB**
2. Als echte lokale Sicherungsdatei auf deiner Festplatte unter:
   `C:\Users\<DeinName>\AppData\Roaming\Elektro Studio\workspace.json` (inkl. `workspace.backup.json`)

> **Wichtig:** Beim Deinstallieren oder beim Installieren eines Updates bleibt dieser Ordner erhalten (`"deleteAppDataOnUninstall": false`). Deine Projekte gehen also bei keinem Update verloren!
> Über den Button **`🔄 Updates`** -> **`📂 Speicherordner in Windows öffnen`** kannst du den Ordner jederzeit direkt aufrufen.

---

## 2. Fertige `.exe` (Installer & Portable) erstellen

### Option A: Lokal auf diesem PC bauen (mit Node.js)
Da auf diesem PC aktuell noch kein Node.js installiert ist, kannst du es einmalig in PowerShell installieren:
```powershell
winget install OpenJS.NodeJS.LTS
```
Danach ein neues PowerShell-Fenster öffnen und im Ordner `elektro_studio` ausführen:
```powershell
cd C:\Users\damia\.gemini\antigravity\scratch\elektro_studio
npm install
npm run dist
```
Im Unterordner **`dist/`** liegen danach direkt:
- **`Elektro-Studio-1.0.0-x64.exe`** (Installations-Setup mit Startmenü- & Desktop-Verknüpfung)
- **`Elektro-Studio-1.0.0-x64-portable.exe`** (Portable Version ohne Installation)

---

### Option B: Kostenlos über GitHub bauen & Auto-Updates nutzen (Empfohlen!)
Im Ordner `.github/workflows/build-release.yml` liegt bereits ein fertiger Build-Workflow.

1. Erstelle auf GitHub ein Repository namens **`elektro-studio`**.
2. Trage in `package.json` unter `"publish"` deinen GitHub-Namen bei `"owner"` ein.
3. Lade den Inhalt von `elektro_studio` hoch und erstelle ein Release-Tag (z. B. `v1.0.0`):
   ```powershell
   git tag v1.0.0
   git push origin v1.0.0
   ```
4. GitHub baut vollautomatisch die Windows-`.exe` und stellt sie unter **Releases** zum Herunterladen bereit!
5. **Updates:**
   - **Automatisch:** Wenn du später `version` in `package.json` erhöhst (z. B. `1.0.1`) und taggst (`v1.0.1`), erkennt **Elektro Studio** das Update über **`🔄 Updates` -> `🔍 Nach Updates suchen`** und installiert es selbstständig.
   - **Manuell:** Alternativ kannst du im Update-Fenster einfach auf **`🌐 Download-Seite (Releases)`** klicken oder eine heruntergeladene `.exe` direkt über **`📦 .exe Update-Datei wählen`** starten.
