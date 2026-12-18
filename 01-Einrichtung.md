# Einrichtung der Reporterwerkstatt

Die Reporterwerkstatt ist eine Web-App aus reinen Dateien (HTML, CSS, JavaScript). Es gibt keinen Server, keine Datenbank, keine Konten und keine externen Dienste.

## Variante A – Ausprobieren auf dem Computer
1. Ordner entpacken.
2. `index.html` im Browser (Chrome, Safari, Edge) öffnen. Fertig.
   (Aus dem Ordner heraus funktioniert alles bis auf die Offline-Installation; die braucht eine echte Webadresse, siehe B.)

## Variante B – Link für die iPads (empfohlen)
Die App wird wie eine Webseite ausgeliefert. Alle Dateien müssen **im selben Ordner** liegen (so wie im Paket).
1. Den kompletten Ordner auf einen Webspace legen. Geeignet sind zum Beispiel der Webspace der Schule, ein schulischer Server oder GitHub Pages. Wichtig ist **https**. Prüfe vorher, ob die Datenschutzvorgaben deiner Schule das Hosting dort erlauben. Die App sendet selbst keine Daten, aber der Server sieht Zugriffe.
2. Den Link auf den iPads in Safari öffnen.
3. Teilen-Symbol → „Zum Home-Bildschirm“. Danach startet die App wie eine App und läuft nach dem ersten Laden auch ohne Internet.

Aktualisierung: Dateien auf dem Server ersetzen. In `sw.js` die Zeile `const V='rw-1';` hochzählen (`rw-2` …), damit die iPads die neue Fassung laden.

## Wichtig zu den iPads
- Jedes iPad hat seinen **eigenen** Speicher im Browser. Beiträge auf iPad A sind nicht automatisch auf iPad B. Austausch läuft über Dateien (AirDrop oder Dateien-App), siehe Betreuer-Anleitung.
- Nutzt die Kinder-Profile und die App immer im **gleichen** Browser (Safari oder Home-Bildschirm-App). Die Home-Bildschirm-App und Safari haben getrennte Speicher.
- Private Browser-Tabs speichern nicht dauerhaft. Die App weist darauf hin.
- Die Kamera funktioniert nur, wenn die Schule sie freigibt (Geräteverwaltung/MDM).

## Dateistruktur
```
index.html            Startseite der App
manifest.webmanifest  Installation auf dem Home-Bildschirm
sw.js                 Offline-Zwischenspeicher
css/app.css           Gestaltung der Oberfläche
icons/                App-Symbole
js/data.js            Themenwelten, Aufträge, Missionen, Rollen, Rubriken, Checklisten
js/kinds.js           Beitragsarten (Formulare) und Beispielinhalte
js/layout.js          Layout-Maschine und alle 24 Seitenvorlagen
js/render.js          Seitenzeichnung (Bildschirm, PDF), Bildverwaltung, PDF-Schreiber, Broschüren-Reihenfolge
js/store.js           Speichern (IndexedDB), Projektdateien, Import/Export
js/sample.js          Fiktive Beispielzeitung
js/ui.js, ctl.js      Oberflächenbausteine und Eingabeelemente
js/reader.js          Blätterzeitung
js/export.js          PDF-, ZIP- und Blätterzeitungs-Export
js/app.js, views.js, work.js, red.js, boot.js   Ansichten, Arbeitsbereich, Redaktion, Start
docs/                 Diese Anleitungen
```
Neue Themen, Missionen, Vorlagen-Auswahl und Farben stellst du im Redaktionsbereich ein, ohne Code anzufassen. Neue Layouts programmierst du in `js/layout.js` mit `LX.def(...)`.
