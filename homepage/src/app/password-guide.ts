import {Component,computed,signal} from '@angular/core';
import {FormControl,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import {GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodInputPasswordComponent,GoodSelectComponent,GoodSwitchComponent,GoodFormComponent,GoodButtonComponent,GoodParagraphComponent,GoodHintComponent,GoodCodeBlockComponent,GoodTranslatePipe,GoodPasswordRules} from '@cloudfrogger/goodui';
@Component({selector:'studio-password-guide',standalone:true,
 imports:[ReactiveFormsModule,GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodInputPasswordComponent,GoodSelectComponent,GoodSwitchComponent,GoodFormComponent,GoodButtonComponent,GoodParagraphComponent,GoodHintComponent,GoodCodeBlockComponent,GoodTranslatePipe],
 template:`<good-main-view layout="page"><good-heading-1>{{'Passworteingabe' | goodT}}</good-heading-1><good-summary>{{'Ein Passwortfeld. Konfigurierbare Regeln, lokale Bewertung und ein optionales Auge.' | goodT}}</good-summary>
 <good-stack gap="large"><good-group [title]="'Ausprobieren' | goodT" appearance="plain"><good-stack gap="default">
  <good-select [label]="'Prüfmethode' | goodT" [showLabel]="true" [options]="methods" [value]="method()" (valueChange)="method.set($any($event));submitted.set(false)" />
  <good-switch [label]="'Aufdecken erlauben' | goodT" [showLabel]="true" [(checked)]="reveal" />
  <good-form [formGroup]="form" [focusInvalidOnSubmit]="true" (ngSubmit)="submitted.set(true)">
   <good-input-password [label]="'Passwort' | goodT" [showLabel]="true" [required]="true" [rules]="rules()" [revealAllowed]="reveal()" [showEntropy]="true" formControlName="password" [error]="submitted() && form.invalid" [helpText]="'Nur lokal prüfen. Bitte ein fiktives Passwort verwenden.' | goodT" />
   <good-button type="submit">{{'Eingaben prüfen' | goodT}}</good-button>
  </good-form>
  @if(submitted() && form.valid){<good-paragraph role="status">{{'Die konfigurierten Passwortregeln sind erfüllt.' | goodT}}</good-paragraph>}
  <good-hint>{{'Die Stärke ist eine Schätzung, keine Sicherheitsgarantie. Passwortregeln müssen auch serverseitig geprüft werden.' | goodT}}</good-hint>
 </good-stack></good-group><good-group [title]="'Konfiguration' | goodT" appearance="plain"><good-code-block [code]="example" language="html" title="Angular" /></good-group></good-stack></good-main-view>`})
export class PasswordGuideComponent {
 readonly method=signal<'length'|'entropy'|'rules'>('length');readonly reveal=signal(false);readonly submitted=signal(false);
 readonly form=new FormGroup({password:new FormControl('',{nonNullable:true,validators:[Validators.required]})});
 readonly methods=[{value:'length',label:'Mindestlänge · 15 Zeichen'},{value:'entropy',label:'Geschätzte Entropie · 60 Bit'},{value:'rules',label:'Kombinierte Regeln'}];
 readonly rules=computed<GoodPasswordRules>(()=>this.method()==='entropy'?{minEntropy:60}:this.method()==='rules'?{minLength:12,minDigits:2,minUppercase:1,minSpecial:1,requiredCharacters:['!']}:{minLength:15});
 readonly example=`<good-input-password
 label="Passwort" [showLabel]="true"
 [rules]="{minLength:12, minEntropy:60, minDigits:2, minSpecial:1}"
 [revealAllowed]="true"
 formControlName="password"
 autocomplete="new-password" />

<!-- Alternativ einzeln: {minLength:15} oder {minEntropy:60}.
 requiredCharacters:['!'] verlangt genau dieses Zeichen.
 Ohne revealAllowed gibt es kein Auge. -->`;
}
