import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { GoodFieldLabelComponent, GoodFormFieldComponent, GoodColorPickerComponent, GoodCodeBlockComponent, GoodGroupComponent, GoodHeading1Component, GoodInputComponent,
  GoodLinkComponent, GoodMainViewComponent, GoodParagraphComponent, GoodQrCodeComponent,
  GoodRangeSliderComponent, GoodSectionComponent, GoodSelectComponent, GoodSelectValue,
  GoodSummaryComponent, GoodSwitchComponent, type GoodQrAppearance, type GoodQrModuleShape, type GoodQrErrorCorrection, type GoodSelectOption } from '@cloudfrogger/goodui';
import { qrLargePayload } from './qr-code-large-example.generated';

@Component({ selector: 'showcase-qr-code-page', standalone: true,
  imports: [GoodFieldLabelComponent, GoodFormFieldComponent, GoodColorPickerComponent, GoodCodeBlockComponent, GoodGroupComponent, GoodHeading1Component, GoodInputComponent,
    GoodLinkComponent, GoodMainViewComponent, GoodParagraphComponent, GoodQrCodeComponent,
    GoodRangeSliderComponent, GoodSectionComponent, GoodSelectComponent, GoodSummaryComponent, GoodSwitchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './qr-code-page.html' })
export class QrCodePageComponent {
  readonly value = signal('https://example.com/scan');
  readonly size = signal(192);
  readonly foreground = signal('#000000');
  readonly background = signal('#ffffff');
  readonly appearance = signal<GoodQrAppearance>('default');
  readonly showIcon = signal(false);
  readonly transparent = signal(false);
  readonly moduleShape = signal<GoodQrModuleShape>('square');
  readonly shapeOptions: readonly GoodSelectOption[] = ['square', 'circle'].map(value => ({ value, label: value }));
  setModuleShape(value: GoodSelectValue): void {
    if (value === 'square' || value === 'circle') this.moduleShape.set(value);
  }
  readonly largePayload = qrLargePayload;
  readonly largePayloadBytes = new TextEncoder().encode(this.largePayload).length;
  readonly largeCode = `<good-qr-code [value]="largePayload" [size]="960"
  errorCorrection="M" appearance="auto" [transparent]="true"
  ariaLabel="Sample inventory manifest" />`;
  readonly largeSource = `readonly largePayload = JSON.stringify(${JSON.stringify(JSON.parse(this.largePayload), null, 2)});`;
  readonly transparentCode = `<good-qr-code [value]="shareUrl" foreground="#33bbaa"
  [transparent]="true" moduleShape="circle" />`;
  readonly appearanceOptions: readonly GoodSelectOption[] = ['default', 'inverse', 'auto'].map(value => ({ value, label: value }));
  setAppearance(value: GoodSelectValue): void {
    if (typeof value === 'string' && ['default', 'inverse', 'auto'].includes(value)) this.appearance.set(value as GoodQrAppearance);
  }
  readonly appearanceCode = `<good-qr-code [value]="shareUrl" appearance="auto" />
<good-qr-code [value]="shareUrl" appearance="inverse"
  iconSrc="/assets/mark.svg" [iconScale]="0.18" />`;
  readonly correction = signal<GoodQrErrorCorrection>('M');
  readonly correctionOptions: readonly GoodSelectOption[] = ['L', 'M', 'Q', 'H'].map(value => ({ value, label: value }));
  setCorrection(value: GoodSelectValue): void {
    if (typeof value === 'string' && ['L', 'M', 'Q', 'H'].includes(value)) this.correction.set(value as GoodQrErrorCorrection);
  }
  readonly minimalCode = `<good-qr-code value="https://example.com/scan" />`;
  readonly importCode = `import { GoodQrCodeComponent } from '@cloudfrogger/goodui';
// Include GoodQrCodeComponent in your standalone component's imports.`;
  readonly configuredCode = `<good-group title="Open on another device" appearance="plain">
  <good-qr-code [value]="shareUrl" [size]="256" errorCorrection="Q"
    [margin]="6" foreground="#123f7a" background="#ffffff"
    ariaLabel="Scan to open the shared resource" />
  <good-link [href]="shareUrl">Open the shared resource</good-link>
</good-group>`;
  readonly configuredTs = `readonly shareUrl = 'https://example.com/scan';
// Add GoodQrCodeComponent, GoodGroupComponent, and GoodLinkComponent to imports.`;
}
