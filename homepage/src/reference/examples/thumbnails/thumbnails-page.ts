// Copyright Cloudfrogger, Inc.
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { GoodActionGroupComponent, GoodCodeBlockComponent, GoodGroupComponent,
  GoodHeading1Component, GoodMainViewComponent, GoodParagraphComponent, GoodSummaryComponent,
  GoodSwitchComponent, GoodTableCellDirective, GoodTableComponent, GoodThumbnailComponent, type GoodThumbnailSize, type GoodTableColumn } from '@cloudfrogger/goodui';
import { thumbnailsHtml, thumbnailsTs } from './source-code.generated';
interface ImageRecord { id: string; name: string; summary: string; src: string | null; loading: boolean }
@Component({
  selector: 'showcase-thumbnails-page', standalone: true,
  imports: [GoodActionGroupComponent, GoodCodeBlockComponent, GoodGroupComponent,
    GoodHeading1Component, GoodMainViewComponent, GoodParagraphComponent, GoodSummaryComponent,
    GoodSwitchComponent, GoodTableCellDirective, GoodTableComponent, GoodThumbnailComponent],
  changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './thumbnails-page.html',
})
export class ThumbnailsPageComponent {
  readonly landscape = '/thumbnails/landscape.svg';
  readonly portrait = '/thumbnails/portrait.svg';
  readonly broken = 'data:image/png;base64,AA==';
  readonly sizes = [64, 96] as const;
  readonly message = signal('No thumbnail activated.');
  readonly activationCount = signal(0);
  readonly tableSize = signal<GoodThumbnailSize>(64);
  readonly selectedRowId = signal<string | null>(null);
  readonly rows: readonly ImageRecord[] = [
    { id: 'wide', name: 'Landscape sample', summary: 'A wide image, fully fitted', src: this.landscape, loading: false },
    { id: 'tall', name: 'Portrait sample', summary: 'A tall image, fully fitted', src: this.portrait, loading: false },
    { id: 'loading', name: 'Pending sample', summary: 'Thumbnail metadata is loading', src: null, loading: true },
    { id: 'missing', name: 'Unavailable sample', summary: 'No thumbnail was supplied', src: null, loading: false },
    { id: 'error', name: 'Failed sample', summary: 'The supplied image could not load', src: this.broken, loading: false },
  ];
  readonly columns: GoodTableColumn<ImageRecord>[] = [
    { id: 'thumbnail', header: 'Thumbnail', cell: () => '', meta: { mobileRole: 'leading' } },
    { accessorKey: 'name', header: 'Name', meta: { mobileRole: 'primary' } },
    { accessorKey: 'summary', header: 'Description' },
  ];
  readonly rowId = (row: ImageRecord) => row.id;
  activateSample(name: string): void { this.activationCount.update(value => value + 1); this.message.set('Activated: ' + name); }
  activate(row: ImageRecord): void { this.activateSample(row.name); }
  readonly htmlSource = thumbnailsHtml;
  readonly typescriptSource = thumbnailsTs;
}
