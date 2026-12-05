# High Contrast – Umsetzung und Prüfgrenzen

Aubergine wurde durch High Contrast ersetzt. Das Theme ist eine optionale Ergänzung dieser GoodUI-Quellcode-Edition, keine Zertifizierung der Bibliothek oder der Beispielanwendungen. Carbon, Nord und Fruit Pop behalten ihre bestehenden Paletten.

## Kontrastprüfung

`npm run check:themes` prüft die tatsächlichen exportierten Farbdefinitionen. Der Build führt denselben Test aus. Ein unterschrittener Grenzwert bricht den Build ab. Der maschinenlesbare Bericht liegt in `public/high-contrast-report.json` und wird mit der Website ausgeliefert.

| Umfang | Paare | Mindestwert im Test | Geforderter Grenzwert |
| --- | ---: | ---: | ---: |
| Text, Metadaten, Akzenttexte, Text auf gefüllten Aktionen; Hell und Dunkel | 56 | 9,919:1 | 7:1 |
| Konturen, Akzentgrafiken, Fokusfarben; Hell und Dunkel | 36 | 6,369:1 | 3:1 |

Die Berechnung verwendet die relative sRGB-Luminanz und bewertet den ungerundeten Wert. Das Ergebnis gilt für die aufgelisteten Tokenpaare. Transparenz, beliebige Anwendungsinhalte, zusätzliche Custom-Themes, Bilder und sämtliche tatsächlichen Pixelkombinationen der 162 Komponenten sind damit nicht vollständig geprüft.

## Beiträge zu WCAG 2.2

| Kriterium | Beitrag | Prüfstatus / Grenze |
| --- | --- | --- |
| 1.4.3 Kontrast Minimum, 1.4.6 Kontrast erhöht | Textfarben für die genannten Grund- und Akzentflächen mit Ziel mindestens 7:1 | Palette automatisiert geprüft; ganze Anwendung nicht zertifiziert |
| 1.4.11 Nicht-Text-Kontrast | Deutliche Eingabegrenzen, Menüränder, Kontrollindikatoren und Akzentgrafiken | Genannte Tokenpaare automatisiert geprüft; komplexe Diagramme und Karten brauchen zusätzliche Prüfung |
| 1.4.1 Benutzung von Farbe | Links unterstrichen; ausgewählte Schaltflächen/Optionen mit zusätzlicher doppelter Kontur/Unterstreichung; ungültige Eingaben zusätzlich gestrichelt | Implementiert; nicht jede semantische Farbzuordnung der Basis ist vollständig geprüft |
| 2.4.7 Fokus sichtbar, 2.4.13 Fokusdarstellung | Durchgehender 3-CSS-Pixel-Fokusrahmen mit Abstand und kontrastierender Trennung | CSS und Tastaturprobe an der Mail-Suche geprüft; alle Überdeckungs-/Clippingfälle nicht vollständig geprüft |
| 2.4.11 / 2.4.12 Fokus nicht verdeckt | Scroll-Abstand, zugänglicher Skip-Link, bestehende native Dialoge mit Fokusfang und Rückgabe | Repräsentative Dialogproben; keine vollständige Prüfung aller überlagernden Elemente |
| 1.4.4 Textvergrößerung | Bedienbeschriftungen in rem; Schaltflächen/Eingaben wachsen in der Höhe, Beschriftungen dürfen umbrechen | Einstellungen und Mail bei 200 % Root-Schrift und 320px Breite geprüft; vollständiger realer Browser-/Textzoom bleibt separat zu prüfen |
| 1.4.10 Reflow | Responsive Panels und überarbeitete Kopf-/Navigationsbereiche; keine feste Mindestbreite für Textinhalte | Repräsentative 320-CSS-Pixel-Prüfung; notwendige zweidimensionale Kalender-/Kartenflächen scrollen separat |
| 1.4.12 Textabstände | Flexible Feld-/Schaltflächenhöhe, Umbruch für Listen und Beschriftungen | Repräsentative Prüfung mit 1,5 Zeilenhöhe, 2em Absatzabstand, 0,12em Buchstaben- und 0,16em Wortabstand |
| 1.4.8 Visuelle Darstellung | Keine erzwungene Blocksatzdarstellung, Lesebereiche bis 70ch, Hell-/Dunkel-Auswahl | Unterstützender Beitrag; keine vollständige Erfüllung aller Teilanforderungen behauptet |
| 2.5.8 Zielgröße, 2.5.5 erweiterte Zielgröße | Primäre Bedienfelder und Symbolaktionen mit mindestens 44px bzw. 2,75rem; Monatskalender-Zellen vergrößert | Keine vollständige Zielgrößenprüfung sämtlicher Komponenten; dichte Kalender-/Tabellenansichten separat prüfen |
| 2.3.3 Animation durch Interaktion | Im High-Contrast-Modus entfallen Animationen und Übergänge bei prefers-reduced-motion | CSS-Unterstützung; manuell gestartete Demo-Simulation bleibt pausierbar |

## System-Kontrastfarben

`forced-colors: active` verwendet CSS-Systemfarben wie Canvas, CanvasText, LinkText, Highlight und HighlightText. `forced-color-adjust` bleibt aktiv; wichtige Auswahlformen nutzen echte Konturen statt ausschließlich Schatten. Eine reale Windows-Kontrastmodus-Prüfung war in der verfügbaren Browserumgebung nicht möglich und ist offen.

## GoodUI-Vertrag

`GoodThemeDefinition` erhält das optionale Feld `contrast: 'standard' | 'high'`. Die vorhandenen Definitionen bleiben gültig. `good-theme` setzt `data-good-contrast` auf der äußeren Wurzel; die wiederverwendbaren Regeln stehen in `angular/projects/goodui/src/high-contrast.css`. Studio-spezifische Anpassungen liegen getrennt in `homepage/src/high-contrast-studio.css`. Ein anderes registriertes Theme kann denselben Darstellungsvertrag aktivieren.

Die historische ID `aubergine` löst auf `high-contrast` auf, solange keine explizite eigene Definition mit ID `aubergine` registriert wurde. Bei einem Wechsel auf ein Standardtheme greifen die High-Contrast-Regeln nicht mehr. Die Studio-Navigation bleibt in High Contrast auf dem Desktop ausgeschrieben; die vorherige Einklapp-Präferenz bleibt für andere Themes erhalten.

## Offene Prüfungen

Vollständige Screenreader- und Tastaturprüfung, reale Browser-Zoommatrix, Windows-/OS-Kontrastmodi, alle Tabellen-/Diagrammzustände, dynamische Fremdinhalte und komplette Prozesse sind weiter erforderlich. Farbunterscheidung von Kalenderkategorien und komplexen Visualisierungen ist nicht allein durch dieses Theme vollständig gelöst. In engen Kalenderansichten steht die Agenda als textuelle Alternative bereit; Termindetails enthalten die vollständigen Angaben.

## Quellen

- [W3C: 1.4.6 Contrast (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html)
- [W3C: 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- [W3C: 2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)
- [W3C: 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- [W3C: 1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)

## Browserproben dieser Fassung

- Helle und dunkle Variante geprüft; Wechsel zurück auf Carbon entfernt die High-Contrast-Darstellung und stellt die vorherige Einklapp-Präferenz wieder her.
- Einstellungen: 320px Test-Viewport (305px Inhaltsbreite mit Scrollleiste), kein horizontaler Seitenüberlauf; zusätzlich Textabstände nach 1.4.12 und 200 % Root-Schrift geprüft.
- Mail: 320px Breite mit 200 % Root-Schrift, kein horizontaler Seitenüberlauf; 422,8px Listenhöhe, Listenende und Beginn der unteren Navigation jeweils bei y=652. Suche und Ergebnisübernahme bleiben bedienbar; der Werkzeugdialog scrollt innen.
- Registrierung: 320px Test-Viewport mit Textabständen und eingeblendeten Validierungsfehlern. Hilfetext und Fehlermeldung im Passwortfeld liegen getrennt (14px Abstand in der Probe); keine Überlagerung und kein horizontaler Seitenüberlauf.
- Tastaturprobe in der Mail-Suche: Fokusrahmen am Filter-Combobox-Auslöser 3px, durchgehend, in der dunklen Variante Signalgelb.
- WCAG-Seite enthält den ergänzten Prüfumfang und den Link zum Farbtestbericht.

Die Zoom-Tastenkombination der verfügbaren Cloud-Browser-Steuerung veränderte den realen Browser-Zoom nicht. Deshalb wird der 200-%-Test ausdrücklich als Root-Schrift-Test dokumentiert; eine echte Zoomprüfung und native forced-colors-Prüfung werden nicht als bestanden ausgegeben.
