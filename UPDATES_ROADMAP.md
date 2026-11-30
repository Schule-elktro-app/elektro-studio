# 🚀 Elektro Studio – Update- & Ideen-Roadmap

Hier sammeln wir alle Ideen und Wünsche für kommende Updates (`v1.0.2`, `v1.1.0`, …).  
Jedes neue Feature wird direkt in **Elektro Studio** eingebaut und automatisch als Update über GitHub veröffentlicht.

---

## 1. 🟦 TIA Portal (FUP & SCL)
- **SCL Syntax-Highlighting (farbiger Code):** Blaue Keywords (`IF`, `THEN`, `CASE`, `FOR`, `END_IF`), grüne Kommentare (`//`), braune Variablen (`"S1_Ein"`, `#Schritt`).
- **Baustein-Bibliothek erweitern:** Eigene **FB / FC Bausteine** anlegen und im `Main [OB1]` aufrufen (wie in deinem Mischer-Projekt mit `FB1`), plus **KOP (Kontaktplan)**-Ansicht umschaltbar.
- **Erweiterte Baustein-Simulation:** Echte Flankenbausteine & Schrittketten-Visualisierung (welcher Schritt im `CASE` gerade aktiv ist, leuchtet live grün).
- **Variablentabelle verbessern:** Import/Export als Excel/CSV + automatische Adressvergabe (`%I0.0`, `%Q0.0`, `%MW100`).

## 2. 🖵 SIMATIC HMI (KTP700)
- **Kurvenanzeige / Trend-Chart:** Live-Verlaufskurve für Temperaturen, Füllstände oder Drehzahlen in der HMI-Runtime.
- **Meldefenster / Störungshistorie:** Liste mit Zeitstempel, wann welcher Alarm (`Störung`, `Not-Aus`, `Übertemperatur`) gekommen und gegangen ist.
- **Rezeptur-Verwaltung (wie Stoffliste im Mischer):** Sollwerte für verschiedene Rezepte/Programme speichern und per Knopfdruck in die SPS laden.
- **Eigene Bilder / Hintergrundgrafiken auf das Panel laden:** Z. B. ein Foto/Schema einer echten Anlage als Hintergrund im HMI einfügen und Motoren/Ventile direkt darauf platzieren.

## 3. 🔌 sPlan Elektro-CAD & EPLAN-Funktionen
- **Automatische Querverweise (Blatt.Strompfad):** Spulen (`Q1` auf Seite `2.3`) zeigen live auf ihre Kontakte (`1.2`) und umgekehrt – mit Klick-Sprung zur verknüpften Seite.
- **Automatische Klemmenleiste (`-X1`, `-X2`) & Kabelplan:** Aus dem Schaltplan automatisch einen Klemmenplan erzeugen.
- **Leitungs-Nummerierung & Aderfarben/Querschnitt:** `1,5 mm²`, `2,5 mm²` direkt an der Leitung anzeigen und in die Stückliste übernehmen.
- **PDF-Direktexport als 1 Klick (ohne Druckdialog):** Schaltplan direkt als fertige PDF-Datei speichern.

## 4. 📝 Mitschrift, Formeln & PDF-Arbeitsblätter
- **Elektrotechnik-Formelsammlung & Rechner:** Schnelles Einfügen von Formeln ($U=R\cdot I$, $P=\sqrt{3}\cdot U\cdot I\cdot\cos\varphi$, Stern/Dreieck, Kondensator/Spule) inkl. automatischem Ausrechnen.
- **Mehrseitige PDF-Navigation & Lesezeichen** für dicke Schulskripte und Tabellenbücher.

## 5. ⚡ App & Komfort (`Elektro Studio`)
- **Offline-TailwindCSS bündeln:** Aktuell lädt das Design-CSS über das Internet CDN – wenn wir Tailwind direkt mit in die App packen, sieht **Elektro Studio** auch komplett **ohne Internet** (z. B. im Klassenzimmer / in der Werkstatt) immer 100 % perfekt aus! *(Sehr empfohlen für `v1.0.2`!)*
- **Vollbild-/Präsentations-Modus (F11)** & **Dark-Mode** umschaltbar.
- **Auto-Backup-Historie (letzte 5 Speicherstände):** Falls man sich mal vertut, mit 1 Klick auf den Stand von vorhin zurückspringen.
