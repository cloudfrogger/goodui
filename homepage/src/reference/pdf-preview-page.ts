import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GoodCodeBlockComponent, GoodGroupComponent, GoodLinkComponent, GoodMainViewComponent, GoodPdfPreviewComponent, GoodSectionComponent, GoodHeading1Component, GoodSummaryComponent, GoodParagraphComponent } from '@cloudfrogger/goodui';

@Component({
  selector: 'showcase-pdf-preview-page',
  standalone: true,
  imports: [GoodCodeBlockComponent, GoodGroupComponent, GoodLinkComponent, GoodMainViewComponent, GoodPdfPreviewComponent, GoodSectionComponent, GoodHeading1Component, GoodSummaryComponent, GoodParagraphComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <good-main-view layout="page">
  <good-heading-1>PDF preview</good-heading-1>
  <good-summary>Read continuous PDF pages in a filled workspace, or switch to one page at a time.</good-summary>
      <good-section>
        <good-group title="Preview" appearance="plain">
          <good-pdf-preview source="/pdf/welcome-guide.pdf" title="Welcome guide" downloadName="welcome-guide.pdf" height="640px" workerUrl="/pdf.worker.min.mjs" />
          <good-link route="/examples/pdf-reader">Open the full PDF reader example</good-link>
        </good-group>
        <good-group title="Sizing and reading mode" appearance="plain">
          <good-paragraph>The viewer fills its bounded parent by default, including the toolbar, and keeps all pages in one scroll area. Distant pages retain placeholders while nearby canvases and selectable text are rendered. The Single page switch changes to the previous paged view; page buttons jump to a page in either mode.</good-paragraph>
          <good-paragraph>Use <code>layout="full"</code> to remove the outer frame, viewport padding and paper shadows. The page fits the entire document viewport width, including on mobile; toolbar controls and page separation stay readable. The default layout keeps the existing inset. <code>frameAppearance="none"</code> removes only the outer frame. <code>height</code> caps the entire viewer and defaults to 100% of the available height. This embedded preview explicitly uses 640 px; a filled MainView supplies a bounded workspace without a viewport calculation.</good-paragraph>
        </good-group>
        <good-group title="Angular usage" appearance="plain">
          <good-code-block [code]="usage" language="html" title="template.html" />
          <good-code-block [code]="typescript" language="typescript" title="component.ts" />
        </good-group>
      </good-section>
    </good-main-view>
  `,
})
export class PdfPreviewPageComponent {
  readonly usage = `<good-main-view layout="fill" padding="none">
  <good-pdf-preview [source]="pdfUrl" title="Quarterly report"
    layout="full" [(singlePage)]="singlePage"
    downloadName="quarterly-report.pdf"
    (loaded)="pageCount = $event" (loadError)="error = $event" />
</good-main-view>`;
  readonly typescript = `import { GoodMainViewComponent, GoodPdfPreviewComponent } from '@cloudfrogger/goodui';

readonly pdfUrl = '/api/reports/quarterly.pdf';
singlePage = false; // false: continuous pages (default); true: one page at a time.
// [source] also accepts File, ArrayBuffer, Uint8Array, or null.`;
}
