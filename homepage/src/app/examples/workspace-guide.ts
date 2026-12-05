import { GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { inject } from '@angular/core';
import { Component } from '@angular/core';
import { GoodMainViewComponent, GoodHeading1Component, GoodSummaryComponent, GoodSectionComponent, GoodHeading2Component, GoodParagraphComponent, GoodCodeBlockComponent, GoodStackComponent, GoodInfoCardComponent, GoodExampleGridComponent, LucidePanelsTopLeft } from '@cloudfrogger/goodui';
import { examples } from './examples.data';
@Component({selector:'studio-workspace-guide',standalone:true,imports:[GoodTranslatePipe,GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodSectionComponent,GoodHeading2Component,GoodParagraphComponent,GoodCodeBlockComponent,GoodStackComponent,GoodInfoCardComponent,GoodExampleGridComponent],template:`<good-main-view layout="page"><good-heading-1>{{'Workspaces, die ihren Raum nutzen.' | goodT}}</good-heading-1><good-summary>{{'Eine durchgängige Höhenbegrenzung statt einer langen redaktionellen Seite.' | goodT}}</good-summary><good-section><good-stack gap="large"><good-info-card [title]="'Ein Layoutvertrag für den ganzen Clientbereich.' | goodT" [description]="'Die Shell begrenzt die Höhe. Der Routenhost reicht sie weiter. Workspace und Panels behalten Werkzeugleisten sichtbar und lassen nur ihre Inhalte scrollen. Kein Beispiel benötigt eigene CSS-Klassen oder Viewport-Berechnungen.' | goodT" [icon]="icon" tone="accent" /><good-heading-2>{{'Shell, Routenhost, Workspace' | goodT}}</good-heading-2><good-paragraph>{{'GoodAppShell übernimmt die Viewport-Höhe. GoodFillHostDirective verhindert, dass der Angular-Routenhost die Größenkette unterbricht. GoodWorkspace ordnet Header, Panels und Footer an. GoodScrollArea sowie Mail, Karte und Kalender übernehmen ihre jeweiligen Scrollbereiche.' | goodT}}</good-paragraph><good-code-block [code]="shellCode" language="html" title="app.html" /><good-code-block [code]="hostCode" language="typescript" title="routed-page.ts" /><good-code-block [code]="layoutCode" language="html" title="workspace.html" /><good-heading-2>{{'Eine Leiste. Mehr Arbeitsfläche.' | goodT}}</good-heading-2><good-paragraph>{{'GoodWorkspaceCommandbar verbindet mobile Bereichswahl, Suche und Filter, die wichtigste Aktion und ein Überlaufmenü. Suchfelder öffnen sich erst bei Bedarf im GoodModal. Aktive Bedingungen bleiben als Zähler sichtbar. Desktop-Panels bleiben gleichzeitig nutzbar. Die bisherigen Header und Actionbars bleiben verfügbar.' | goodT}}</good-paragraph><good-code-block [code]="commandbarCode" language="html" title="compact-workspace.html" /><good-heading-2>{{'Seitenpanel auf Desktop, Sheet auf Mobilgeräten' | goodT}}</good-heading-2><good-paragraph>{{'Ein WorkspacePane mit mobilePresentation="sheet" steht auf großen Bildschirmen neben Kalender oder Karte. Mobil öffnet es als modales Panel über der Hauptansicht. Die Hauptansicht behält ihre Größe und Scrollposition. Der bestehende GoodModal übernimmt Escape, Fokusfang und Fokusrückgabe. Planner und Navigation zeigen dieses Muster.' | goodT}}</good-paragraph><good-code-block [code]="sheetCode" language="html" title="responsive-panel.html" /><good-heading-2>{{'Sechs vollständige Anwendungsbeispiele' | goodT}}</good-heading-2><good-paragraph>{{'Die neuen Bausteine sind Bestandteil dieser Angular-Quellcode-Edition. Die bestehende npm-Veröffentlichung und die Penpot-Bibliothek wurden nicht verändert. Über das Code-Symbol in jedem Beispiel findest du den tatsächlichen Template- und TypeScript-Code.' | goodT}}</good-paragraph><good-example-grid [items]="examples" /></good-stack></good-section></good-main-view>`})
export class WorkspaceGuideComponent {
 readonly locale=inject(GoodLocaleService);

 readonly examples=examples;readonly icon=LucidePanelsTopLeft;
 readonly commandbarCode=`<good-workspace label="Postfach" navigation="commandbar" [(activePane)]="pane">
  <good-workspace-commandbar title="Mail" [primaryAction]="composeAction"
    [actions]="moreActions" (actionSelected)="onAction($event)"
    toolsLabel="Suche & Filter" [activeTools]="activeFilters()"
    (toolsReset)="resetFilters()">
    <good-stack goodWorkspaceTools>
      <good-input label="Suche" [showLabel]="true" [(value)]="query" />
    </good-stack>
  </good-workspace-commandbar>
  <good-workspace-body>
    <!-- GoodWorkspacePane mit value und label wie bisher -->
  </good-workspace-body>
</good-workspace>`;
 readonly sheetCode=`<good-workspace label="Navigation" navigation="commandbar" [(activePane)]="pane">
  <good-workspace-commandbar title="Navigation" [contextAction]="routeAction"
    [primaryAction]="startAction" (actionSelected)="onAction($event)">
    <good-button goodWorkspaceQuickActions [icon]="listIcon" [iconOnly]="true"
      ariaLabel="Routen öffnen" (click)="routes.open()" />
  </good-workspace-commandbar>
  <good-workspace-body>
    <good-workspace-pane #routes value="routes" label="Routen" size="list"
      mobilePresentation="sheet" sheetDoneLabel="Karte anzeigen">
      <good-scroll-area label="Routenoptionen">…</good-scroll-area>
    </good-workspace-pane>
    <good-workspace-pane value="map" label="Karte" size="main">
      <!-- Bestehende GoodUI-Karte -->
    </good-workspace-pane>
  </good-workspace-body>
</good-workspace>

<!-- Kalender mit externen Werkzeugen: -->
<good-calendar [showToolbar]="false" [showEmptyAllDay]="false"
  [fillHeight]="true" [(date)]="date" [(view)]="view" />`;
 readonly shellCode=`<good-app-shell brand="Workspace">
  <good-app-header />
  <router-outlet />
</good-app-shell>`;
 readonly hostCode=`@Component({
  standalone: true,
  hostDirectives: [GoodFillHostDirective],
  imports: [GoodWorkspaceComponent, GoodWorkspaceHeaderComponent,
    GoodWorkspaceBodyComponent, GoodWorkspacePaneComponent,
    GoodScrollAreaComponent],
  templateUrl: './workspace.html',
})
export class WorkspacePage {}`;
 readonly layoutCode=`<good-workspace label="Postfach" [(activePane)]="activePane">
  <good-workspace-header title="Dein Postfach." />
  <good-workspace-body>
    <good-workspace-pane value="list" label="Nachrichten" size="list">
      <good-scroll-area label="Nachrichtenliste">
        <!-- GoodUI-Komponenten für deine Liste -->
      </good-scroll-area>
    </good-workspace-pane>
    <good-workspace-pane value="main" label="Lesen" size="main">
      <good-scroll-area label="Nachrichteninhalt">
        <!-- GoodUI-Komponenten für deine Detailansicht -->
      </good-scroll-area>
    </good-workspace-pane>
  </good-workspace-body>
</good-workspace>`;
}
