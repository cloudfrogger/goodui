import { Component } from '@angular/core';
import { GoodGroupComponent, GoodLinkComponent, GoodQrCodeComponent } from '@cloudfrogger/goodui';
@Component({ selector: 'app-qr-code-example', standalone: true,
  imports: [GoodGroupComponent, GoodLinkComponent, GoodQrCodeComponent], templateUrl: './qr-code.html' })
export class QrCodeExample { readonly shareUrl = 'https://example.com/scan'; }
