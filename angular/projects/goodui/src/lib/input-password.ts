import {ChangeDetectionStrategy,Component,computed,effect,forwardRef,inject,input,model,output,signal} from '@angular/core';
import {AbstractControl,ControlValueAccessor,NG_VALIDATORS,NG_VALUE_ACCESSOR,ValidationErrors,Validator,Validators} from '@angular/forms';
import {LucideDynamicIcon,LucideEye,LucideEyeOff,LucideCheck,LucideMinus} from '@lucide/angular';
import {GoodFieldAccessibility,GoodFieldMessagesComponent} from './field-accessibility';
import {GoodTranslatePipe,GoodLocaleService} from './locale';
import {GOOD_COMPOSITE_REQUIRED_CONTROL} from './required-control';
import {GoodInputSize} from './input';
import {goodDescriptionIds} from './accessibility-utils';
import {GoodPasswordRules,GoodPasswordEstimator,GoodPasswordAssessment,GoodPasswordRequirement,evaluateGoodPassword} from './password-strength';

/** Password control with opt-in composition rules and an explicitly estimated strength meter. */
@Component({selector:'good-input-password',standalone:true,imports:[GoodTranslatePipe,GoodFieldMessagesComponent,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,
 providers:[{provide:GOOD_COMPOSITE_REQUIRED_CONTROL,useExisting:forwardRef(()=>GoodInputPasswordComponent)},{provide:NG_VALUE_ACCESSOR,useExisting:forwardRef(()=>GoodInputPasswordComponent),multi:true},{provide:NG_VALIDATORS,useExisting:forwardRef(()=>GoodInputPasswordComponent),multi:true}],
 host:{class:'good-input good-password-input'},template:`
 <div class="good-input-field" [attr.data-size]="size()" [attr.data-status]="status()">
  @if(showLabel()){<label class="good-input-label" [for]="effectiveInputId()">{{label() | goodT}}@if(effectiveRequired()){<span class="good-required-mark" aria-hidden="true">*</span><span class="good-sr-only"> {{'required' | goodT}}</span>}</label>}
  <div class="good-input-shell">
   <input class="good-input-native" [type]="revealed() && revealAllowed() ? 'text' : 'password'" [id]="effectiveInputId()" [value]="value()"
    [name]="name()" [placeholder]="placeholder() | goodT" [disabled]="isDisabled()" [readOnly]="readonly()" [required]="effectiveRequired()"
    [attr.autocomplete]="autocomplete()" autocapitalize="off" [spellcheck]="false"
    [attr.aria-label]="labelledBy() ? null : (label() | goodT)" [attr.aria-labelledby]="labelledBy() || null" [attr.aria-invalid]="effectiveInvalid() ? 'true' : null"
    [attr.aria-describedby]="effectiveDescribedBy()" [attr.aria-errormessage]="effectiveInvalid() && displayedError() ? effectiveInputId()+'-error' : null"
    [attr.tabindex]="controlTabIndex()" [attr.aria-keyshortcuts]="shortcutEnabled() ? shortcut() || null : null"
    (input)="onInput($event)" (blur)="onBlur()" />
   @if(revealAllowed()){<button class="good-password-reveal" type="button" [disabled]="isDisabled()" [attr.tabindex]="controlTabIndex()"
    [attr.aria-label]="(revealed() ? 'Passwort verbergen' : 'Passwort anzeigen') | goodT" [attr.aria-pressed]="revealed()" [attr.aria-controls]="effectiveInputId()"
    (pointerdown)="$event.preventDefault()" (click)="toggleReveal()"><svg [lucideIcon]="revealed() ? icons.hide : icons.show" [size]="16" aria-hidden="true" /></button>}
  </div>
 </div>
 @if(showStrength()){
  <div class="good-password-strength" [attr.data-score]="value() ? assessment().score : 'empty'">
   <div class="good-password-meter" role="meter" [attr.aria-label]="'Geschätzte Passwortstärke' | goodT" aria-valuemin="0" aria-valuemax="4" [attr.aria-valuenow]="value() ? assessment().score : 0" [attr.aria-valuetext]="strengthLabel()">
    @for(segment of [0,1,2,3];track segment){<span [attr.data-filled]="!!value() && segment < assessment().score" aria-hidden="true"></span>}
   </div>
   <span class="good-password-strength-label" [id]="effectiveInputId()+'-strength'" aria-live="polite" aria-atomic="true">{{strengthLabel()}}@if(showEntropy() && value()){ · {{locale.number(assessment().entropyBits,{maximumFractionDigits:1})}} {{'Bit (geschätzt)' | goodT}}}</span>
  </div>
 }
 @if(showRequirements() && assessment().requirements.length){<ul class="good-password-requirements" [id]="effectiveInputId()+'-requirements'" [attr.aria-label]="'Passwortanforderungen' | goodT">
  @for(rule of assessment().requirements;track rule.id){<li [attr.data-met]="!!value() && rule.met"><svg [lucideIcon]="value() && rule.met ? icons.check : icons.pending" [size]="14" aria-hidden="true" /><span>{{requirementLabel(rule)}}<span class="good-sr-only"> · {{(value() && rule.met ? 'Erfüllt' : 'Noch offen') | goodT}}</span></span></li>}
 </ul>}
 <good-field-messages [baseId]="effectiveInputId()" [helpText]="helpText()" [ariaDescription]="ariaDescription()" [errorText]="displayedError()" [invalid]="effectiveInvalid()" />`})
export class GoodInputPasswordComponent extends GoodFieldAccessibility implements ControlValueAccessor,Validator {
 readonly locale=inject(GoodLocaleService);readonly icons={show:LucideEye,hide:LucideEyeOff,check:LucideCheck,pending:LucideMinus};
 readonly label=input.required<string>();readonly showLabel=input(false);readonly inputId=input('');readonly name=input('');readonly placeholder=input('');readonly size=input<GoodInputSize>('default');
 readonly autocomplete=input<'new-password'|'current-password'|'off'>('new-password');readonly disabled=input(false);readonly readonly=input(false);readonly required=input(false);readonly fieldRequired=signal(false);readonly error=input(false);readonly describedBy=input('');
 readonly value=model('');readonly rules=input<GoodPasswordRules>({});readonly estimator=input<GoodPasswordEstimator|undefined>();readonly revealAllowed=input(false);readonly showStrength=input(true);readonly showRequirements=input(true);readonly showEntropy=input(false);
 readonly assessmentChange=output<GoodPasswordAssessment>();readonly assessment=computed(()=>evaluateGoodPassword(this.value(),this.rules(),this.estimator()));
 readonly revealed=signal(false);private readonly touched=signal(false);private readonly formDisabled=signal(false);
 readonly isDisabled=computed(()=>this.disabled()||this.formDisabled());readonly effectiveRequired=computed(()=>this.required()||this.fieldRequired());
 readonly effectiveInputId=computed(()=>this.inputId()||this.generatedFieldId);
 readonly displayedError=computed(()=>{if(this.errorText())return this.errorText();if(this.isDisabled()||this.readonly()||(!this.touched()&&!this.error()))return '';if(!this.value())return this.effectiveRequired()?this.locale.t('Bitte ein Passwort eingeben.'):'';const failed=this.assessment().requirements.find(r=>!r.met);return failed?failed.id==='minEntropy'?this.locale.t('Das Passwort ist nicht ausreichend komplex.'):this.requirementLabel(failed):'';});
 readonly effectiveInvalid=computed(()=>this.error()||!!this.displayedError());
 readonly effectiveDescribedBy=computed(()=>goodDescriptionIds(this.descriptionIds(this.describedBy(),this.effectiveInputId(),this.effectiveInvalid())||'',this.showStrength()&&this.effectiveInputId()+'-strength',this.showRequirements()&&this.assessment().requirements.length>0&&this.effectiveInputId()+'-requirements'));
 readonly status=computed(()=>this.isDisabled()?'disabled':this.effectiveInvalid()?'error':this.readonly()?'readonly':'default');
 readonly strengthLabel=computed(()=>this.locale.t(!this.value()?'Noch kein Passwort':['Sehr schwach','Schwach','Mittel','Stark','Sehr stark'][this.assessment().score]));
 private onChange:(value:string)=>void=()=>{};private onTouched:()=>void=()=>{};private onValidatorChange:()=>void=()=>{};
 constructor(){super();effect(()=>{this.rules();this.estimator();this.effectiveRequired();this.isDisabled();this.readonly();this.onValidatorChange();});effect(()=>{this.assessmentChange.emit(this.assessment());});effect(()=>{if(!this.revealAllowed()||this.isDisabled()||!this.value())this.revealed.set(false);});}
 setFieldRequired(required:boolean):void{this.fieldRequired.set(required);}
 onInput(event:Event):void{const value=(event.target as HTMLInputElement).value;this.value.set(value);this.onChange(value);}
 onBlur():void{this.touched.set(true);this.onTouched();}
 toggleReveal():void{if(this.revealAllowed()&&!this.isDisabled())this.revealed.update(v=>!v);}
 writeValue(value:unknown):void{this.value.set(value==null?'':String(value));this.revealed.set(false);if(!value)this.touched.set(false);}
 registerOnChange(fn:(value:string)=>void):void{this.onChange=fn;}registerOnTouched(fn:()=>void):void{this.onTouched=fn;}setDisabledState(disabled:boolean):void{this.formDisabled.set(disabled);}
 registerOnValidatorChange(fn:()=>void):void{this.onValidatorChange=fn;}
 validate(control:AbstractControl):ValidationErrors|null{if(this.isDisabled()||this.readonly())return null;const value=control.value==null?'':String(control.value);if(!value)return this.effectiveRequired()?Validators.required(control):null;const result=evaluateGoodPassword(value,this.rules(),this.estimator());return result.valid?null:{goodPassword:{failed:result.requirements.filter(r=>!r.met).map(r=>r.id)}};}
 requirementLabel(rule:GoodPasswordRequirement):string{const count=this.locale.number(rule.minimum);const keys:Record<string,string>={minLength:'Mindestens {count} Zeichen',minEntropy:'Mindestens {count} Bit geschätzte Entropie',minDigits:'Mindestens {count} Ziffern',minSpecial:'Mindestens {count} Sonderzeichen',minUppercase:'Mindestens {count} Großbuchstaben',minLowercase:'Mindestens {count} Kleinbuchstaben',requiredCharacters:'Erforderliche Zeichen: {characters}',configuration:'Passwortregeln konnten nicht geprüft werden.'};const key=rule.minimum===1?({minDigits:'Mindestens {count} Ziffer',minUppercase:'Mindestens {count} Großbuchstabe',minLowercase:'Mindestens {count} Kleinbuchstabe'} as Record<string,string>)[rule.id] || keys[rule.id]:keys[rule.id];return this.locale.t(key,{count,characters:rule.characters?.join(' ')||''});}
}
