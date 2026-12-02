// Copyright Cloudfrogger, Inc.
import { Component, signal } from '@angular/core';
import { GoodTableComponent, GoodTableCellDirective, GoodThumbnailComponent, type GoodTableColumn } from '@cloudfrogger/goodui';
interface ImageRow { id: string; title: string; thumbnailUrl: string | null }
@Component({ selector: 'app-thumbnail-example', standalone: true,
  imports: [GoodTableComponent, GoodTableCellDirective, GoodThumbnailComponent], templateUrl: './thumbnail.html' })
export class ThumbnailExample {
  readonly selected = signal<ImageRow | null>(null);
  readonly imageUrl = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="#dbeafe"/><path d="M0 90 60 15 120 90Z" fill="#2459ce"/></svg>');
  readonly rows: ImageRow[] = [{ id: 'one', title: 'Example image', thumbnailUrl: this.imageUrl }];
  readonly columns: GoodTableColumn<ImageRow>[] = [
    { id: 'thumbnail', header: 'Thumbnail', cell: () => '', meta: { mobileRole: 'leading' } },
    { accessorKey: 'title', header: 'Title', meta: { mobileRole: 'primary' } },
  ];
}
