# Funktionsübersicht: Was funktioniert, was ist geplant

Getestet wurde automatisiert in Chrome (Desktop, Quer- und Hochformat) mit echten Klicks, Dateiimport/-export und PDF-Prüfung. **Nicht auf einem echten iPad getestet** sind alle Punkte mit ⚠️. Bitte teste sie vor dem Einsatz mit 2–3 iPads.

## ✅ Funktioniert (Phase 1, 2 und Teile von 3)
| Bereich | Stand |
|---|---|
| Startseite mit 8 großen Bereichen, Profile ohne Passwort | ✅ |
| 10 Themenwelten mit allen Unterthemen, Symbolen, Farben; eigenes Thema vorschlagen | ✅ |
| Reporteraufträge je Thema (Auftrag, Fragen, Quellen, Interviewfragen, Fotoideen, Satzanfänge, Layoutvorschläge, Checkliste, Zusatzaufgabe; Hilfen ein-/ausblendbar; 15 Themen mit eigenem Text, übrige Themen mit Auftrag je Themenwelt) | ✅ |
| Zufällige Reporter-Missionen (24): annehmen, speichern | ✅ |
| 3 Unterstützungsstufen, jederzeit wechselbar | ✅ |
| 10 Reporterrollen im Reporterpass wählbar, Reporterurkunde als PDF | ✅ (Rollen schalten keine Funktionen frei) |
| 22 Rubriken wählbar bei freien Seiten | ✅ |
| Werkzeugkiste: Umfrage (Stimmen zählen, Balken/Kreis), Interview, Comic (2/3/4/6), Rätsel (Quiz, Emoji, Geheimschrift, Bilderrätsel, Scherzfrage, Lösungsseite), Steckbrief (7 Typen), Testlabor (Kriterien, Sterne, Testsieger), Top 5, Pro/Kontra, Rezept, Faktenkarten, Leserbriefe, Bildergeschichte, Fotocollage, Notizsammlung | ✅ |
| 24 Layouts (23 geforderte + Lösungsseite) in 3 Ansichten: Beispiel, Arbeitsvorlage, Druckvorschau | ✅ |
| Touch-Editor: Antippen der Felder auf der Seite, feste Typografie, Layoutwechsel ohne Datenverlust, Farbvariante, Zitat, Infokasten | ✅ |
| Automatische Layoutanpassung, Überlauf-Hinweis, weitere Seite hinzufügen/entfernen | ✅ |
| Bilder: aus Fotos, Kamera, Zeichenpad, Zuschnitt, Austausch, Bildunterschrift, Einwilligungshinweis | ✅ Fotos/Zeichnen · ⚠️ Kamera |
| 12-Schritte-Ablauf mit Fortschritt, Überspringen, angepasste Checklisten | ✅ |
| Ansichtsmodi: Beispiel, Planung, Arbeit, Vorschau, Lesen, Redaktion | ✅ |
| Speichern: Autosave (IndexedDB), manuell, gemerkte Stände, Rückgängig/Wiederholen, Sicherungsdatei, Import | ✅ · ⚠️ Teilen/AirDrop |
| Redaktion: PIN, Prüfen, Kommentare, 6 Bearbeitungsstände, Freigabe, Seiten verwalten, Ausgaben, Themen/Missionen/Vorlagen, Aussehen, Logo | ✅ |
| Export: A5-PDF (148×210 mm geprüft), Doppelseiten-PDF, Broschüren-PDF (A4 quer, Druckreihenfolge, Vielfaches von 4), Blätterzeitung (nur Freigegebenes), Projektdatei, Artikeldateien (ZIP), Einzelartikel als PDF | ✅ |
| Offline nach erstem Laden (Service Worker, nur unter https) | ⚠️ |

## ⚠️ Bekannte Grenzen
- **Speicher je iPad:** Kein gemeinsames Online-Arbeiten. Austausch per Datei. Eine gemeinsame Online-Redaktion (mit abgesicherten Zugriffsrechten) ist **nicht** enthalten und wäre ein eigener Ausbau mit Server.
- **PIN:** schützt nur die Oberfläche. Wer die Entwicklerwerkzeuge des Browsers bedienen kann, kommt an die Daten. Für echte Zugriffssicherheit braucht man Geräteverwaltung oder einen Server.
- **PDFs** bestehen aus Seitenbildern (kein auswählbarer Text, größere Dateien).
- **Schriften:** Es werden Systemschriften genutzt (keine Webschriften, damit nichts nach außen geladen wird). Das Aussehen kann je Gerät leicht abweichen. Prüfe die Vorschau auf dem iPad, das später exportiert.
- **Bildzuschnitt:** Verschieben und Regler, kein Zwei-Finger-Zoom.
- **Zeichenpad:** einfach (Farben, 3 Stiftgrößen, Radierer, Rückgängig).
- **Aufträge:** 15 Themen haben eigene Texte, die übrigen nutzen den Auftrag ihrer Themenwelt mit eingesetztem Thema. Im Redaktionsbereich lassen sich alle anpassen.
- **Das Falzmaß** wird über feste Innen-/Außenränder (17 mm / 11 mm) berücksichtigt; Beschnitt gibt es nicht. Prüfe einen Probedruck.

## 🔜 Noch nicht verfügbar (in der Werkzeugkiste als „Kommt bald“ markiert)
Vergleichstabelle, Experimentierprotokoll, Zeitstrahl, kleine Infografik.

## ⚠️ Vor dem Einsatz auf echten iPads testen
1. Installation auf dem Home-Bildschirm und Offline-Start.
2. Kamera und Fotoauswahl in der Bildauswahl.
3. Teilen/AirDrop beim Sichern und Import der Datei in der Redaktion.
4. Tastatur und Diktat in Textfeldern, Hoch- und Querformat.
5. Probedruck des Broschüren-PDFs (doppelseitig, kurze Kante).

## Neu: AJ-Augenblick
- Name „AJ-Augenblick“ und Logo (A & J, Augenblick, Schülerzeitung) auf Titelseite, Kopfzeile und App-Symbol. Ein eigenes Schullogo lässt sich im Redaktionsbereich unter „Aussehen“ ersetzen.
- Anmeldung nur über die acht Klassentiere, je Klasse fünf Farben (bis zu fünf Kinder pro Klasse). Tiere und Klassennamen sind im Redaktionsbereich unter „Klassen“ änderbar.
- Beitrag mit Einstieg, Hauptteil und Schluss (Tipps und Satzanfänge). Auf einem echten iPad noch nicht getestet.
- Wichtig für GitHub Pages vom iPhone: Die Einzeldatei index.html enthält die komplette App.
