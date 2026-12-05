import { GoodDatePipe, GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { Component, viewChild, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { GoodFillHostDirective, GoodWorkspaceComponent, GoodWorkspaceCommandbarComponent, GoodWorkspaceBodyComponent, GoodWorkspacePaneComponent, GoodScrollAreaComponent, GoodStackComponent, GoodGroupComponent, GoodFormRowComponent, GoodFormComponent, GoodFormFieldComponent, GoodInputComponent, GoodDateInputComponent, GoodSelectComponent, GoodSelectCountryComponent, GoodRadioGroupComponent, GoodCheckboxComponent, GoodTextareaComponent, GoodButtonComponent, GoodActionGroupComponent, GoodHintComponent, GoodErrorTextComponent, GoodAlertComponent, GoodModalComponent, GoodModalHeaderComponent, GoodModalFooterComponent, GoodDetailListComponent, GoodDetailItemComponent, GoodExampleSourceComponent, LucideStethoscope, LucideSave, LucideCode2, LucideCreditCard, LucideX, LucideSparkles, LucideUserRound, LucideLandmark, LucideHeartPulse, LucideRuler, LucideCircleHelp } from '@cloudfrogger/goodui';
import { exampleSources } from './source.generated';

const defaults={
 gender:'unknown',salutation:'none',title:'',nameSuffix:'',namePrefix:'',lastName:'',firstName:'',birthDate:'',
 street:'',houseNumber:'',addressExtra:'',country:'DE',postalCode:'',city:'',postbox:'',postboxCountry:'DE',postboxPostalCode:'',postboxCity:'',
 nationality:'deutsch',phone:'',secondPhone:'',fax:'',email:'',employer:'',patientSince:'2026-12-04',distance:'',familyDoctor:'',team:'team-a',occupationalProvider:'',
 insuranceType:'public',insurer:'',insuranceStatus:'member',kvNumber:'',institutionCode:'',insuranceNumber:'',validFrom:'',validUntil:'',captureDate:'',billingArea:'primary',personGroup:'none',specialPayer:'',exemptUntil:'',billingFlag:false,tariff:'normal',
 height:'',children:'unknown',births:'unknown',incapacityUntil:'',xrayNumber:'',deliveryDate:'',marked:false,chronic:false,bloodGroup:'unknown',
 primaryInsured:'self',insuredLastName:'',insuredFirstName:'',insuredBirthDate:'',bankHolder:'',iban:'',bic:'',allergies:'',riskFactors:'',medicalNotes:'',weight:'',biometricDate:'',additionalNotes:''
};
type PatientValues=typeof defaults;
type Field=keyof PatientValues;
const controls=(values:PatientValues)=>Object.fromEntries(Object.entries(values).map(([name,value])=>[name,new FormControl(value,{nonNullable:true})])) as {[K in Field]:FormControl<PatientValues[K]>};
const birthDateValidator=(control:AbstractControl)=>{
 if(!control.value)return null;
 const value=String(control.value),date=new Date(value+'T12:00:00');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(+date)||date.getFullYear()!==+value.slice(0,4)||date.getMonth()+1!==+value.slice(5,7)||date.getDate()!==+value.slice(8,10))return {date:true};
 const today=new Date();today.setHours(23,59,59,999);return date>today?{future:true}:null;
};

@Component({selector:'studio-patients-example',standalone:true,hostDirectives:[GoodFillHostDirective],
 imports:[GoodDatePipe,GoodTranslatePipe,ReactiveFormsModule,GoodWorkspaceComponent,GoodWorkspaceCommandbarComponent,GoodWorkspaceBodyComponent,GoodWorkspacePaneComponent,GoodScrollAreaComponent,GoodStackComponent,GoodGroupComponent,GoodFormRowComponent,GoodFormComponent,GoodFormFieldComponent,GoodInputComponent,GoodDateInputComponent,GoodSelectComponent,GoodSelectCountryComponent,GoodRadioGroupComponent,GoodCheckboxComponent,GoodTextareaComponent,GoodButtonComponent,GoodActionGroupComponent,GoodHintComponent,GoodErrorTextComponent,GoodAlertComponent,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent,GoodDetailListComponent,GoodDetailItemComponent,GoodExampleSourceComponent],templateUrl:'./patients.html'})
export class PatientsExampleComponent {
 readonly locale=inject(GoodLocaleService);

 readonly sources=exampleSources.patients;
 readonly icons={patient:LucideStethoscope,save:LucideSave,code:LucideCode2,card:LucideCreditCard,close:LucideX,demo:LucideSparkles,person:LucideUserRound,bank:LucideLandmark,risks:LucideHeartPulse,biometrics:LucideRuler,help:LucideCircleHelp};
 private readonly router=inject(Router);readonly patientForm=viewChild.required<GoodFormComponent>('patientForm');readonly detailForm=viewChild.required<GoodFormComponent>('detailForm');
 readonly form=new FormGroup(controls(defaults));
 private readonly changes=toSignal(this.form.valueChanges,{initialValue:this.form.value});
 readonly patient=computed(()=>{this.changes();return this.form.getRawValue();});
 readonly submitted=signal(false);readonly captureSource=signal('Manuelle Erfassung');
 readonly saved=signal<{id:string;data:PatientValues}|null>(null);readonly summaryOpen=signal(false);readonly discardOpen=signal(false);
 readonly detail=signal<'insured'|'bank'|'risks'|'biometrics'|'notes'|'services'|null>(null);
 readonly detailOpen=signal(false);
 readonly detailTitles={insured:'Hauptversicherte Person',bank:'Bankverbindung',risks:'Risikofaktoren & Hinweise',biometrics:'Biometriedaten',notes:'Weitere Informationen',services:'eServices – Demo'};
 readonly detailTitle=computed(()=>this.detail()?this.detailTitles[this.detail()!]: 'Zusatzangaben');
 readonly validationSummary=computed(()=>{this.patient();const fields=(['lastName','firstName','birthDate','insurer'] as const).filter(name=>this.form.controls[name].invalid);return fields.length?this.locale.t('Bitte {fields} prüfen.',{fields:fields.map(name=>this.locale.t({lastName:'Nachname',firstName:'Vorname',birthDate:'Geburtsdatum',insurer:'Kasse / Versicherung'}[name])).join(', ')}):this.locale.t('Bitte die markierten Angaben prüfen.');});
 readonly primaryAction=computed(()=>({id:'save',label:this.saved()?'Änderungen übernehmen':'Patient anlegen',icon:LucideSave}));
 readonly status=computed(()=>{this.patient();return this.saved()?this.saved()!.id+' · '+this.locale.t(this.form.dirty?'Änderungen offen':'Demo angelegt'):this.locale.t('Demo')+' · '+this.locale.t(this.form.dirty?'Ungespeichert':'Entwurf');});
 readonly actions=[{id:'demo',label:'Fiktive Beispieldaten einfügen',icon:LucideSparkles},{id:'reset',label:'Leeres Formular',icon:LucideUserRound},{id:'cancel',label:'Abbrechen',icon:LucideX},{id:'source',label:'Patientenanlage-Quellcode ansehen',icon:LucideCode2}];
 readonly genders=[{value:'female',label:'Weiblich'},{value:'male',label:'Männlich'},{value:'diverse',label:'Divers'},{value:'unspecified',label:'Unbestimmt'},{value:'unknown',label:'Unbekannt'}];
 readonly salutations=[{value:'none',label:'Ohne Anrede'},{value:'frau',label:'Frau'},{value:'herr',label:'Herr'}];
 readonly insuranceTypes=[{value:'public',label:'Gesetzlich'},{value:'private',label:'Privat'},{value:'self',label:'Selbstzahler'}];
 readonly insuranceStatuses=[{value:'member',label:'Mitglied'},{value:'family',label:'Familienversichert'},{value:'retired',label:'Rentner/in'},{value:'unknown',label:'Nicht erfasst'}];
 readonly billingAreas=[{value:'primary',label:'00 · Primärabrechnung'},{value:'self',label:'10 · Selbstzahler'},{value:'occupational',label:'20 · BG / Unfallversicherung'}];
 readonly personGroups=[{value:'none',label:'Keine Angaben'},{value:'special',label:'Besonderer Personenkreis'},{value:'other',label:'Sonstige'}];
 readonly tariffs=[{value:'normal',label:'00 · Normaltarif'},{value:'optional',label:'10 · Wahltarif'},{value:'other',label:'20 · Sonstiger Tarif'}];
 readonly teams=[{value:'team-a',label:'Team A · Aufnahme'},{value:'team-b',label:'Team B · Behandlung'},{value:'none',label:'Noch nicht zugeordnet'}];
 readonly counts=[{value:'unknown',label:'Unbekannt'},...Array.from({length:11},(_,n)=>({value:String(n),label:String(n)}))];
 readonly bloodGroups=['unknown','A+','A−','B+','B−','AB+','AB−','0+','0−'].map(value=>({value,label:value==='unknown'?'Nicht erfasst':value}));
 readonly insuredRelations=[{value:'self',label:'Patient selbst'},{value:'other',label:'Andere hauptversicherte Person'}];
 private pendingReset=false;
 constructor(){
  for(const name of ['lastName','firstName','birthDate'] as const)this.form.controls[name].addValidators(Validators.required);
  this.form.controls.birthDate.addValidators(birthDateValidator);
  this.form.controls.email.addValidators(Validators.email);
  for(const name of ['height','weight','distance'] as const)this.form.controls[name].addValidators(Validators.pattern(/^\d{1,4}([.,]\d{1,2})?$/));
  const insurance=()=>{const control=this.form.controls.insurer;control.setValidators(this.form.controls.insuranceType.value==='public'?Validators.required:[]);control.updateValueAndValidity({emitEvent:false});};
  insurance();this.form.controls.insuranceType.valueChanges.pipe(takeUntilDestroyed()).subscribe(insurance);
  Object.values(this.form.controls).forEach(control=>control.updateValueAndValidity({emitEvent:false}));
  this.form.updateValueAndValidity({emitEvent:false});
 }
 invalid(name:Field){const c=this.form.controls[name];return c.invalid&&(c.touched||this.submitted());}
 errorFor(name:Field){const errors=this.form.controls[name].errors;if(errors?.['required'])return 'Bitte dieses Pflichtfeld ausfüllen.';if(errors?.['email'])return 'Bitte eine gültige E-Mail-Adresse eingeben.';if(errors?.['future'])return 'Das Geburtsdatum darf nicht in der Zukunft liegen.';if(errors?.['pattern'])return 'Bitte eine Zahl eingeben, z. B. 168 oder 168,5.';return 'Bitte eine gültige Angabe eingeben.';}
 save(){
  this.submitted.set(true);this.form.markAllAsTouched();this.form.updateValueAndValidity();
  if(this.form.invalid){
   if(['height','weight','biometricDate'].some(name=>this.form.controls[name as Field].invalid))this.openDetail('biometrics');
   else if(this.form.controls.insuredBirthDate.invalid)this.openDetail('insured');
   (this.detailOpen()?this.detailForm():this.patientForm()).focusInvalid();
   return;
  }
  const record={id:this.saved()?.id||'DEMO-P001',data:this.form.getRawValue()};this.saved.set(record);this.form.markAsPristine();this.summaryOpen.set(true);
 }
 demo(){
  this.saved.set(null);this.submitted.set(false);this.captureSource.set('Fiktive Beispieldaten');
  this.form.reset({...defaults,gender:'female',salutation:'frau',lastName:'Beispiel',firstName:'Mila',birthDate:'1990-06-15',street:'Demoweg',houseNumber:'12',postalCode:'40667',city:'Meerbusch',phone:'+49 000 123456',email:'mila.beispiel@example.test',employer:'Beispielfirma GmbH',familyDoctor:'Dr. Beispiel · Demo',insurer:'Beispielkasse',kvNumber:'DEMO-KV',institutionCode:'DEMO-IK',insuranceNumber:'DEMO-0001',captureDate:'2026-12-04',height:'168',weight:'62'});
  this.form.markAsDirty();
 }
 chipcard(){this.form.patchValue({insuranceType:'public',insurer:'Beispielkasse',insuranceNumber:'DEMO-0001',kvNumber:'DEMO-KV',institutionCode:'DEMO-IK',captureDate:'2026-12-04'});this.form.markAsDirty();this.captureSource.set('Chipkarte · Simulation');}
 manual(){this.captureSource.set('Manuelle Erfassung');}
 openDetail(kind:NonNullable<ReturnType<typeof this.detail>>){this.detail.set(kind);this.detailOpen.set(true);}
 requestReset(){if(this.form.dirty){this.pendingReset=true;this.discardOpen.set(true);}else this.reset();}
 cancel(){if(this.form.dirty){this.pendingReset=false;this.discardOpen.set(true);}else this.router.navigateByUrl('/showcase');}
 discard(){this.discardOpen.set(false);if(this.pendingReset)this.reset();else this.router.navigateByUrl('/showcase');}
 reset(){this.saved.set(null);this.submitted.set(false);this.form.reset(defaults);this.captureSource.set('Manuelle Erfassung');}
}
