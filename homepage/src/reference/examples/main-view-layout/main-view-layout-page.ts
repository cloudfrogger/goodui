import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  GoodActionBarComponent, GoodActionBarGroup, GoodCodeBlockComponent, GoodMainViewComponent,
  GoodMainViewLayout, GoodModalComponent, GoodModalHeaderComponent, GoodSelectComponent,
  GoodSelectOption, GoodSelectValue, GoodTableColumn, GoodTableComponent,
} from '@cloudfrogger/goodui';
import { mainViewLayoutHtml, mainViewLayoutTs } from './source-code.generated';

@Component({ selector: 'example-main-view-layout-page', standalone: true,
  imports: [GoodActionBarComponent, GoodCodeBlockComponent, GoodMainViewComponent, GoodModalComponent,
    GoodModalHeaderComponent, GoodSelectComponent, GoodTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './main-view-layout-page.html',
})
export class MainViewLayoutPageComponent {
  readonly choice = signal('fillpadded');
  readonly layout = computed<GoodMainViewLayout>(() => this.choice() === 'fillpadded-none' ? 'fillpadded' : this.choice() as GoodMainViewLayout);
  readonly padding = computed(() => this.choice() === 'fillpadded-none' ? 'none' as const : 'auto' as const);
  readonly sourceOpen = signal(false);
  readonly options: readonly GoodSelectOption[] = [
    { value: 'fillpadded', label: 'Fill padded (default)' }, { value: 'fill', label: 'Fill' },
    { value: 'page', label: 'Page' }, { value: 'fillpadded-none', label: 'Fill padded, no padding' },
  ];
  readonly actions: readonly GoodActionBarGroup[] = [{ id: 'layout', label: 'Layout preview', commands: [
    { id: 'source', label: 'View source', priority: 'important', variant: 'outline' },
  ] }];
  readonly rows = Array.from({ length: 60 }, (_, i) => ({ id: `record-${i + 1}`, name: `Record ${i + 1}`, category: i % 2 ? 'Shared' : 'Personal' }));
  readonly columns: GoodTableColumn<(typeof this.rows)[number]>[] = [
    { accessorKey: 'name', header: 'Record' }, { accessorKey: 'category', header: 'Category', meta: { visibleFrom: 'sm' } },
  ];
  choose(value: GoodSelectValue): void {
    if (typeof value === 'string' && this.options.some(option => option.value === value)) this.choice.set(value);
  }
  readonly htmlSource = mainViewLayoutHtml;
  readonly typescriptSource = mainViewLayoutTs;
}
