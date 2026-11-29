import { Component } from '@angular/core';
import { GoodGroupComponent, GoodLinkComponent, GoodQrCodeComponent } from '@cloudfrogger/goodui';
@Component({ selector: 'app-qr-code-example', standalone: true,
  imports: [GoodGroupComponent, GoodLinkComponent, GoodQrCodeComponent], templateUrl: './qr-code.html' })
export class QrCodeExample {
  readonly shareUrl = 'https://example.com/scan';
  readonly iconSrc = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#2c82ca" d="M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z"/></svg>');
}
