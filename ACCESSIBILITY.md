# Tastatur und zugängliche Eingaben

Diese Erweiterungen ergänzen die vorhandenen GoodUI-Komponenten. Selektoren, ControlValueAccessor-Verträge und vorhandene Validatoren bleiben erhalten. Die Anwendung wird dadurch besser bedienbar; eine vollständige WCAG-Konformität ist damit nicht nachgewiesen.

## Gemeinsame Feld-API

`good-input` und `good-textarea` erben eine gemeinsame optionale API:

| Input | Verhalten |
| --- | --- |
| `helpText` | Sichtbarer Hilfetext mit automatisch verknüpfter ID |
| `errorText` | Sichtbarer Fehler; setzt den ungültigen Zustand und verbindet Fehler-ID mit dem nativen Feld |
| `ariaDescription` | Zusätzliche Beschreibung nur für assistive Technik; über `aria-describedby` verknüpft |
| `labelledBy` | ID/IDs externer Beschriftungen über `aria-labelledby` |
| `describedBy` | Bestehende externe Beschreibungs-IDs; werden mit internen IDs zusammengeführt und dedupliziert |
| `controlTabIndex` | `0` oder `-1` am echten Eingabefeld; andere Werte werden auf `0` normalisiert |
| `shortcut` | Fokus-Kürzel, z. B. `Alt+Shift+E`; zusätzlich `aria-keyshortcuts` am nativen Feld |
| `shortcutEnabled` | Fokus-Kürzel ausschalten, ohne normale Bedienung zu ändern |

Ohne `inputId` wird eine eindeutige ID erzeugt; explizite IDs bleiben erhalten. Ein sichtbares Label sollte möglichst verwendet werden (`showLabel`). Platzhalter ersetzen keine Beschriftung. Die bisherige `error`-Eingabe bleibt gültig. `errorText` ergänzt die Darstellung, verändert selbst keine fachlichen Angular-Validierungsregeln. Fehlerankündigungen sind zurückhaltend `aria-live="polite"`.

```html
<good-form [focusInvalidOnSubmit]="true" [formGroup]="form" (ngSubmit)="save()">
  <good-input label="E-Mail" [showLabel]="true" inputId="email"
    type="email" autocomplete="email" [required]="true"
    helpText="Geschäftliche Adresse"
    [errorText]="emailError"
    shortcut="Alt+Shift+E" [shortcutEnabled]="shortcutsEnabled"
    describedBy="privacy-note" formControlName="email" />
  <good-button type="submit">Speichern</good-button>
</good-form>
<good-hint id="privacy-note">Verwendung der Kontaktdaten …</good-hint>
```

`focusInvalidOnSubmit` ist bei `good-form` und dem bestehenden `form[goodForm]` **optional und standardmäßig aus**. Aktiviert fokussiert es nach dem Rendern der Validierung das erste sichtbare, aktivierte native Feld mit `aria-invalid=true`. Die DOM-Reihenfolge bestimmt die Tab-Reihenfolge. Positive tabindex-Werte werden nicht zur künstlichen Sortierung verwendet. `-1` ist für bewusst programmgesteuerten Fokus gedacht und sollte wesentliche bearbeitbare Felder nicht aus der Tastaturbedienung entfernen.

Die neue Basis wird zunächst von `good-input` und `good-textarea` verwendet. Zusammengesetzte Spezialfelder behalten ihre vorhandenen APIs; sie werden nicht durch generische DOM-Manipulation umgebaut. `good-field-messages` ist auch separat für eigene zusammengesetzte Controls nutzbar.

Fokus-Kürzel ignorieren Wiederholungen, laufende Texteingabekomposition und AltGr. Globale Zeichen-Kürzel ohne Alt/Control/Meta werden nicht ausgeführt. Versteckte, inerte und deaktivierte Felder werden nicht fokussiert; ein geöffnetes modales Dialogfenster begrenzt das Ziel. Anwendungen sollten eindeutige, konfliktarme Kürzel wählen und eine Abschaltmöglichkeit anbieten. Betriebssystem- und Screenreader-Kombinationen können eigene Kürzel belegen.

Interaktive Dokumentation: `/components/accessibility`.

## Mailclient und Splitter

Der Mailclient komponiert weiterhin `good-workspace`, `good-workspace-pane`, `good-message-list`, `good-message-reader` und das bestehende `good-resizable`.

- Ab **1280 CSS-Pixeln Viewportbreite**: Nachrichtenliste und Vorschau nebeneinander.
- Darunter: Liste über der Vorschau, auch mobil. Ordner und optionale Details bleiben über die kompakte Bereichsauswahl erreichbar.
- Jede Pane scrollt innerhalb ihres Bereichs; Werkzeugleisten verbrauchen keine zusätzliche feste Kopfsektion.
- Größen werden für beide Ausrichtungen unabhängig im Browser gespeichert. Unter „Bereiche anpassen“ sind dieselben Änderungen per Prozent-Eingabe und Plus/Minus möglich, vollständig ohne Ziehen. „Vorschau maximieren“ blendet die Liste durch einen Anteil von 0 % aus; „Ausgewogen“ stellt sie wieder her.

Die generische Resizable-API behält ihre bisherigen Defaults (Karte, containerbezogener 680-px-Umschaltpunkt, 20–80 %, ursprüngliche Höhenangabe). Neu und optional: `fillHeight`, `appearance="workspace"`, `stackBelow`, `breakpointSource="viewport"` und `[(stackedSplit)]`. Bei separatem stackedSplit erhalten beide Ausrichtungen ihre eigene Größe; bestehendes `[(split)]` funktioniert unverändert.

Der Separator ist fokussierbar, hat Name, gesteuerten Bereich, Orientierung, Grenzen, aktuellen Prozentwert und Bedienhinweise. Links/Rechts bzw. Oben/Unten verändern die Größe; Shift beschleunigt, Home/End wählen Grenzen. Bei horizontalem RTL folgen Pfeile und Pointer der tatsächlichen räumlichen Richtung. Vollständig kollabierte Inhalte werden inert und für assistive Technik ausgeblendet. Doppelklick stellt 50 % wieder her. Enter-Collapse gehört nicht zum aktuellen generischen Vertrag; die Mailansicht bietet explizite Bedienelemente zum Maximieren und Wiederherstellen.

## Mail-Tastatur

| Taste | Wirkung |
| --- | --- |
| `F6` / `Shift+F6` | Sichtbare Workspace-Bereiche vorwärts/rückwärts fokussieren |
| `↑` / `↓`, `Home` / `End` | Fokus in der Nachrichtenliste bewegen |
| `Enter` / `Space` | Fokussierte Nachricht öffnen |
| `Tab` | Aktuelle Nachricht → deren Stern → Splitter → Vorschau; natürliche DOM-Reihenfolge |
| `Alt+Shift+N` | Neue Nachricht verfassen, sofern Fokus im Mailbereich und nicht in einem Eingabefeld/Dialog |
| `Alt+Shift+R` | Ausgewählte Nachricht beantworten, mit derselben Kontextbegrenzung |

Die Liste hat einen einzigen Tab-Einstieg statt zwei Stopps pro Nachricht. Pfeiltasten allein verändern weder Lesestatus noch Auswahl; erst die native Button-Aktivierung öffnet die Nachricht. Der Workspace-Bereichswechsel greift nicht in modale Dialoge ein. Normale Tab- und Escape-Bedienung sowie sichtbare Aktionen bleiben verfügbar. GoodModal erhält optional `restoreFocusTo` für einen stabilen Rückkehrpunkt nach dem Öffnen aus einem kurzlebigen Menü. „Tastaturhilfe“ steht im Überlaufmenü. Die Verfassen-Eingaben zeigen verknüpfte Fehler und fokussieren den ersten fehlerhaften Empfänger/Betreff.

## Bezug zur WCAG und Grenzen

Die Maßnahmen unterstützen insbesondere Struktur/Beschriftung (1.3.1, 3.3.2), Tastaturbedienung (2.1.1), sichere Zeichen-Kürzel (2.1.4), sinnvolle Fokusfolge (2.4.3), sichtbaren Fokus (2.4.7), Alternativen zum Ziehen (2.5.7), Fehleridentifikation (3.3.1) und Name/Rolle/Wert (4.1.2). Entscheidend ist die korrekt zusammengesetzte Anwendung einschließlich Texte, Kontraste, Zoom, Fokusführung und Fehlerverhalten.

Quellen: [W3C Fokusreihenfolge](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [Zeichen-Kürzel](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts), [Formular-Rückmeldungen](https://www.w3.org/WAI/tutorials/forms/notifications/), [Window Splitter Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/), [Alternativen zum Ziehen](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).

Prüfungen: Angular-Produktionsbuild, bestehende Katalog-/Beispiel-/Theme-/Locale-Prüfungen und `npm run check:accessibility` für Kürzel-Schutzregeln, Fokuswerte, Beschreibungs-IDs, Grenzen, Tastaturgrößenänderung und RTL. Browserprüfungen decken den Umschaltpunkt, schmale Ansichten, tatsächliche Trennlinienbedienung, Fokusnavigation und native ARIA-Verknüpfungen ab. Eine Prüfung mit realem NVDA/JAWS/VoiceOver sowie eine vollständige WCAG-Bewertung bleiben erforderlich.
