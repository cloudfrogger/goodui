import {Component,computed,inject,signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {GoodMainViewComponent,GoodHeading1Component,GoodParagraphComponent,GoodGroupComponent,GoodStackComponent,GoodInputComponent,GoodTextareaComponent,GoodFormComponent,GoodButtonComponent,GoodSwitchComponent,GoodHintComponent,GoodCodeBlockComponent,GoodTranslatePipe,GoodLocaleService} from '@cloudfrogger/goodui';
@Component({selector:'studio-accessibility-guide',standalone:true,
 imports:[FormsModule,GoodMainViewComponent,GoodHeading1Component,GoodParagraphComponent,GoodGroupComponent,GoodStackComponent,GoodInputComponent,GoodTextareaComponent,GoodFormComponent,GoodButtonComponent,GoodSwitchComponent,GoodHintComponent,GoodCodeBlockComponent,GoodTranslatePipe],
 template:`<good-main-view layout="page"><good-heading-1>{{'Barrierefreie Eingaben' | goodT}}</good-heading-1>
 <good-paragraph>{{'Klare Beschriftungen, verknüpfte Hilfe und verständliche Fehler. Die Tab-Reihenfolge folgt der sichtbaren Formularstruktur.' | goodT}}</good-paragraph>
 <good-stack gap="large"><good-group [title]="'Mit der Tastatur ausprobieren' | goodT" appearance="plain">
 <good-stack gap="default"><good-switch [label]="'Tastenkürzel aktiv' | goodT" [showLabel]="true" [(checked)]="shortcuts" />
 <good-form [focusInvalidOnSubmit]="true" (submitted)="submitted.set(true)">
  <good-input inputId="a11y-demo-email" [label]="'E-Mail' | goodT" type="email" [showLabel]="true" autocomplete="email" [required]="true" [(value)]="email"
   shortcut="Alt+Shift+E" [shortcutEnabled]="shortcuts()" describedBy="a11y-demo-note" [helpText]="'Alt + Umschalt + E fokussiert dieses Feld.' | goodT" [errorText]="emailError()" />
  <good-textarea [label]="'Notiz' | goodT" [showLabel]="true" [(value)]="note" shortcut="Alt+Shift+T" [shortcutEnabled]="shortcuts()"
   [helpText]="'Alt + Umschalt + T fokussiert dieses Feld.' | goodT" [ariaDescription]="'Die Notiz ist optional.' | goodT" />
  <good-button type="submit">{{'Eingaben prüfen' | goodT}}</good-button>
 </good-form><good-hint id="a11y-demo-note">{{'Lokale Demo. Es werden keine Daten übertragen.' | goodT}}</good-hint>
 @if(submitted()&&!emailError()){<good-paragraph role="status">{{'Die Eingaben sind gültig.' | goodT}}</good-paragraph>}
 </good-stack></good-group>
 <good-group [title]="'Bestehende Komponenten erweitern' | goodT" appearance="plain"><good-code-block [code]="example" language="html" title="Angular" />
 <good-paragraph>{{'helpText, errorText und ariaDescription werden über eindeutige IDs mit dem echten Eingabefeld verbunden. describedBy bleibt erweiterbar; labelledBy unterstützt externe Beschriftungen.' | goodT}}</good-paragraph>
 <good-paragraph>{{'controlTabIndex erlaubt 0 oder −1. Positive Werte werden vermieden. shortcutEnabled schaltet Fokus-Kürzel aus. Ein Kürzel ersetzt nie die normale Bedienung.' | goodT}}</good-paragraph>
 <good-hint>{{'Diese Bausteine unterstützen Barrierefreiheit. Eine vollständige WCAG-Konformität muss für die gesamte Anwendung geprüft werden.' | goodT}}</good-hint></good-group></good-stack></good-main-view>`})
export class AccessibilityGuideComponent {
 readonly locale=inject(GoodLocaleService);readonly shortcuts=signal(true);readonly submitted=signal(false);readonly email=signal('');readonly note=signal('');
 readonly emailError=computed(()=>this.submitted()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email().trim())?this.locale.t('Bitte eine gültige E-Mail-Adresse eingeben.'):'');
 readonly example=`<good-form [focusInvalidOnSubmit]="true">
  <good-input label="E-Mail" [showLabel]="true"
    helpText="Geschäftliche Adresse"
    [errorText]="emailError"
    shortcut="Alt+Shift+E"
    [shortcutEnabled]="shortcutsEnabled"
    describedBy="privacy-note"
    formControlName="email" />
</good-form>
<!-- Standard: natürliche Tab-Reihenfolge; controlTabIndex ist 0 oder -1. -->`;
}
