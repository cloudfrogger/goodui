import { GoodTranslatePipe } from '@cloudfrogger/goodui';
import { Component, inject } from '@angular/core';
import { GoodMainViewComponent,GoodHeading1Component,GoodParagraphComponent,GoodGroupComponent,GoodStackComponent,GoodSelectLocaleComponent,GoodCodeBlockComponent,GoodLocaleService } from '@cloudfrogger/goodui';
@Component({selector:'studio-locale-guide',standalone:true,imports:[GoodTranslatePipe,GoodMainViewComponent,GoodHeading1Component,GoodParagraphComponent,GoodGroupComponent,GoodStackComponent,GoodSelectLocaleComponent,GoodCodeBlockComponent],template:`
<good-main-view layout="page"><good-heading-1>{{'Sprache & Region' | goodT}}</good-heading-1><good-paragraph>{{'Sprachen verwenden Eigennamen ohne Flaggen. Locales kombinieren Sprache und Region; die Flagge steht für das Land.' | goodT}}</good-paragraph><good-stack gap="large">
<good-group [title]="'Sprachmodus' | goodT" appearance="plain"><good-select-locale mode="language" [value]="locale.languageSelection()" (valueChange)="$event && locale.setLanguage($event)" /></good-group>
<good-group [title]="'Locale-Modus' | goodT" appearance="plain"><good-select-locale mode="locale" [value]="locale.locale()" (valueChange)="$event && locale.setLocale($event)" /></good-group>
<good-code-block [code]="example" language="html" title="Angular" />
</good-stack></good-main-view>`})
export class LocaleGuideComponent {readonly locale=inject(GoodLocaleService);readonly example=`<good-select-locale mode="language" [(value)]="language" />\n<good-select-locale mode="locale" [(value)]="locale" />\n<!-- Unterstützt auch formControlName. -->`;}
