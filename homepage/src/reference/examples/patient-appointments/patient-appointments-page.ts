import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal, viewChild } from '@angular/core';
import {
  GoodActionBarComponent, GoodActionBarGroup, GoodActionBarSelection, GoodActionGroupComponent, GoodBadgeComponent,
  GoodCodeBlockComponent, GoodHeading1Component, GoodMainViewComponent, GoodModalComponent, GoodModalHeaderComponent,
  GoodSummaryComponent, GoodTableCellDirective, GoodTableColumn, GoodTableComponent, GoodTablePagination,
  GoodTableRequest, GoodTableRowGroup,
} from '@cloudfrogger/goodui';
import { patientAppointmentsHtml, patientAppointmentsTs } from './source-code.generated';

interface Appointment { id: string; startsAt: string; service: string; duration: number; location: string; }
type DataMode = 'client' | 'pages' | 'cursor';
const initialRequest: GoodTableRequest = { pagination: { mode: 'client', pageIndex: 0, pageSize: 12 }, sorting: [], search: '' };

@Component({ selector: 'example-patient-appointments-page', standalone: true,
  imports: [GoodActionBarComponent, GoodActionGroupComponent, GoodBadgeComponent, GoodCodeBlockComponent,
    GoodHeading1Component, GoodMainViewComponent, GoodModalComponent, GoodModalHeaderComponent, GoodSummaryComponent,
    GoodTableCellDirective, GoodTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './patient-appointments-page.html',
})
export class PatientAppointmentsPageComponent {
  readonly table = viewChild.required(GoodTableComponent<Appointment>);
  readonly now = signal(Date.now());
  readonly sourceOpen = signal(false);
  readonly grouped = signal(true);
  readonly muted = signal(true);
  readonly emphasizeSelected = signal(false);
  readonly selectedId = signal<string | null>(null);
  readonly mode = signal<DataMode>('client');
  readonly serverRequest = signal<GoodTableRequest>(initialRequest);
  // Fictional appointments use relative times so the next visit stays meaningful.
  readonly appointments: readonly Appointment[] = Array.from({ length: 24 }, (_, index) => {
    const future = index % 4 === 1;
    const startsAt = new Date(this.now() + (future ? (index - 1) * 86400000 + 30 * 60000 : -(index + 1) * 86400000));
    return { id: `appointment-${index + 1}`, startsAt: startsAt.toISOString(),
      service: ['Consultation', 'Follow-up', 'Review'][index % 3], duration: index % 2 ? 45 : 30,
      location: index % 2 ? 'Room B' : 'Room A' };
  });
  readonly nextId = computed(() => [...this.appointments].filter(row => Date.parse(row.startsAt) >= this.now())
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0]?.id ?? null);
  readonly rowId = (row: Appointment) => row.id;
  readonly groupRow = (row: Appointment): GoodTableRowGroup => Date.parse(row.startsAt) >= this.now()
    ? { id: 'upcoming', label: 'Anstehend', order: 0 } : { id: 'past', label: 'Vergangen', order: 1 };
  readonly muteRow = (row: Appointment) => this.muted() && Date.parse(row.startsAt) < this.now();
  readonly emphasizeRow = (row: Appointment) => row.id === this.nextId() || (this.emphasizeSelected() && row.id === this.selectedId());
  readonly columns: GoodTableColumn<Appointment>[] = [
    { id: 'when', accessorFn: row => new Date(row.startsAt), header: 'Appointment', enableSorting: true, sortFn: 'datetime', meta: { noWrap: true } },
    { accessorKey: 'service', header: 'Service', enableSorting: true },
    { accessorKey: 'duration', header: 'Minutes', enableSorting: true, meta: { visibleFrom: 'sm', align: 'end' } },
    { accessorKey: 'location', header: 'Location', enableSorting: true, meta: { visibleFrom: 'md' } },
  ];
  // This mock API belongs to the application. Table never receives unloaded rows in server modes.
  readonly matching = computed(() => {
    const request = this.serverRequest(), query = request.search.toLowerCase();
    return this.appointments.filter(row => [row.service, row.location, row.startsAt].some(value => value.toLowerCase().includes(query)))
      .sort((a, b) => {
        for (const sort of request.sorting) {
          let order = sort.id === 'when' ? Date.parse(a.startsAt) - Date.parse(b.startsAt)
            : sort.id === 'duration' ? a.duration - b.duration
            : String(a[sort.id as 'service' | 'location']).localeCompare(String(b[sort.id as 'service' | 'location']));
          if (sort.desc) order *= -1;
          if (order) return order;
        }
        return 0;
      });
  });
  readonly offset = computed(() => this.mode() === 'cursor'
    ? Number(this.serverRequest().pagination.cursor?.replace('offset:', '') ?? 0)
    : this.serverRequest().pagination.pageIndex * this.serverRequest().pagination.pageSize);
  readonly rows = computed(() => this.mode() === 'client' ? this.appointments
    : this.matching().slice(this.offset(), this.offset() + this.serverRequest().pagination.pageSize));
  readonly pagination = computed<GoodTablePagination>(() => {
    const pageSize = this.mode() === 'client' ? 12 : this.serverRequest().pagination.pageSize;
    const common = { pageSize, pageSizeOptions: [6, 12, 24] };
    return this.mode() === 'client' ? { mode: 'client', ...common }
      : this.mode() === 'pages' ? { mode: 'pages', ...common, totalRows: this.matching().length }
      : { mode: 'cursor', ...common, hasNextPage: this.offset() + pageSize < this.matching().length,
        nextCursor: `offset:${this.offset() + pageSize}` };
  });
  readonly description = computed(() => `Patient appointment example · ${this.mode() === 'client' ? 'Client pages' : this.mode() === 'pages' ? 'Supplied pages' : 'Supplied cursors'} · ${this.rows().length} supplied records. Date classification and the next badge belong to this application.`);
  readonly commands = computed<readonly GoodActionBarGroup[]>(() => [{ id: 'appointments', label: 'Appointment list', commands: [
    { id: 'source', label: 'View source', priority: 'important', variant: 'outline' },
    { id: 'group', label: this.grouped() ? 'Ungroup rows' : 'Group rows', priority: 'overflow' },
    { id: 'mute', label: this.muted() ? 'Use normal past text' : 'Mute past appointments', priority: 'overflow' },
    { id: 'emphasize', label: this.emphasizeSelected() ? 'Emphasize next only' : 'Also emphasize selected', priority: 'overflow' },
    { id: 'client', label: 'Use client pages', priority: 'overflow' },
    { id: 'pages', label: 'Use supplied pages', priority: 'overflow' },
    { id: 'cursor', label: 'Use supplied cursors', priority: 'overflow' },
  ] }]);
  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 60000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
  runCommand(event: GoodActionBarSelection): void {
    const id = event.commandId;
    if (id === 'source') this.sourceOpen.set(true);
    else if (id === 'group') this.grouped.update(value => !value);
    else if (id === 'mute') this.muted.update(value => !value);
    else if (id === 'emphasize') this.emphasizeSelected.update(value => !value);
    else if (id === 'client' || id === 'pages' || id === 'cursor') {
      this.mode.set(id); this.serverRequest.set(initialRequest); this.table().reset();
    }
  }
  onRequest(request: GoodTableRequest): void { this.serverRequest.set(request); }
  formatDate(value: string): string { return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
  readonly htmlSource = patientAppointmentsHtml;
  readonly typescriptSource = patientAppointmentsTs;
}
