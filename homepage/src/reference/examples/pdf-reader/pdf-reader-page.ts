import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  GoodActionBarComponent, GoodActionBarGroup, GoodActionBarSelection, GoodCodeBlockComponent,
  GoodMainViewComponent, GoodModalComponent, GoodModalHeaderComponent, GoodPdfPreviewComponent,
  GoodSwitchComponent, GoodSelectComponent, GoodSelectOption, GoodSelectValue,
} from '@cloudfrogger/goodui';
import { pdfReaderHtml, pdfReaderTs } from './source-code.generated';

interface SamplePdf { name: string; file: string; description: string; }
@Component({ selector: 'example-pdf-reader-page', standalone: true,
  imports: [GoodActionBarComponent, GoodCodeBlockComponent, GoodMainViewComponent, GoodModalComponent,
    GoodModalHeaderComponent, GoodPdfPreviewComponent, GoodSelectComponent, GoodSwitchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pdf-reader-page.html',
})
export class PdfReaderPageComponent {
  readonly samples: readonly SamplePdf[] = [
    { name: 'Welcome guide', file: '/pdf/welcome-guide.pdf', description: 'Two pages' },
    { name: 'Reading guide', file: '/pdf/reading-guide.pdf', description: 'Sixteen pages, including landscape and rotated pages' },
    { name: 'Project report', file: '/pdf/project-report.pdf', description: 'Three pages' },
    { name: 'Sample invoice', file: '/pdf/invoice-sample.pdf', description: 'One page' },
  ];
  readonly options: readonly GoodSelectOption[] = this.samples.map(sample => ({ value: sample.file, label: sample.name, description: sample.description }));
  readonly selected = signal<SamplePdf>(this.samples[0]);
  readonly singlePage = signal(false);
  readonly frame = signal(false);
  readonly full = signal(true);
  readonly limited = signal(false);
  readonly sourceOpen = signal(false);
  readonly commands = computed<readonly GoodActionBarGroup[]>(() => [{ id: 'reader', label: 'PDF reader', commands: [
    { id: 'source', label: 'View source', priority: 'important', variant: 'outline' },
    { id: 'frame', disabled: this.full(), label: this.frame() ? 'Hide frame' : 'Show frame', priority: 'overflow' },
    { id: 'height', label: this.limited() ? 'Use available height' : 'Limit height to 520 px', priority: 'overflow' },
  ] }]);
  choose(value: GoodSelectValue): void {
    const sample = this.samples.find(sample => sample.file === value);
    if (sample) this.selected.set(sample);
  }
  runCommand(event: GoodActionBarSelection): void {
    if (event.commandId === 'source') this.sourceOpen.set(true);
    else if (event.commandId === 'frame') this.frame.update(value => !value);
    else if (event.commandId === 'height') this.limited.update(value => !value);
  }
  readonly htmlSource = pdfReaderHtml;
  readonly typescriptSource = pdfReaderTs;
}
