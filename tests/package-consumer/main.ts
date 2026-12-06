import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  provideGoodUI, provideGoodLocale, GoodThemeComponent, GoodWorkspaceComponent,
  GoodWorkspaceHeaderComponent, GoodScrollAreaComponent, GoodStackComponent,
  GoodButtonComponent, GoodInputPasswordComponent, GoodBasicTableComponent,
  GoodBasicTableColumn, GoodChatMessageComponent, GoodChatComposerComponent,
  GoodPdfPreviewComponent, GoodQReportComponent, GoodQReportDocument, GoodQJsonSchema, goodQNewReport,
} from '@cloudfrogger/goodui';

@Component({
  selector: 'consumer-root',
  standalone: true,
  imports: [GoodThemeComponent, GoodWorkspaceComponent, GoodWorkspaceHeaderComponent,
    GoodScrollAreaComponent, GoodStackComponent, GoodButtonComponent,
    GoodInputPasswordComponent, GoodBasicTableComponent, GoodChatMessageComponent,
    GoodChatComposerComponent, GoodPdfPreviewComponent, GoodQReportComponent],
  template: `
    <good-theme theme="carbon">
      <good-workspace label="Independent package consumer">
        <good-workspace-header title="Independent package consumer" />
        <good-button (click)="showReport.set(!showReport())">Report designer</good-button>
        @if(showReport()){<good-qreport [(report)]="qReport" [dataSchema]="qSchema" [sampleData]="qRows"/>}@else{
        <good-scroll-area label="Package controls">
          <good-stack>
            <good-button (click)="clicked.set(true)">{{ clicked() ? 'Package works' : 'Test package' }}</good-button>
            <good-input-password label="Password" [showLabel]="true" [revealAllowed]="true" value="LocalDemo42!" />
            <good-basic-table label="Package records" [data]="rows" [columns]="columns" />
            <good-chat-message author="Example" text="**Safe content** [Blocked](javascript:alert(1))" />
            <good-chat-composer label="Package message" />
            <good-pdf-preview [source]="pdf" title="Package PDF" />
          </good-stack>
        </good-scroll-area>
        }
      </good-workspace>
    </good-theme>`,
})
class Consumer {
  readonly showReport=signal(false);
  readonly qReport=signal<GoodQReportDocument>(goodQNewReport());
  readonly qSchema:GoodQJsonSchema={type:"array",items:{type:"object",properties:{fixed:{type:"string",title:"Fixed schema field"}}}};
  readonly qRows=[{fixed:"Report row",sampleOnly:"Not a schema field"}];
  readonly pdf = packagePdf();
  readonly clicked = signal(false);
  readonly rows = [{ name: 'Current components', amount: 12.5 }];
  readonly columns: readonly GoodBasicTableColumn<(typeof this.rows)[number]>[] = [
    { key: 'name', label: 'Name' },
    { key: 'amount', label: 'Amount', format: 'currency', currency: 'EUR' },
  ];
}
bootstrapApplication(Consumer, {
  providers: [provideGoodUI(), provideGoodLocale({ initialLocale: 'en-US' }), provideRouter([])],
}).catch(error => { console.error(error); throw error; });

// A real PDF exercises lazy engine/worker assets in the installed distribution.
function packagePdf(): Uint8Array {
  const content = 'BT /F1 14 Tf 30 100 Td (Standalone package PDF) Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 160] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
