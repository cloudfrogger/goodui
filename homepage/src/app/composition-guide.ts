import {Component,signal} from '@angular/core';
import {FormControl,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import {GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodMetricComponent,GoodMetricGroupComponent,GoodDetailListComponent,GoodDetailItemComponent,GoodBadgeComponent,GoodFormComponent,GoodInputComponent,GoodButtonComponent,GoodCodeBlockComponent,GoodTranslatePipe} from '@cloudfrogger/goodui';
@Component({selector:'studio-composition-guide',standalone:true,
 imports:[ReactiveFormsModule,GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodMetricComponent,GoodMetricGroupComponent,GoodDetailListComponent,GoodDetailItemComponent,GoodBadgeComponent,GoodFormComponent,GoodInputComponent,GoodButtonComponent,GoodCodeBlockComponent,GoodTranslatePipe],
 template:`<good-main-view layout="page"><good-heading-1>{{'Komposition' | goodT}}</good-heading-1><good-summary>{{'Anwendungen beschreiben Daten und Verhalten. GoodUI übernimmt Markup, Typografie, Abstände und Semantik.' | goodT}}</good-summary>
 <good-stack gap="large"><good-group [title]="'Kennzahlen' | goodT" appearance="plain"><good-metric-group [label]="'Route' | goodT"><good-metric [value]="39" unit="min" [label]="'Fahrzeit' | goodT" emphasis="primary" /><good-metric [value]="9.2" unit="km" [precision]="1" [label]="'Entfernung (km)' | goodT" /></good-metric-group></good-group>
 <good-group [title]="'Metadaten' | goodT" appearance="plain"><good-detail-list><good-detail-item [label]="'Status' | goodT"><good-badge [label]="'Demo' | goodT" color="info" variant="light" /></good-detail-item><good-detail-item [label]="'Route' | goodT" value="Meerbusch → Düsseldorf" /></good-detail-list></good-group>
 <good-group [title]="'Formular' | goodT" appearance="plain"><good-form [formGroup]="form" [focusInvalidOnSubmit]="true" (ngSubmit)="submitted.set(true)"><good-input [label]="'Dein Name' | goodT" [showLabel]="true" [required]="true" formControlName="name" [errorText]="submitted() && form.invalid ? ('Bitte dieses Pflichtfeld ausfüllen.' | goodT) : ''" /><good-button type="submit">{{'Eingaben prüfen' | goodT}}</good-button></good-form></good-group>
 <good-code-block [code]="example" language="html" title="Angular" /></good-stack></good-main-view>`})
export class CompositionGuideComponent {readonly form=new FormGroup({name:new FormControl('',{nonNullable:true,validators:[Validators.required]})});readonly submitted=signal(false);readonly example=`<good-metric-group>
 <good-metric [value]="39" unit="min" emphasis="primary" />
 <good-metric [value]="9.2" unit="km" [precision]="1" />
</good-metric-group>
<good-detail-list>
 <good-detail-item label="Status" value="Aktiv" />
</good-detail-list>
<good-form [formGroup]="form" (ngSubmit)="save()">
 <good-input label="Name" formControlName="name" />
 <good-button type="submit">Speichern</good-button>
</good-form>`;}
