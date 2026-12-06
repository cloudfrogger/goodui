import { Component, signal } from "@angular/core";
import {
  GoodFillHostDirective,
  GoodWorkspaceComponent,
  GoodWorkspaceFooterComponent,
  GoodQReportComponent,
  GoodExampleSourceComponent,
  GoodButtonComponent,
  GoodSwitchComponent,
  GoodTranslatePipe,
  LucideCode2,
} from "@cloudfrogger/goodui";
import { qreportDemo, qreportDataSchema, qreportSamples } from "./qreport-demo";
import { exampleSources } from "./source.generated";
@Component({
  selector: "studio-qreport-example",
  standalone: true,
  hostDirectives: [GoodFillHostDirective],
  imports: [
    GoodWorkspaceComponent,
    GoodWorkspaceFooterComponent,
    GoodQReportComponent,
    GoodExampleSourceComponent,
    GoodButtonComponent,
    GoodSwitchComponent,
    GoodTranslatePipe,
  ],
  templateUrl: "./qreport.html",
})
export class QReportExampleComponent {
  readonly report = signal(structuredClone(qreportDemo));
  readonly schema = qreportDataSchema;
  readonly samples = qreportSamples;
  readonly useSamples = signal(true);
  readonly sources = exampleSources.qreport;
  readonly code = LucideCode2;
}
