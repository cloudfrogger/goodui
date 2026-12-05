import { GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { Component, inject } from '@angular/core';
import { GoodMainViewComponent, GoodHeading1Component, GoodSummaryComponent, GoodSectionComponent, GoodHeading2Component, GoodParagraphComponent, GoodCodeBlockComponent, GoodStackComponent, GoodThemePickerComponent, GoodThemeRegistry } from '@cloudfrogger/goodui';
import { WorkspaceStore } from './workspace.store';

@Component({selector:'studio-theme-guide',standalone:true,
  imports:[GoodTranslatePipe,GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodSectionComponent,GoodHeading2Component,GoodParagraphComponent,GoodCodeBlockComponent,GoodStackComponent,GoodThemePickerComponent],
  template:`<good-main-view layout="page"><good-heading-1>{{'Themes als Baustein.' | goodT}}</good-heading-1><good-summary>{{'Das äußerste GoodUI-Element steuert die Farbpalette. Themen sind zentral registrierte Daten.' | goodT}}</good-summary><good-section><good-stack gap="large">
    <good-heading-2>{{'Ein Theme für den gesamten Arbeitsbereich' | goodT}}</good-heading-2><good-paragraph>{{'GoodTheme setzt die gemeinsamen Tokens auf Dokumentebene, damit auch Dialoge und Overlays dieselbe Palette erhalten. Verwende genau eine äußere Theme-Wurzel pro Dokument. Der bestehende GoodThemeService steuert weiterhin Hell, Dunkel und System.' | goodT}}</good-paragraph>
    <good-code-block [code]="rootCode" language="html" title="app.html" />
    <good-heading-2>{{'Die Auswahl entsteht aus der Registry' | goodT}}</good-heading-2><good-paragraph>{{'Neue Themes erscheinen automatisch in GoodThemePicker. Die Auswahl wird in dieser Demo im Browser gespeichert. Ein unbekannter Theme-Name fällt auf Carbon zurück.' | goodT}}</good-paragraph>
    <good-theme-picker [label]="'Theme ausprobieren' | goodT" [value]="registry.resolve(store.themeId()).id" (valueChange)="store.themeId.set($event)" />
    <good-heading-2>{{'Ein eigenes Theme ergänzen' | goodT}}</good-heading-2><good-paragraph>{{'Registriere vollständige helle und dunkle Paletten über provideGoodThemes. Jede besitzt neutrale Flächen und drei Akzentrollen mit Farbe, lesbarem Text, weicher Fläche und Text auf der Vollfarbe. Verwende sechsstellige Hex-Farben. Namen und IDs müssen eindeutig sein.' | goodT}}</good-paragraph>
    <good-code-block [code]="registrationCode" language="typescript" title="app.config.ts" />
    <good-heading-2>{{'Bei Bedarf zur Laufzeit registrieren' | goodT}}</good-heading-2><good-code-block [code]="runtimeCode" language="typescript" title="theme-registration.ts" />
  </good-stack></good-section></good-main-view>`})
export class ThemeGuideComponent {
 readonly locale=inject(GoodLocaleService);

  readonly store=inject(WorkspaceStore);
  readonly registry=inject(GoodThemeRegistry);
  readonly rootCode=`<good-theme [theme]="selectedTheme">
  <good-app-shell brand="Meine App">
    <good-app-header />
    <router-outlet />
  </good-app-shell>
</good-theme>

<!-- Optional explizit: mode="light", "dark" oder "system" -->
<!-- Ohne mode folgt GoodTheme dem vorhandenen GoodThemeService. -->`;
  readonly registrationCode=`import { provideGoodUI, provideGoodThemes,
  GOOD_THEME_PRESETS, GoodThemeDefinition } from '@cloudfrogger/goodui';

const base = GOOD_THEME_PRESETS[0];
export const brandTheme: GoodThemeDefinition = {
  ...base, id: 'brand', name: 'Meine Marke', description: 'Unser eigenes Theme.',
  dark: { ...base.dark, primary: {
    ...base.dark.primary, name: 'Brand Blue',
    color: '#91baff', ink: '#adcfff', soft: '#203552',
    hover: '#b2d0ff', onColor: '#11243b',
  } },
};

export const appConfig = {
  providers: [provideGoodUI(), provideGoodThemes([brandTheme])],
};
// Danach ist <good-theme theme="brand"> verfügbar.
// Zusätzliche Registry-Einträge erscheinen automatisch im Picker.`;
  readonly runtimeCode=`const registry = inject(GoodThemeRegistry);
registry.register(brandTheme);
// Auswahl und Root reagieren auf die aktualisierte Registry.
// Bereits registrierte IDs werden mit einem Fehler abgelehnt.`;
}
