import { Component, signal } from '@angular/core';
import { GoodMainViewComponent, GoodPdfPreviewComponent } from '@cloudfrogger/goodui';
@Component({ selector: 'app-pdf-reader-example', standalone: true,
  imports: [GoodMainViewComponent, GoodPdfPreviewComponent], templateUrl: './pdf-reader.html' })
export class PdfReaderExample {
  readonly pdfUrl = '/reports/quarterly.pdf';
  readonly singlePage = signal(false);
}
