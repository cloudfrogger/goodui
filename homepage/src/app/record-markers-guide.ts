import {Component} from '@angular/core';
import {GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodParagraphComponent,GoodCodeBlockComponent,GoodRecordMarkersComponent,GoodRecordMarker,GoodTranslatePipe} from '@cloudfrogger/goodui';
@Component({selector:'studio-record-markers-guide',standalone:true,
 imports:[GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodParagraphComponent,GoodCodeBlockComponent,GoodRecordMarkersComponent,GoodTranslatePipe],
 template:`<good-main-view layout="page"><good-heading-1>{{'Farbige Reiter' | goodT}}</good-heading-1><good-summary>{{'Kleine Farbblöcke kennzeichnen Einträge. Sie sind reine Information und lassen sich im Eintrag nicht umschalten.' | goodT}}</good-summary>
 <good-stack gap="large"><good-group [title]="'Kompakte Markierungen' | goodT" appearance="plain"><good-record-markers [items]="markers" /><good-paragraph>{{'Beschriftungen bleiben für Screenreader und als Hinweis am Farbblock erhalten.' | goodT}}</good-paragraph></good-group>
 <good-group [title]="'Mit Beschriftung' | goodT" appearance="plain"><good-record-markers [items]="markers" [showLabels]="true" /></good-group>
 <good-group [title]="'Vertikale Legende' | goodT" appearance="plain"><good-record-markers [items]="markers" direction="vertical" [showLabels]="true" /></good-group>
 <good-paragraph>{{'Standardmarkierungen kommen aus den Anwendungsdaten. Eine explizit leere Liste unterdrückt die Vorgabe. Die Komponente selbst ändert keine Einträge.' | goodT}}</good-paragraph>
 <good-code-block [code]="example" title="Angular" language="html" /></good-stack></good-main-view>`})
export class RecordMarkersGuideComponent {
 readonly markers:readonly GoodRecordMarker[]=[{id:'clinical',label:'Behandlung',color:'blue'},{id:'conversation',label:'Gespräch',color:'teal'},{id:'billing',label:'Abrechnung',color:'amber'}];
 readonly example=`<good-record-markers [items]="entry.markers" />
<good-record-markers [items]="legend" [showLabels]="true"
  direction="vertical" />

<!-- item: {id:'clinical', label:'Behandlung', color:'blue'}
 Kategoriefarben: blue | teal | amber, auch im Theme Ink farbig.
 Alternativ Theme-Rollen: tone: primary | secondary | tertiary | neutral.
 Keine Buttons, keine Toggle-Ereignisse. -->`;
}
