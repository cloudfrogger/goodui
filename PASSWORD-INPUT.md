# GoodUI Passwortfeld

`good-input-password` ist eine eigenständige GoodUI-Komponente im bisherigen Input-Stil, mit Angular ControlValueAccessor und Validator. Keine neue npm-Abhängigkeit, keine Netzwerkabfragen und keine persistente Speicherung. Bestehende `good-input type="password"`-Konsumenten bleiben unverändert.

```html
<good-form [formGroup]="form" (ngSubmit)="save()" [focusInvalidOnSubmit]="true">
  <good-input-password label="Passwort" [showLabel]="true"
    formControlName="password" [required]="true"
    [rules]="{minLength:12, minEntropy:60, minDigits:2, minSpecial:1}"
    [revealAllowed]="true" autocomplete="new-password" />
  <good-button type="submit">Speichern</good-button>
</good-form>
```

| API | Bedeutung / Standard |
| --- | --- |
| `rules` | `GoodPasswordRules`, standardmäßig `{}`; alle konfigurierten Bedingungen müssen erfüllt sein |
| `rules.minLength` | Mindestzahl Unicode-Codepunkte; Leerzeichen bleiben erlaubt |
| `rules.minEntropy` | Mindestwert der **geschätzten** Entropie in Bit; allein oder kombiniert verwendbar |
| `rules.minDigits` | Mindestzahl Unicode-Dezimalziffern |
| `rules.minSpecial` | Mindestzahl Zeichen außerhalb von Buchstaben, Zahlen und Leerraum |
| `rules.minUppercase`, `minLowercase` | Mindestzahl Unicode-Groß-/Kleinbuchstaben |
| `rules.requiredCharacters` | Jedes aufgeführte Literal muss vorkommen, etwa `['!']` oder `['!', '@']` |
| `revealAllowed` | Standard `false`; nur bei `true` erscheint die Auge-Taste |
| `showStrength` | Standard `true`; kompakte Anzeige mit übersetzter Textbewertung |
| `showRequirements` | Standard `true`; konfigurierte Regeln mit erkennbarem Erfüllungszustand |
| `showEntropy` | Standard `false`; zeigt optional den geschätzten Bitwert |
| `estimator` | Optionaler synchroner `(password: string) => number`-Adapter für eine andere Bit-Schätzung |
| `assessmentChange` | Bewertung mit Bitwert, Stufe, Länge und Regelergebnissen; enthält kein Passwort |
| `[(value)]` | Direkte Bindung; alternativ `formControlName` oder `ngModel` |
| `required` | Standard `false`; ein optionales leeres Feld bleibt gültig |

`label`, `showLabel`, `inputId`, `name`, `placeholder`, `size`, `disabled`, `readonly`, `autocomplete`, `helpText`, `errorText`, `ariaDescription`, `describedBy`, `labelledBy`, `controlTabIndex`, `shortcut` und `shortcutEnabled` folgen dem bestehenden GoodUI-Feldvertrag. `GoodFormField` vererbt erforderliche Eingaben über den vorhandenen Composite-Control-Vertrag. `focus()` bleibt öffentlich verfügbar.

Mindestlänge und Zeichenklassen erwarten nichtnegative ganze Zahlen, die Entropieschwelle einen nichtnegativen endlichen Wert. Ungültige numerische Konfiguration oder ein fehlerhafter benutzerdefinierter Schätzer liefern einen Validierungsfehler. Bei Angular Forms lautet der Fehler `goodPassword: {failed: [...]}`; leere Pflichtfelder liefern `required`. Eine Änderung der Policy validiert den vorhandenen Wert erneut. Angular-Formulare müssen unveränderlich aktualisierte Regelobjekte erhalten.

Die Eingabe wird nicht getrimmt, normalisiert oder abgeschnitten. Passwortmanager, Autofill und Einfügen bleiben möglich. `autocomplete` unterstützt `new-password`, `current-password` und `off`. Die Aufdecken-Taste ist ein natives, beschriftetes Tastaturziel mit `aria-pressed` und `aria-controls`; sie ändert ausschließlich die Darstellung desselben Inputs. Ausschalten der Option, Leeren oder Deaktivieren verdeckt den Wert wieder. Hilfen, Fehler, Anforderungen und Stärke sind über IDs mit der Eingabe verbunden. Nur zusammengefasste Stärke und Fehler werden höflich angekündigt; die Bewertung verlässt den Browser nicht.

## Grenzen der Schätzung

Der eingebaute kleine Schätzer nutzt Zeichenraum und Länge, mit Abschlägen für wiederholte Muster, häufige triviale Wörter einschließlich einfacher Leetspeak-Varianten und auf-/absteigende Tastaturfolgen. Er untersucht höchstens die ersten 512 Codepunkte, während die Mindestlängen- und Zeichenprüfungen den vollständigen Wert prüfen. Der Bitwert ist **keine gemessene Entropie**, kein kalibriertes Angreifermodell und keine Zeitangabe zum Knacken. Es gibt keine umfangreiche Wörterbuch- oder Breach-Datenbank. Auch als stark bewertete Passwörter können vorhersehbar sein. Für ein anderes Modell kann der `estimator`-Adapter verwendet werden.

Die Registrierungsdemo fordert 15 Zeichen ohne zusätzliche Zeichenklassen. Entropie und Kompositionsregeln sind separat im Katalog demonstriert und explizit konfigurierbar; sie werden nicht allen Anwendungen aufgezwungen. NIST erläutert die Grenzen menschlich gewählter Passwortentropie und betont Länge und Blocklisten: [Strength of Passwords](https://pages.nist.gov/800-63-4/sp800-63b/passwords/). Diese UI beansprucht keine NIST- oder WCAG-Zertifizierung. Die Regeln ersetzen weder serverseitige Validierung noch sichere Authentifizierung und Passwortspeicherung.

Interaktives Beispiel: `/components/password`. Prüfung: `npm run check:password` sowie Produktionsbuild und Browser-Tests für Regelwechsel, native Enter-Übermittlung, Fehlerfokus, Pflichtzeichen und Aufdecken.
