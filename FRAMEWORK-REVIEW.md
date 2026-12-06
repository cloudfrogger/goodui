# GoodUI framework review — 2026-12-05

## Ergebnis

GoodUI eignet sich in dieser Quellcode-Edition als kompositionsfähiger Angular-Baukasten für anspruchsvolle SPA-Oberflächen. Acht unterschiedliche Anwendungen verwenden dieselben Layout-, Formular-, Tabellen-, Navigations- und Inhaltskomponenten. Die Beispiele benötigen keine eigenen Präsentationselemente, CSS-Klassen oder Tailwind-Utilities.

GoodUI ist jetzt ein eigenständiges Angular-Library-Projekt unter `angular/projects/goodui`. Die Homepage verwendet das gebaute Paket unter `angular/dist/goodui`, ohne TypeScript-Quellalias. Die Distribution enthält Partial Compilation, öffentliche Typen, fertig kompiliertes CSS, Tokens, README, Lizenz und den gebündelten PDF-Worker. `check:package` baut einen getrennten Consumer aus dem gepackten Archiv ohne Studio-Dateien und ohne Tailwind-Konfiguration. Eine npm-Veröffentlichung ist nicht Teil dieser Umstellung.

## Geprüfte Architektur

| Bereich | Befund und Evidenz |
| --- | --- |
| Komposition | 20 tatsächliche Angular-Templates werden per Angular-AST geprüft. Alle Beispiel-HTML-Dateien und alle Studio-Guides werden automatisch gefunden; neues Beispiel-Markup kann den Guard nicht durch eine vergessene Dateiliste umgehen. |
| Vollständigkeit | 137 ursprüngliche Selektoren plus 47 additive Erweiterungen: 184 Selektoren in 75 Familien. `check-catalog.mjs` prüft Zuordnung, Quellselektor, öffentliche Modul-Exporte und Dokumentationsroute. |
| Struktur | Die Anwendungen kombinieren GoodUI-Elemente. Wiederverwendbare Renderer liegen in `angular/projects/goodui/src/lib`, ihre Styles in der Bibliothek; Fachzustand und Demo-Adapter liegen in `homepage/src/app/examples`. |
| Vollflächen | `GoodFillHostDirective`, `good-workspace`, Panels, Scrollflächen und Resizable bilden einen gemeinsamen Höhenvertrag. Chat und Mail-Komposition passen ebenfalls hinein. |
| Einfacher Standardfall | `good-basic-table` bietet einfache Spalten ohne TanStack-Typen. `good-advanced-table` und der bestehende `good-table` bleiben für reichere Ansichten erhalten. |
| Formulare | Native Inputs, Angular-Forms-Unterstützung der vorhandenen Controls, Feldfehler und Fokus auf ungültige Felder. Neue Radio-Karten behalten die bestehende Radio-API und CVA-Semantik. |
| Kommunikation | Gemeinsame Anhänge für Mail und Chat. Chat-Inhalt, Nachricht, Verlauf, Eingabe und Layout sind getrennt und transportunabhängig. Assistent und Messenger teilen ihre Datenmodelle. |
| Anpassbarkeit | Inputs für Varianten, Slots für Erweiterungen, optionale eigene Nachrichtenaktionen und semantische CSS-Tokens. Kein fest eingebauter LLM-, Messenger- oder Mailanbieter. |
| Sicherheit der Darstellung | Nachrichten werden als Daten-AST gerendert. Rohes HTML bleibt Text, ausführbare URL-Schemata werden abgelehnt. Code verwendet den vorhandenen lazy Highlighter. Keine neue Rendering-Abhängigkeit. |
| Themes und Sprachen | Bestehende fünf Themes, fünf UI-Sprachen und acht regionale Locales bleiben erhalten. Dark High Contrast und RTL wurden mit dem neuen Chat im Browser geprüft. |

## In dieser Erweiterung behobene Review-Befunde

- Mailantworten waren ein Modal. Sie liegen jetzt unter einer eigenen Route mit Empfänger, Cc/Bcc, Betreff, großem Editor, Originalzitat und gemeinsamen Anhängen.
- Dateimetadaten allein reichen für wieder aufnehmbare Entwürfe nicht aus. Mail speichert File-Blobs in IndexedDB, lädt sie beim Öffnen wieder und erzeugt neue Objekt-URLs. Speicherfehler lassen den Editor offen; entfernte, nicht mehr referenzierte Anhänge werden beim Speichern bereinigt.
- Der mobile Speichern-Button verlor beim Ausblenden seines sichtbaren Textes seinen zugänglichen Namen. Ein explizites ARIA-Label erhält ihn in jeder Darstellung.
- Die Radio-Karten übernahmen in Ink einen ungeeigneten alten Auswahlfarbtoken. Auswahlpunkt und Rand verwenden jetzt semantische GoodUI-Tokens. Dekorative Kartenicons verschwinden auf schmalen Screens.
- Das Konfigurationsformular öffnet einen zugeklappten optionalen Bereich wieder, wenn darin ein Feldfehler liegt; die Feldfokussierung erreicht ihn danach.
- Cc/Bcc-Fehler werden am betroffenen Feld angezeigt; der Fokus geht zum ersten ungültigen Kopienfeld.
- Ein sofort gestoppter Chat konnte eine leere Assistentennachricht hinterlassen. Die Demo zeigt in diesem Fall einen verständlichen Stop-Text.
- Neue Guides und Beispiele sind automatisch Teil der strukturellen Prüfungen. Beispiel-Quellcode wird aus den tatsächlichen Dateien erzeugt.

## Verbleibende Arbeiten vor einer breiten Framework-Veröffentlichung

| Priorität | Konkreter Punkt | Nächster Schritt |
| --- | --- | --- |
| Mittel | Öffentliche Veröffentlichung und breitere Consumer-Kompatibilität | Das lokal installierbare Angular-Paket ist vorhanden. Vor einer öffentlichen Veröffentlichung Versions-/Releasepolitik festlegen und weitere reale Consumer sowie unterstützte Angular-Versionen prüfen. |
| Mittel | Themen- und Layoutdarstellung verteilt sich noch auf Basis-CSS sowie historische Studio-Overrides | Schrittweise konsolidieren; neue Fähigkeiten bereits in den Framework-Dateien halten. Bestehende Referenzansichten dabei als Kompatibilitätsfälle mitprüfen. Kein Komplettumbau erforderlich. |
| Mittel | Langzeit- und Großdatenverhalten des Chats nicht abgesichert | Große Historien mit Pagination/Fensterung und realistischem Streaming testen. Objekt-URL- und Datei-Lebenszyklen mit dem späteren Backend abstimmen. Der Demo-Verlauf ist absichtlich nur speicherintern. |
| Mittel | Bedienbarkeit geprüft, vollständiger Accessibility-Audit fehlt | Echte Screenreader, erzwungene Systemfarben, 200/400-%-Zoom, Touch/Tastaturkombinationen und alle Komponentenvarianten systematisch auditieren. Kontrastprüfungen allein bescheinigen keine WCAG-Konformität. |
| Mittel | SSR/Hydration und weitere Browser nicht geprüft | Browserabhängige Komponenten in einem separaten SSR-/Hydration-Consumer sowie Firefox/Safari testen. Die aktuelle Anwendung ist eine browserseitige SPA. |
| Mittel | Demos ersetzen keine Dienstintegration | Mail-/Chat-Transportadapter mit Authentifizierung, Berechtigungen, Uploadprüfung, Quoten, Fehler-/Retry-Verhalten, Abbruch und Aufbewahrungsregeln implementieren, wenn die jeweiligen Produktfunktionen angefragt sind. Keine API-Schlüssel in die Browser-App legen. |
| Niedrig | Ursprüngliche Referenztexte und Demoinhalte bleiben teilweise in der Quellsprache | UI-Schlüssel sind katalogisiert; redaktionelle Referenztexte und Beispieldaten bei Bedarf separat lokalisieren. Nutzerinhalte nicht automatisch übersetzen. |

Diese Punkte verhindern die Nutzung der vorhandenen Komponenten innerhalb dieser SPA nicht. Sie begrenzen Aussagen über eine öffentlich verteilte, vollständig auditierte Produktionsbibliothek.

## Verifikation dieser Änderung

Automatisiert erfolgreich: Selektorkatalog einschließlich öffentlicher Exporte, Komponenten-only-Templates, Locales, Themes/Kontraste, Accessibility-Helfer, Layout-Komposition, Passwortrichtlinien, Akten-/Tabellenlogik, Navigation/Marker und Kommunikation. Der Angular-Produktionsbuild kompiliert alle Lazy-Routen. Die einzige verbleibende Buildwarnung betrifft einen schon zuvor unbenutzten `GoodLinkComponent`-Import auf der ursprünglichen Lizenzseite.

Die neuen Kommunikationstests prüfen unter anderem unsichere URL-Protokolle, HTML als Text, unvollständige Streaming-Codeblöcke, Markdown-Blockarten, Dateityp-/Anzahl-/Einzel-/Gesamtgrenzen, Empfängerlisten und die eigenständige Mailroute.

Im Browser geprüft:

- Desktop-Chat, Assistent/Messenger-Wechsel, neuer Chat, Navigationsdialog auf Mobilgeräten, Zitieren, Bearbeiten und Stoppen einer laufenden Ausgabe.
- Nachrichten mit Code, Link und tatsächlichem Bild; mitgesendete Datei-Anhänge; HTML-/JavaScript-Testtext erzeugt weder ein injiziertes Bild noch einen ausführbaren Link.
- Mailantwort als eigene Route; Entwurf speichern und aus dem Entwurfsordner wieder öffnen; vollständiges Browser-Neuladen; gespeicherte Dateien wieder herunterladen und entfernen.
- Vergleichsformular auf Desktop und bei 390 px, Mail bei 320 px und Chat bei 390 px. Feldvalidierung einschließlich Fokus und erfolgreicher Demo-Zusammenfassung.
- Dunkles High Contrast und arabische RTL-Oberfläche. Desktop-Composer bleibt auch bei leerem Chat am unteren Rand des Arbeitsbereichs; mobil bleibt er über der GoodUI-Navigation.

Es wurden keine echten Mails versendet, keine Cloud-Ressourcen angelegt und keine KI-API aufgerufen. Die Prüfungen sind gezielte Funktions- und Architekturprüfungen, kein vollständiger Sicherheits- oder Barrierefreiheitsnachweis.

## Verifikation der Library-/Homepage-Trennung

Die bisherige Komponentenimplementierung wurde beibehalten; alle 184 Selektoren und 75 Familien sind weiter registriert. Die Homepage baut gegen `file:../angular/dist/goodui` und verwendet keinen Quellalias. Die gemeinsamen generischen Darstellungsregeln liegen jetzt in der Library. Fachliche Demodaten, Studio-Shell und Referenzseiten sind ausschließlich unter `homepage/`.

Geprüft wurden `npm run setup` mit beiden Lockfiles, Library-Build, Homepage-Produktionsbuild, alle oben genannten Regressionstests und die neue Paketgrenzenprüfung. `check:package` installiert ein tatsächlich gepacktes Archiv in einem temporären, getrennten Angular-Projekt ohne Tailwind und baut es mit strikten Templates. Im Browser dieses Consumers funktionieren Button-Zustandswechsel, Passwort-Aufdecken, das Blockieren ausführbarer Linkprotokolle und ein echter PDF-Render mit dem im Paket enthaltenen Worker. Auch bei 320 px entsteht dort kein horizontaler Seitenüberlauf.

Die Homepage wurde nach der Trennung mit allen acht Beispielen und Compose bei 1440, 390 und 320 px geprüft: keine JavaScript-Fehler, kein horizontaler Seitenüberlauf; Carbon hell sowie Ink dunkel mit arabischem RTL. Mail, Patientenformular und Chat wurden visuell kontrolliert. Dies ist eine Prüfung der Paket- und Darstellungsgrenzen, kein erneuter vollständiger Funktionstest aller Komponentenvarianten.

Die ursprünglich verbliebenen Drone-/Deployment-Verweise auf die alte Struktur wurden anschließend korrigiert: Root-Toolchain und Lockfile, explizite lokale Paketinstallation der Homepage, Ausgabeordner `homepage/dist/`, wiederhergestellte Deployment-Skripte und aktuelle Paketprüfungen. Auch GitHub Actions verwendet diesen Buildpfad. Die Release-Sicherungen verlangen einen stabilen Tag, übereinstimmende Paketversionen und eine veröffentlichte GitHub-Release.

Die CI-Korrektur wurde mit dem vollständigen Docker-Build auf den gepinnten Node-22-/nginx-Images geprüft. Alle `check:all`-Prüfungen liefen im Buildcontainer durch. Das gestartete Produktionsimage lieferte `/healthz`, Homepage und PDF-Worker erfolgreich aus; Mail/Compose, echter PDF-Render und mobiler Chat bei 320 px liefen unter den vorhandenen nginx-Sicherheitsheadern ohne JavaScript-Fehler. Die npm-Veröffentlichungssicherung verweigert Preview-Versionen bereits vor einem Netzwerkzugriff.

## QReport designer (0.0.104)

The library now has 185 registered selectors in 76 families, and the homepage has nine main examples. `good-qreport` adds a reusable millimetre-based report designer with rulers, linked bands, text/image/shape/Code 39/QR/SVG objects, drag/drop, resizing, responsive properties and atomic command history. The fictional project-journal adapter stays in the homepage; source contracts and layout have a separate, versioned JSON Schema. Sample records are never serialized into report exports. See `QREPORT.md` for the interchange contract and supported data-schema vocabulary.

Verified: the full regression suite, library and homepage production builds, and installation/build of the packed archive in an independent Angular consumer without Tailwind. Actual browser checks cover pointer movement/resizing with undo/redo, palette and field drag/drop, inline text editing, valid/invalid report import, JSON/schema downloads, grouped multipage sample preview, and mobile property editing. The independent consumer verifies explicit schema precedence over sample-only fields and normalized model export. Targeted rendering checks cover desktop, 390/320 px, Fruit Pop, Ink dark, High Contrast and Arabic RTL, with no body overflow or JavaScript errors.

QReport is included in version 0.0.104. Preview uses fixed-height bands and bounded local data; production PDF generation, printer/font compatibility and full accessibility conformance are not claimed. An external executor must validate layout semantics and apply its own asset/network policy. The existing unused-import warning on the license page remains.

QReport page setup was extended with optional, backward-compatible `page.dpi`, `page.colorSpace` and `page.unit` fields, a shared standard-format registry, unit-aware inputs/rulers and the existing regional flag selector. Pure tests cover conversion, unchanged physical geometry, history, schema rejection and JSON roundtrip. Browser checks cover exact inch edits, output settings, envelope/US formats, report-only locale changes and the page-settings modal at 320 px. Screen preview stays RGB; DPI/color intent is interpreted by the external renderer.

QReport canvas navigation now handles non-passive wheel zoom, middle-button panning, touch pan/pinch and Safari-shaped gesture events. Real browser wheel/middle-button input and trusted touchscreen events verified zoom anchoring/limits, two-finger pan, mobile object-draft cancellation, unchanged report/history, property scrolling and no browser page zoom. Existing move/resize, drag/drop, import/export, preview and mobile-property regression checks still pass. Safari event handling was exercised with dispatched gesture events, not a physical Safari/trackpad session. View panning follows the native scroll bounds.
