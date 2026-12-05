import { GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GoodFillHostDirective, GoodWorkspaceComponent, GoodWorkspaceHeaderComponent, GoodOnboardingComponent, GoodOnboardingAsideComponent, GoodOnboardingContentComponent, GoodStepIndicatorComponent, GoodExampleSourceComponent, GoodStackComponent,
 GoodButtonComponent, GoodActionGroupComponent, GoodFormComponent, GoodFormFieldComponent, GoodFieldLabelComponent, GoodInputComponent, GoodInputPasswordComponent, GoodSelectComponent, GoodSelectCountryComponent, GoodCheckboxComponent, GoodSwitchComponent, GoodHintComponent, GoodErrorTextComponent, GoodHeading2Component, GoodParagraphComponent, GoodEyebrowComponent, GoodBadgeComponent, GoodInfoCardComponent,
 LucideUserRoundPlus, LucideCode2, LucideCheckCheck, LucideShieldCheck, LucideLayers } from '@cloudfrogger/goodui';
import { exampleSources } from './source.generated';

@Component({selector:'studio-registration-example',standalone:true,hostDirectives:[GoodFillHostDirective],
 imports:[GoodTranslatePipe,ReactiveFormsModule,GoodWorkspaceComponent,GoodWorkspaceHeaderComponent,GoodOnboardingComponent,GoodOnboardingAsideComponent,GoodOnboardingContentComponent,GoodStepIndicatorComponent,GoodExampleSourceComponent,GoodStackComponent,GoodButtonComponent,GoodActionGroupComponent,GoodFormComponent,GoodFormFieldComponent,GoodFieldLabelComponent,GoodInputComponent,GoodInputPasswordComponent,GoodSelectComponent,GoodSelectCountryComponent,GoodCheckboxComponent,GoodSwitchComponent,GoodHintComponent,GoodErrorTextComponent,GoodHeading2Component,GoodParagraphComponent,GoodEyebrowComponent,GoodBadgeComponent,GoodInfoCardComponent],templateUrl:'./registration.html'})
export class RegistrationExampleComponent {
 readonly locale=inject(GoodLocaleService);

 readonly sources=exampleSources.registration;readonly icons={user:LucideUserRoundPlus,code:LucideCode2,check:LucideCheckCheck,shield:LucideShieldCheck,layers:LucideLayers};readonly step=signal(0);readonly submitted=signal(false);readonly displayName=signal('');readonly workspaceName=signal('');
 readonly account=new FormGroup({name:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.minLength(2)]}),email:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.email]}),password:new FormControl('',{nonNullable:true,validators:[Validators.required]})});
 readonly workspace=new FormGroup({name:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.minLength(2)]}),role:new FormControl('design',{nonNullable:true,validators:[Validators.required]}),country:new FormControl('DE',{nonNullable:true,validators:[Validators.required]}),updates:new FormControl(false,{nonNullable:true}),demo:new FormControl(false,{nonNullable:true,validators:[Validators.requiredTrue]})});
 readonly roles=[{value:'design',label:'Design & Produkt'},{value:'engineering',label:'Entwicklung'},{value:'operations',label:'Operations & Verwaltung'},{value:'other',label:'Etwas anderes'}];
 invalid(form:FormGroup,field:string){const c=form.get(field);return !!c?.invalid&&!!c?.touched;}
 next(){this.account.markAllAsTouched();if(this.account.invalid)return;this.displayName.set(this.account.controls.name.value.trim());this.step.set(1);}
 create(){this.workspace.markAllAsTouched();if(this.workspace.invalid)return;this.workspaceName.set(this.workspace.controls.name.value.trim());this.account.controls.password.reset('');this.step.set(2);this.submitted.set(true);}
 restart(){this.account.reset({name:'',email:'',password:''});this.workspace.reset({name:'',role:'design',country:'DE',updates:false,demo:false});this.step.set(0);this.submitted.set(false);this.displayName.set('');this.workspaceName.set('');}
}
