import { Component } from '@angular/core';
import { GoodCalendarComponent, GoodMainViewComponent } from '@cloudfrogger/goodui';
@Component({ selector: 'app-main-view-layout-example', standalone: true,
  imports: [GoodMainViewComponent, GoodCalendarComponent], templateUrl: './main-view-layout.html' })
export class MainViewLayoutExample {}
