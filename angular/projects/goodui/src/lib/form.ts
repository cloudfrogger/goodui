import {Component,Directive,ElementRef,HostListener,ChangeDetectionStrategy,inject,input,output,viewChild} from '@angular/core';
import {FormGroupDirective} from '@angular/forms';

/** Shared options keep the component and the original form directive equivalent. */
@Directive()
export abstract class GoodFormOptions {
 readonly focusInvalidOnSubmit=input(false);
 readonly layout=input<'vertical'|'left'|'right'>('vertical');readonly fullWidth=input(false);
 readonly appearance=input<'default'|'sheet'>('default');readonly density=input<'default'|'compact'>('default');readonly sectionColumns=input<1|2>(1);
}
/** Existing native-form API is retained for consumers that already use it. */
@Directive({selector:'form[goodForm]',standalone:true,
 host:{class:'good-form','[attr.data-layout]':'layout()','[attr.data-full-width]':'fullWidth()','[attr.data-density]':'density()','[attr.data-section-columns]':'sectionColumns()','[attr.data-appearance]':'appearance()'}})
export class GoodFormDirective extends GoodFormOptions {
 private readonly element=inject<ElementRef<HTMLFormElement>>(ElementRef);
 @HostListener('submit') focusFirstInvalid():void {if(this.focusInvalidOnSubmit())this.focusInvalid();}
 focusInvalid():void {requestAnimationFrame(()=>{if(!this.element.nativeElement.isConnected)return;
  const fields=Array.from(this.element.nativeElement.querySelectorAll<HTMLElement>('input[aria-invalid=true],textarea[aria-invalid=true],select[aria-invalid=true],[role=combobox][aria-invalid=true]'));
  fields.find(field=>field.getClientRects().length&&!field.matches(':disabled')&&!field.closest('[inert]'))?.focus();
 });}
}
/** Semantic form for component-only application templates. Native submit/reset bubble to Angular's host formGroup directive. */
@Component({selector:'good-form',standalone:true,imports:[GoodFormDirective],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-form-host'},template:`<form goodForm [layout]="layout()" [fullWidth]="fullWidth()" [appearance]="appearance()" [density]="density()" [sectionColumns]="sectionColumns()" [focusInvalidOnSubmit]="focusInvalidOnSubmit()" [noValidate]="!nativeValidation()" [attr.aria-label]="label() || null" (submit)="onSubmit($event)"><ng-content /></form>`})
export class GoodFormComponent extends GoodFormOptions {
 readonly label=input('');readonly nativeValidation=input(false);readonly submitted=output<SubmitEvent>();private readonly reactiveForm=inject(FormGroupDirective,{self:true,optional:true});
 onSubmit(event:SubmitEvent):void {this.submitted.emit(event);if(!this.reactiveForm)event.preventDefault();}
private readonly nativeForm=viewChild.required(GoodFormDirective);
 focusInvalid():void {this.nativeForm().focusInvalid();}
}
