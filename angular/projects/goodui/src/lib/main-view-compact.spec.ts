import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GoodMainViewComponent } from './main-view';
import { GoodHeading1Component } from './typography';
@Component({imports:[GoodMainViewComponent,GoodHeading1Component],template:`
<good-main-view [headingDensity]="density()">
 <button goodMainViewBack (click)="clicks = clicks + 1">All records</button>
 <good-heading-1>Example record</good-heading-1><div>Workspace</div>
</good-main-view>`})
class Fixture {readonly density=signal<'default'|'compact'>('default');clicks=0;}
describe('MainView compact heading',()=>{
 it('keeps the existing return row by default and moves its one live control into the compact header',()=>{
  const f=TestBed.createComponent(Fixture);f.detectChanges();const host=f.nativeElement as HTMLElement;
  expect(host.querySelector('header button')).toBeNull();expect(host.querySelectorAll('button')).toHaveLength(1);
  f.componentInstance.density.set('compact');f.detectChanges();expect(host.querySelector('header button')?.textContent).toBe('All records');
  expect(host.querySelectorAll('button')).toHaveLength(1);(host.querySelector('header button') as HTMLButtonElement).click();expect(f.componentInstance.clicks).toBe(1);
  expect(host.querySelectorAll('h1')).toHaveLength(1);
  f.componentInstance.density.set('default');f.detectChanges();expect(host.querySelector('header button')).toBeNull();expect(host.querySelectorAll('button')).toHaveLength(1);
 });
});
