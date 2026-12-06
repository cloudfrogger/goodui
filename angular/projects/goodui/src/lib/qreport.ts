import { NgTemplateOutlet, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  LucideDynamicIcon,
  LucideType,
  LucideImage,
  LucideSquare,
  LucideBarcode,
  LucideQrCode,
  LucideCode2,
  LucideUndo2,
  LucideRedo2,
  LucideDownload,
  LucideUpload,
  LucideSlidersHorizontal,
  LucidePlus,
  LucideTrash2,
  LucideCopy,
  LucidePanelLeft,
  LucideArrowUp,
  LucideArrowDown,
  LucideX,
} from "@lucide/angular";
import { GoodSelectLocaleComponent } from "./select-locale";
import { GoodButtonComponent } from "./button";
import { GoodModalComponent, GoodModalHeaderComponent } from "./modal";
import { GoodTranslatePipe, GoodLocaleService } from "./locale";
import {
  GoodQReportDocument,
  GoodQUnit,
  GOOD_QREPORT_PAPER_FORMATS,
  goodQFromMillimetres,
  goodQToMillimetres,
  GoodQJsonSchema,
  GoodQRecord,
  GoodQDataSource,
  GoodQBand,
  GoodQBandKind,
  GoodQObject,
  GoodQObjectKind,
  GoodQField,
  GoodQValue,
  GOOD_QREPORT_BANDS,
  GOOD_QREPORT_OBJECTS,
  GOOD_QREPORT_PX_PER_MM,
  goodQNewReport,
  goodQObject,
  goodQId,
  goodQOrderedBands,
} from "./qreport-model";
import {
  GOOD_QREPORT_SCHEMA,
  GoodQReportValidationError,
  goodQFields,
  goodQFieldToken,
  goodQInferSchema,
  goodQParseReport,
  goodQSerializeReport,
  goodQValidateReport,
} from "./qreport-data";
import {
  GoodQReportHistory,
  GoodQReportCommand,
  goodQPreview,
  goodQSvgSource,
} from "./qreport-engine";
import { GoodQReportItemView } from "./qreport-view";
interface Gesture {
  pointer: number;
  type: "move" | "resize" | "band";
  target: HTMLElement;
  startX: number;
  startY: number;
  object?: GoodQObject;
  band: GoodQBand;
  handle: string;
}
interface DragDraft {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
/** An immutable, command-driven band report designer. Runtime records remain owned by the application. */
@Component({
  selector: "good-qreport",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    GoodButtonComponent,
    GoodModalComponent,
    GoodModalHeaderComponent,
    GoodTranslatePipe,
    GoodQReportItemView,
    GoodSelectLocaleComponent,
    LucideDynamicIcon,
  ],
  host: { class: "good-qreport", "(keydown)": "key($event)" },
  templateUrl: "./qreport.html",
})
export class GoodQReportComponent {
  readonly report = model<GoodQReportDocument>(goodQNewReport());
  readonly sampleData = input<readonly GoodQRecord[]>([]);
  readonly dataSchema = input<GoodQJsonSchema | null>(null);
  readonly dataSources = input<readonly GoodQDataSource[]>([]);
  readonly readonly = input(false);
  readonly allowRemoteAssets = input(false);
  readonly maxPreviewPages = input(100);
  readonly maxPreviewRows = input(1000);
  readonly mode = model<"design" | "preview">("design");
  readonly commandExecuted = output<GoodQReportCommand>();
  readonly historyChange = output<{ canUndo: boolean; canRedo: boolean }>();
  readonly reportError = output<string>();
  readonly locale = inject(GoodLocaleService);
  private readonly changes = inject(ChangeDetectorRef);
  private pan: { id: number; x: number; y: number } | null = null;
  private readonly touches = new Map<number, { x: number; y: number }>();
  private touchPan = false;
  private safariZoom: number | null = null;
  private navigationCleanup?: () => void;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroy = inject(DestroyRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly history = new GoodQReportHistory(this.report());
  private readonly revision = signal(0);
  private gesture: Gesture | null = null;
  private readonly urls = new Map<string, ReturnType<typeof setTimeout>>();
  private frame = 0;
  private observer?: ResizeObserver;
  readonly canvas = viewChild<ElementRef<HTMLElement>>("canvas");
  readonly paper = viewChild<ElementRef<HTMLElement>>("paper");
  readonly textEditor =
    viewChild<ElementRef<HTMLTextAreaElement>>("textEditor");
  readonly icons = {
    undo: LucideUndo2,
    redo: LucideRedo2,
    download: LucideDownload,
    upload: LucideUpload,
    properties: LucideSlidersHorizontal,
    add: LucidePlus,
    remove: LucideTrash2,
    copy: LucideCopy,
    navigation: LucidePanelLeft,
    up: LucideArrowUp,
    down: LucideArrowDown,
    close: LucideX,
  };
  readonly tools = GOOD_QREPORT_OBJECTS.map((kind) => ({
    kind,
    icon: {
      text: LucideType,
      image: LucideImage,
      shape: LucideSquare,
      barcode: LucideBarcode,
      qrcode: LucideQrCode,
      svg: LucideCode2,
    }[kind],
  }));
  readonly bandKinds = GOOD_QREPORT_BANDS;
  readonly mm = GOOD_QREPORT_PX_PER_MM;
  readonly zoom = signal(0.65);
  readonly fitMode = signal(true);
  readonly showGrid = signal(true);
  readonly propertiesOpen = signal(false);
  readonly navigationOpen = signal(false);
  readonly wide = signal(this.browser && window.innerWidth >= 1280);
  readonly selectedId = signal("");
  readonly selectedBandId = signal("");
  readonly draft = signal<DragDraft | null>(null);
  readonly bandDraft = signal<{ id: string; height: number } | null>(null);
  readonly error = signal("");
  readonly announcement = signal("");
  readonly editingId = signal("");
  readonly editText = signal("");
  readonly floating = signal({ left: 0, top: 0 });
  readonly doc = computed(() => {
    const r = this.report();
    const sources = r.sources.map((s) => {
      const override = this.dataSources().find((x) => x.id === s.id),
        explicit = s.id === r.rootSourceId ? this.dataSchema() : null;
      const data =
        override?.data ?? (s.id === r.rootSourceId ? this.sampleData() : []);
      return {
        ...s,
        name: override?.name ?? s.name,
        schema:
          explicit ??
          override?.schema ??
          (this.isEmptySchema(s.schema) && data.length
            ? goodQInferSchema(data)
            : s.schema),
      };
    });
    return { ...r, sources };
  });
  readonly bands = computed(() => {
    try {
      return goodQOrderedBands(this.report());
    } catch {
      return [];
    }
  });
  readonly bandPositions = computed(() => {
    let y = this.report().page.marginTop;
    return this.bands().map((b) => {
      const item = {
        band: b,
        y:
          b.kind === "pageFooter"
            ? this.report().page.height -
              this.report().page.marginBottom -
              b.height
            : y,
        height:
          this.bandDraft()?.id === b.id ? this.bandDraft()!.height : b.height,
      };
      if (b.kind !== "pageFooter") y += item.height;
      return item;
    });
  });
  readonly printableWidth = computed(
    () =>
      this.report().page.width -
      this.report().page.marginLeft -
      this.report().page.marginRight,
  );
  readonly selected = computed(
    () =>
      this.report()
        .bands.flatMap((b) => b.objects)
        .find((o) => o.id === this.selectedId()) ?? null,
  );
  readonly selectedBand = computed(
    () =>
      this.report().bands.find((b) => b.id === this.selectedBandId()) ??
      this.bands()[0],
  );
  readonly owner = computed(
    () =>
      this.report().bands.find((b) =>
        b.objects.some((o) => o.id === this.selectedId()),
      ) ?? this.selectedBand(),
  );
  readonly fields = computed(() =>
    this.doc().sources.flatMap((s) => goodQFields(s)),
  );
  readonly samples = computed(() =>
    Object.fromEntries(
      this.doc().sources.map((s) => [
        s.id,
        this.dataSources().find((x) => x.id === s.id)?.data ??
          (s.id === this.doc().rootSourceId ? this.sampleData() : []),
      ]),
    ),
  );
  readonly preview = computed(() =>
    this.mode() === "preview"
      ? goodQPreview(
          this.doc(),
          this.samples(),
          this.maxPreviewPages(),
          this.maxPreviewRows(),
        )
      : { pages: [], issues: [], rows: 0, truncated: false },
  );
  readonly issues = computed(() => goodQValidateReport(this.doc()));
  readonly canUndo = computed(() => {
    this.revision();
    return this.history.canUndo;
  });
  readonly canRedo = computed(() => {
    this.revision();
    return this.history.canRedo;
  });
  readonly unit = computed(() => this.report().page.unit ?? "mm");
  readonly unitStep = computed(() => (this.unit() === "mm" ? 0.1 : 0.01));
  readonly paperFormats = GOOD_QREPORT_PAPER_FORMATS;
  measure(mm: number): number {
    return Number(goodQFromMillimetres(mm, this.unit()).toFixed(6));
  }
  private inputMillimetres(event: Event): number {
    return Number(
      goodQToMillimetres(this.number(event), this.unit()).toFixed(6),
    );
  }
  private ticks(length: number) {
    const inch = this.unit() === "in",
      step = inch ? 25.4 / 16 : 1,
      major = inch ? 16 : 10;
    return Array.from({ length: Math.floor(length / step) + 1 }, (_, i) => ({
      position: i * step,
      major: i % major === 0,
      medium: i % (major / 2) === 0,
      label: Number(goodQFromMillimetres(i * step, this.unit()).toFixed(3)),
    }));
  }
  readonly rulerX = computed(() => this.ticks(this.report().page.width));
  readonly rulerY = computed(() => this.ticks(this.report().page.height));
  readonly pageWidth = computed(
    () => this.report().page.width * this.mm * this.zoom(),
  );
  readonly pageHeight = computed(
    () => this.report().page.height * this.mm * this.zoom(),
  );
  readonly selectionBox = computed(() => {
    const object = this.selected(),
      owner = this.owner();
    if (!object || !owner) return null;
    const p = this.bandPositions().find((p) => p.band.id === owner.id);
    if (!p) return null;
    const v = this.visual(object);
    return { ...v, x: v.x + this.report().page.marginLeft, y: v.y + p.y };
  });
  readonly handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
  constructor() {
    effect(() => {
      const r = this.report();
      const effective = this.doc();
      const contractChanged =
        JSON.stringify(r.sources) !== JSON.stringify(effective.sources);
      untracked(() => {
        if (r !== this.history.document || contractChanged) {
          try {
            this.cancelNavigation();
            this.cancelGesture();
            this.history.reset(contractChanged ? effective : r);
            if (contractChanged) this.report.set(this.history.document);
            this.revision.update((n) => n + 1);
            this.selectedId.set("");
            this.selectedBandId.set(r.firstBandId);
            this.error.set("");
          } catch (error) {
            this.fail(error);
            if (r !== this.history.document)
              this.report.set(this.history.document);
          }
        }
      });
    });
    effect(() => {
      const element = this.canvas()?.nativeElement;
      if (element && this.browser && !this.observer) {
        this.observer = new ResizeObserver(() => {
          if (this.fitMode()) this.fit();
          this.updateFloating();
        });
        this.observer.observe(element);
        this.navigationCleanup = this.bindNavigation(element);
      }
    });
    if (this.browser) {
      const media = window.matchMedia("(min-width:1280px)"),
        change = () => {
          this.wide.set(media.matches);
          if (media.matches) this.propertiesOpen.set(false);
        };
      media.addEventListener("change", change);
      this.destroy.onDestroy(() => media.removeEventListener("change", change));
    }
    this.destroy.onDestroy(() => {
      this.cancelGesture();
      this.navigationCleanup?.();
      this.observer?.disconnect();
      if (this.frame) cancelAnimationFrame(this.frame);
      for (const [url, timer] of this.urls) {
        clearTimeout(timer);
        URL.revokeObjectURL(url);
      }
      this.urls.clear();
    });
  }
  private isEmptySchema(schema: GoodQJsonSchema) {
    return (
      typeof schema === "object" &&
      (Object.keys(schema).length === 0 ||
        (schema["type"] === "array" &&
          typeof schema["items"] === "object" &&
          schema["items"] !== null &&
          Object.keys(
            (schema["items"] as Record<string, unknown>)["properties"] ?? {},
          ).length === 0))
    );
  }
  label(kind: string): string {
    return (
      (
        {
          title: "Title",
          pageHeader: "Page header",
          pageFooter: "Page footer",
          groupHeader: "Group header",
          groupFooter: "Group footer",
          detail: "Detail",
          subdetail: "Subdetail",
          text: "Text",
          image: "Image",
          shape: "Shape",
          barcode: "Barcode",
          qrcode: "QR code",
          svg: "SVG",
        } as Record<string, string>
      )[kind] ?? kind
    );
  }
  pageLabel(key: string): string {
    return (
      (
        {
          width: "Width",
          height: "Height",
          marginTop: "Top margin",
          marginRight: "Right margin",
          marginBottom: "Bottom margin",
          marginLeft: "Left margin",
        } as Record<string, string>
      )[key] ?? key
    );
  }
  text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
  number(event: Event): number {
    return Number(this.text(event));
  }
  checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }
  visual(o: GoodQObject): GoodQObject {
    const d = this.draft();
    return d?.id === o.id ? { ...o, ...d } : o;
  }
  selectBand(id: string) {
    this.finishText();
    this.selectedId.set("");
    this.selectedBandId.set(id);
  }
  selectObject(o: GoodQObject, band: GoodQBand) {
    if (this.editingId() && this.editingId() !== o.id) this.finishText();
    this.selectedId.set(o.id);
    this.selectedBandId.set(
      this.report().bands.find((b) => b.objects.some((v) => v.id === o.id))
        ?.id ?? band.id,
    );
    this.updateFloating();
  }
  private sync() {
    this.report.set(this.history.document);
    this.revision.update((n) => n + 1);
    this.historyChange.emit({
      canUndo: this.history.canUndo,
      canRedo: this.history.canRedo,
    });
    if (
      !this.report().bands.some((b) =>
        b.objects.some((o) => o.id === this.selectedId()),
      )
    )
      this.selectedId.set("");
    if (!this.report().bands.some((b) => b.id === this.selectedBandId()))
      this.selectedBandId.set(this.report().firstBandId);
    this.updateFloating();
  }
  dispatch(command: GoodQReportCommand) {
    if (this.readonly()) return;
    try {
      if (this.history.execute(command)) {
        this.sync();
        this.commandExecuted.emit(command);
        this.error.set("");
        this.announcement.set(this.locale.t("Report updated."));
      }
    } catch (error) {
      this.fail(error);
    }
  }
  undo() {
    if (this.readonly()) return;
    this.finishText();
    this.cancelGesture();
    this.history.undo();
    this.sync();
    this.announcement.set(this.locale.t("Change undone."));
  }
  redo() {
    if (this.readonly()) return;
    this.cancelGesture();
    this.history.redo();
    this.sync();
    this.announcement.set(this.locale.t("Change redone."));
  }
  private fail(error: unknown) {
    const message =
      error instanceof SyntaxError
        ? "Invalid report JSON."
        : error instanceof Error
          ? error.message
          : String(error);
    this.error.set(
      this.locale.t(message) +
        (error instanceof GoodQReportValidationError
          ? " · " + error.issues[0].path
          : ""),
    );
    this.reportError.emit(message);
  }
  setMode(mode: "design" | "preview") {
    this.finishText();
    this.cancelGesture();
    this.cancelNavigation();
    this.mode.set(mode);
    this.propertiesOpen.set(false);
  }
  fit() {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) return;
    const gutter = this.mode() === "design" ? 130 : 48;
    const available = canvas.clientWidth - gutter;
    this.zoom.set(
      Math.min(
        1,
        Math.max(
          0.25,
          Math.floor((available / (this.report().page.width * this.mm)) * 100) /
            100,
        ),
      ),
    );
    this.fitMode.set(true);
  }
  zoomValue(): string {
    return [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].includes(this.zoom())
      ? String(this.zoom())
      : "custom";
  }
  setZoom(value: number) {
    if (!Number.isFinite(value)) return;
    this.fitMode.set(false);
    this.zoom.set(Math.max(0.25, Math.min(2, value)));
    this.updateFloating();
  }
  /** View navigation never mutates the report or command history. */
  private bindNavigation(canvas: HTMLElement): () => void {
    const listeners: (() => void)[] = [];
    const on = (
      name: string,
      handler: EventListener,
      options: AddEventListenerOptions = {},
    ) => {
      canvas.addEventListener(name, handler, options);
      listeners.push(() => canvas.removeEventListener(name, handler, options));
    };
    on(
      "wheel",
      ((event: WheelEvent) => {
        if (
          (event.target as Element).closest(
            'input,textarea,select,[contenteditable="true"]',
          )
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        if (this.safariZoom !== null || this.touches.size >= 2) return;
        this.cancelGesture();
        const delta =
          (event.deltaY || event.deltaX) *
          (event.deltaMode === 1
            ? 16
            : event.deltaMode === 2
              ? canvas.clientHeight
              : 1);
        this.zoomAt(
          this.zoom() * Math.exp(-Math.max(-600, Math.min(600, delta)) * 0.002),
          event.clientX,
          event.clientY,
        );
      }) as EventListener,
      { passive: false },
    );
    on(
      "pointerdown",
      ((event: PointerEvent) => {
        if (event.pointerType === "touch") {
          if (
            (event.target as Element).closest(
              'input,textarea,select,[contenteditable="true"]',
            )
          )
            return;
          this.touches.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
          });
          if (this.touches.size >= 2) {
            this.cancelGesture();
            this.touchPan = true;
            for (const id of this.touches.keys()) canvas.setPointerCapture(id);
          } else {
            this.touchPan = !(event.target as Element).closest("button");
            if (this.touchPan) canvas.setPointerCapture(event.pointerId);
          }
          if (this.touchPan) {
            event.preventDefault();
            event.stopPropagation();
          }
        } else if (event.button === 1) {
          event.preventDefault();
          event.stopPropagation();
          this.cancelGesture();
          this.pan = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          };
          canvas.setPointerCapture(event.pointerId);
          canvas.focus({ preventScroll: true });
          canvas.dataset["panning"] = "true";
        }
      }) as EventListener,
      { capture: true, passive: false },
    );
    on(
      "pointermove",
      ((event: PointerEvent) => {
        if (this.pan?.id === event.pointerId) {
          event.preventDefault();
          event.stopPropagation();
          canvas.scrollBy(
            this.pan.x - event.clientX,
            this.pan.y - event.clientY,
          );
          this.pan = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          };
          return;
        }
        const previous = this.touches.get(event.pointerId);
        if (!previous) return;
        const before = [...this.touches.values()];
        this.touches.set(event.pointerId, {
          x: event.clientX,
          y: event.clientY,
        });
        if (this.touches.size >= 2) {
          event.preventDefault();
          event.stopPropagation();
          const after = [...this.touches.values()],
            a = before[0],
            b = before[1],
            c = after[0],
            d = after[1];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > 1)
            this.zoomAt(
              (this.zoom() * Math.hypot(c.x - d.x, c.y - d.y)) / distance,
              (a.x + b.x) / 2,
              (a.y + b.y) / 2,
              (c.x + d.x) / 2,
              (c.y + d.y) / 2,
            );
        } else if (this.touchPan) {
          event.preventDefault();
          event.stopPropagation();
          canvas.scrollBy(
            previous.x - event.clientX,
            previous.y - event.clientY,
          );
        }
      }) as EventListener,
      { capture: true, passive: false },
    );
    const end = (event: PointerEvent) => {
      const navigating =
        this.pan?.id === event.pointerId ||
        (this.touches.has(event.pointerId) && this.touchPan);
      if (this.pan?.id === event.pointerId) {
        this.pan = null;
        delete canvas.dataset["panning"];
      }
      this.touches.delete(event.pointerId);
      if (!this.touches.size) this.touchPan = false;
      if (navigating) {
        event.preventDefault();
        event.stopPropagation();
        if (canvas.hasPointerCapture(event.pointerId))
          canvas.releasePointerCapture(event.pointerId);
      }
    };
    on("pointerup", end as EventListener, { capture: true });
    on("pointercancel", end as EventListener, { capture: true });
    on("lostpointercapture", ((event: PointerEvent) => {
      if (event.target === canvas) end(event);
    }) as EventListener);
    on("auxclick", ((event: MouseEvent) => {
      if (event.button === 1) {
        event.preventDefault();
        event.stopPropagation();
      }
    }) as EventListener);
    const gesture = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.type === "gestureend") {
        this.safariZoom = null;
        return;
      }
      if (this.touches.size >= 2) return;
      const g = event as Event & {
        scale?: number;
        clientX?: number;
        clientY?: number;
      };

      if (event.type === "gesturestart") {
        this.cancelGesture();
        this.safariZoom = this.zoom();
        return;
      }
      if (this.safariZoom !== null && Number.isFinite(g.scale)) {
        const box = canvas.getBoundingClientRect();
        this.zoomAt(
          this.safariZoom * g.scale!,
          g.clientX ?? box.left + box.width / 2,
          g.clientY ?? box.top + box.height / 2,
        );
      }
    };
    for (const name of ["gesturestart", "gesturechange", "gestureend"])
      on(name, gesture, { passive: false });
    const blur = () => this.cancelNavigation();
    window.addEventListener("blur", blur);
    return () => {
      this.cancelNavigation();
      listeners.forEach((dispose) => dispose());
      window.removeEventListener("blur", blur);
    };
  }
  private cancelNavigation() {
    const canvas = this.canvas()?.nativeElement;
    const ids = [...this.touches.keys(), ...(this.pan ? [this.pan.id] : [])];
    this.pan = null;
    this.touches.clear();
    this.touchPan = false;
    this.safariZoom = null;
    if (canvas) {
      delete canvas.dataset["panning"];
      for (const id of ids)
        if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
  }
  private zoomAt(
    value: number,
    x: number,
    y: number,
    destinationX = x,
    destinationY = y,
  ) {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas || !Number.isFinite(value)) return;
    const pages = [
      ...canvas.querySelectorAll<HTMLElement>(".good-qreport-paper"),
    ];
    const paper =
      pages.find((page) => {
        const r = page.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      }) ?? pages[0];
    if (!paper) return;
    const before = paper.getBoundingClientRect(),
      old = this.zoom();
    const localX = (x - before.left) / old,
      localY = (y - before.top) / old;
    this.setZoom(value);
    this.changes.detectChanges();
    const after = paper.getBoundingClientRect();
    canvas.scrollBy(
      after.left + localX * this.zoom() - destinationX,
      after.top + localY * this.zoom() - destinationY,
    );
    this.updateFloating();
  }
  updateFloating() {
    if (!this.browser) return;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      const el = this.host.nativeElement.querySelector<HTMLElement>(
        '[data-q-object="' + this.selectedId() + '"]',
      );
      if (el) {
        const b = el.getBoundingClientRect();
        this.floating.set({
          left: Math.max(8, Math.min(window.innerWidth - 48, b.right + 5)),
          top: Math.max(60, Math.min(window.innerHeight - 110, b.top - 8)),
        });
      }
    });
  }
  add(kind: GoodQObjectKind, x = 5, y = 3, bandId = this.selectedBand()?.id) {
    if (this.mode() !== "design" || !bandId) return;
    const band = this.report().bands.find((b) => b.id === bandId)!;
    const o = goodQObject(kind);
    const width = Math.min(o.width, this.printableWidth()),
      height = Math.min(o.height, band.height);
    const object = {
      ...o,
      width,
      height,
      x: this.snap(Math.max(0, Math.min(this.printableWidth() - width, x))),
      y: this.snap(Math.max(0, Math.min(band.height - height, y))),
    };
    this.dispatch({ type: "insert-object", bandId, object });
    if (
      this.report().bands.some((b) => b.objects.some((v) => v.id === object.id))
    )
      this.selectObject(object, band);
  }
  dragTool(event: DragEvent, kind: GoodQObjectKind) {
    if (this.readonly()) return;
    event.dataTransfer?.setData(
      "application/x-goodui-qreport",
      JSON.stringify({ kind }),
    );
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "copy";
  }
  dragField(event: DragEvent, field: GoodQField) {
    event.dataTransfer?.setData(
      "application/x-goodui-qreport",
      JSON.stringify({ field }),
    );
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "copy";
  }
  dragOver(event: DragEvent) {
    if (
      this.mode() === "design" &&
      !this.readonly() &&
      event.dataTransfer?.types.includes("application/x-goodui-qreport")
    )
      event.preventDefault();
  }
  drop(event: DragEvent) {
    event.preventDefault();
    if (this.mode() !== "design" || this.readonly()) return;
    const raw = event.dataTransfer?.getData("application/x-goodui-qreport");
    if (!raw || raw.length > 2000) return;
    try {
      const data = JSON.parse(raw) as {
        kind?: GoodQObjectKind;
        field?: GoodQField;
      };
      const position = this.paperPosition(event.clientX, event.clientY),
        band = this.bandAt(position.y);
      if (!band) return;
      if (data.kind && GOOD_QREPORT_OBJECTS.includes(data.kind))
        this.add(
          data.kind,
          position.x - this.report().page.marginLeft,
          position.y - band.y,
          band.band.id,
        );
      else if (data.field) {
        const field = this.fields().find(
          (f) =>
            f.sourceId === data.field!.sourceId && f.path === data.field!.path,
        );
        if (field)
          this.insertField(
            field,
            band.band.id,
            position.x - this.report().page.marginLeft,
            position.y - band.y,
          );
      }
    } catch {
      this.fail(Error("Invalid dragged item."));
    }
  }
  insertField(
    field: GoodQField,
    bandId = this.selectedBand()?.id,
    x = 5,
    y = 3,
  ) {
    if (!bandId) return;
    const band = this.report().bands.find((b) => b.id === bandId)!;
    const o = goodQObject("text");
    const object = {
      ...o,
      name: field.title,
      width: Math.min(65, this.printableWidth()),
      height: Math.min(8, band.height),
      value: {
        kind: "field" as const,
        sourceId: field.sourceId,
        text: field.path,
        format:
          field.type === "date" || field.type === "date-time"
            ? ("date" as const)
            : ("text" as const),
      },
    };
    object.x = Math.max(
      0,
      Math.min(this.printableWidth() - object.width, this.snap(x)),
    );
    object.y = Math.max(0, Math.min(band.height - object.height, this.snap(y)));
    this.dispatch({ type: "insert-object", bandId, object });
    this.selectObject(object, band);
    this.navigationOpen.set(false);
  }
  private snap(n: number) {
    return Math.round(n / this.report().grid) * this.report().grid;
  }
  private paperPosition(x: number, y: number) {
    const rect = this.paper()?.nativeElement.getBoundingClientRect();
    return {
      x: (x - (rect?.left ?? 0)) / (this.mm * this.zoom()),
      y: (y - (rect?.top ?? 0)) / (this.mm * this.zoom()),
    };
  }
  private bandAt(y: number) {
    return this.bandPositions().find((p) => y >= p.y && y <= p.y + p.height);
  }
  startPointer(
    event: PointerEvent,
    o: GoodQObject,
    band: GoodQBand,
    handle = "move",
  ) {
    if (event.button !== 0 || this.mode() !== "design") return;
    this.selectObject(o, band);
    if (this.readonly() || o.locked) return;
    event.preventDefault();
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    target.focus({ preventScroll: true });
    target.setPointerCapture(event.pointerId);
    this.gesture = {
      pointer: event.pointerId,
      type: handle === "move" ? "move" : "resize",
      target,
      startX: event.clientX,
      startY: event.clientY,
      object: o,
      band,
      handle,
    };
  }
  startBand(event: PointerEvent, band: GoodQBand) {
    if (this.readonly() || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    this.selectBand(band.id);
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    this.gesture = {
      pointer: event.pointerId,
      type: "band",
      target,
      startX: event.clientX,
      startY: event.clientY,
      band,
      handle: "s",
    };
  }
  pointerMove(event: PointerEvent) {
    const g = this.gesture;
    if (!g || event.pointerId !== g.pointer) return;
    const dx = this.snap((event.clientX - g.startX) / (this.mm * this.zoom())),
      dy = this.snap((event.clientY - g.startY) / (this.mm * this.zoom()));
    if (g.type === "band") {
      const min = Math.max(2, ...g.band.objects.map((o) => o.y + o.height));
      const available =
        this.report().page.height -
        this.report().page.marginTop -
        this.report().page.marginBottom -
        this.report()
          .bands.filter((b) => b.id !== g.band.id)
          .reduce((n, b) => n + b.height, 0);
      this.bandDraft.set({
        id: g.band.id,
        height: Math.max(min, Math.min(available, g.band.height + dy)),
      });
      return;
    }
    const o = g.object!;
    let { x, y, width, height } = o;
    if (g.type === "move") {
      x = Math.max(0, Math.min(this.printableWidth() - width, o.x + dx));
      y = Math.max(0, Math.min(g.band.height - height, o.y + dy));
    } else {
      if (g.handle.includes("e"))
        width = Math.max(1, Math.min(this.printableWidth() - x, o.width + dx));
      if (g.handle.includes("s"))
        height = Math.max(1, Math.min(g.band.height - y, o.height + dy));
      if (g.handle.includes("w")) {
        x = Math.max(0, Math.min(o.x + o.width - 1, o.x + dx));
        width = o.width + o.x - x;
      }
      if (g.handle.includes("n")) {
        y = Math.max(0, Math.min(o.y + o.height - 1, o.y + dy));
        height = o.height + o.y - y;
      }
    }
    this.draft.set({ id: o.id, x, y, width, height });
  }
  pointerEnd(event: PointerEvent) {
    const g = this.gesture;
    if (!g || event.pointerId !== g.pointer) return;
    const d = this.draft(),
      b = this.bandDraft();
    this.gesture = null;
    if (g.target.hasPointerCapture(g.pointer))
      g.target.releasePointerCapture(g.pointer);
    this.draft.set(null);
    this.bandDraft.set(null);
    if (g.type === "band" && b)
      this.dispatch({
        type: "update-band",
        id: g.band.id,
        patch: { height: b.height },
      });
    else if (d && g.object) {
      const pos = this.paperPosition(event.clientX, event.clientY),
        target = g.type === "move" ? this.bandAt(pos.y) : null;
      if (target && target.band.id !== g.band.id) {
        const y = Math.max(
          0,
          Math.min(target.height - d.height, this.snap(pos.y - target.y)),
        );
        if (d.height <= target.height)
          this.dispatch({
            type: "move-object",
            id: d.id,
            bandId: target.band.id,
            x: d.x,
            y,
          });
        else this.fail(Error("Object must fit within its band."));
      } else
        this.dispatch({
          type: "update-object",
          id: d.id,
          patch: { x: d.x, y: d.y, width: d.width, height: d.height },
        });
    }
  }
  cancelGesture() {
    const g = this.gesture;
    this.gesture = null;
    this.draft.set(null);
    this.bandDraft.set(null);
    if (g?.target.hasPointerCapture(g.pointer))
      g.target.releasePointerCapture(g.pointer);
  }
  updateObject(patch: Partial<Omit<GoodQObject, "id">>) {
    const o = this.selected();
    if (o) this.dispatch({ type: "update-object", id: o.id, patch });
  }
  objectNumber(
    key: "x" | "y" | "width" | "height" | "fontSize" | "strokeWidth",
    event: Event,
  ) {
    this.updateObject({
      [key]:
        key === "fontSize" ? this.number(event) : this.inputMillimetres(event),
    });
    const o = this.selected();
    if (o)
      (event.target as HTMLInputElement).value = String(
        key === "fontSize" ? o[key] : this.measure(o[key]),
      );
  }
  objectText(
    key:
      | "name"
      | "color"
      | "background"
      | "fontFamily"
      | "align"
      | "shape"
      | "fit",
    event: Event,
  ) {
    this.updateObject({ [key]: this.text(event) } as Partial<GoodQObject>);
  }
  updateValue(patch: Partial<GoodQValue>) {
    const o = this.selected();
    if (o) this.updateObject({ value: { ...o.value, ...patch } });
  }
  binding(event: Event) {
    const o = this.selected();
    if (!o) return;
    const kind = this.text(event) as GoodQValue["kind"];
    const first =
      this.fields().find((f) => f.sourceId === this.doc().rootSourceId) ??
      this.fields()[0];
    this.updateValue({
      kind,
      ...(kind === "field"
        ? {
            sourceId: first?.sourceId ?? this.doc().rootSourceId,
            text: first?.path ?? "name",
          }
        : {
            text:
              kind === "template" && o.value.kind === "field"
                ? goodQFieldToken(
                    o.value.sourceId ?? "",
                    o.value.text,
                    o.value.format,
                  )
                : o.value.text,
          }),
    });
  }
  chooseField(event: Event) {
    const field = this.fields().find(
      (f) => f.sourceId + "." + f.path === this.text(event),
    );
    if (field)
      this.updateValue({
        kind: "field",
        sourceId: field.sourceId,
        text: field.path,
        format: field.type.startsWith("date") ? "date" : "text",
      });
  }
  appendField(event: Event) {
    const value = this.text(event);
    if (!value) return;
    const o = this.selected();
    if (o)
      this.updateValue({
        kind: "template",
        text:
          o.value.text +
          (value.startsWith("$")
            ? "[" + value + "]"
            : goodQFieldToken(
                value.slice(0, value.indexOf(".")),
                value.slice(value.indexOf(".") + 1),
              )),
      });
    (event.target as HTMLSelectElement).value = "";
  }
  editObject(o: GoodQObject) {
    if (o.kind !== "text" || this.readonly() || o.locked) return;
    this.editingId.set(o.id);
    this.editText.set(
      o.value.kind === "field"
        ? goodQFieldToken(o.value.sourceId ?? "", o.value.text, o.value.format)
        : o.value.text,
    );
    queueMicrotask(() => this.textEditor()?.nativeElement.focus());
  }
  finishText() {
    if (!this.editingId()) return;
    const id = this.editingId(),
      text = this.editText();
    this.editingId.set("");
    const o = this.report()
      .bands.flatMap((b) => b.objects)
      .find((o) => o.id === id);
    if (o)
      this.dispatch({
        type: "update-object",
        id,
        patch: {
          value: {
            ...o.value,
            kind: text.includes("[") ? "template" : "literal",
            text,
          },
        },
      });
  }
  textKey(event: KeyboardEvent) {
    event.stopPropagation();
    if (event.key === "Escape") {
      this.editingId.set("");
      event.preventDefault();
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      this.finishText();
      event.preventDefault();
    }
  }
  duplicate() {
    const o = this.selected(),
      band = this.owner();
    if (!o || !band) return;
    const copy = {
      ...structuredClone(o),
      id: goodQId(),
      name: o.name + " · 2",
      locked: false,
      x: Math.min(this.printableWidth() - o.width, o.x + 2),
      y: Math.min(band.height - o.height, o.y + 2),
    };
    this.dispatch({ type: "insert-object", bandId: band.id, object: copy });
    this.selectObject(copy, band);
  }
  remove() {
    const o = this.selected();
    if (o) this.dispatch({ type: "remove-object", id: o.id });
  }
  arrange(direction: "front" | "back") {
    const o = this.selected();
    if (o) this.dispatch({ type: "reorder-object", id: o.id, direction });
  }
  align(mode: "left" | "center" | "right") {
    const o = this.selected();
    if (o)
      this.updateObject({
        x:
          mode === "left"
            ? 0
            : mode === "right"
              ? this.printableWidth() - o.width
              : (this.printableWidth() - o.width) / 2,
      });
  }
  addBand(event: Event) {
    const kind = this.text(event) as GoodQBandKind;
    if (!GOOD_QREPORT_BANDS.includes(kind)) return;
    const parent = this.bands().find((b) =>
        ["detail", "subdetail"].includes(b.kind),
      ),
      source = this.doc().sources.find(
        (s) => s.parentSourceId === parent?.sourceId,
      ),
      header = this.bands().find((b) => b.kind === "groupHeader");
    const band: GoodQBand = {
      id: goodQId("band"),
      kind,
      name: this.locale.t(this.label(kind)),
      nextBandId: null,
      height: kind === "detail" || kind === "subdetail" ? 15 : 12,
      objects: [],
      ...(["detail", "groupHeader"].includes(kind)
        ? { sourceId: this.doc().rootSourceId }
        : {}),
      ...(kind === "groupHeader"
        ? {
            groupBy:
              this.fields().find((f) => f.sourceId === this.doc().rootSourceId)
                ?.path ?? "name",
            repeatOnPage: true,
          }
        : {}),
      ...(kind === "groupFooter" ? { groupHeaderId: header?.id } : {}),
      ...(kind === "subdetail"
        ? { sourceId: source?.id, parentBandId: parent?.id }
        : {}),
    };
    const order = this.bands(),
      last = (kinds: readonly GoodQBandKind[]) =>
        order.filter((b) => kinds.includes(b.kind)).at(-1)?.id ?? null;
    const afterId =
      kind === "title"
        ? null
        : kind === "pageHeader"
          ? last(["title"])
          : kind === "groupHeader"
            ? last(["title", "pageHeader", "groupHeader"])
            : kind === "detail"
              ? last([
                  "title",
                  "pageHeader",
                  "groupHeader",
                  "detail",
                  "subdetail",
                ])
              : kind === "subdetail"
                ? last(["detail", "subdetail"])
                : kind === "groupFooter"
                  ? last([
                      "title",
                      "pageHeader",
                      "groupHeader",
                      "detail",
                      "subdetail",
                      "groupFooter",
                    ])
                  : (order.at(-1)?.id ?? null);
    this.dispatch({ type: "insert-band", band, afterId });
    if (this.report().bands.some((b) => b.id === band.id))
      this.selectBand(band.id);
    (event.target as HTMLSelectElement).value = "";
  }
  bandProperty(patch: Partial<GoodQBand>) {
    const b = this.selectedBand();
    if (b) this.dispatch({ type: "update-band", id: b.id, patch });
  }
  bandMove(direction: -1 | 1) {
    const bands = this.bands(),
      b = this.selectedBand();
    if (!b) return;
    const i = bands.findIndex((v) => v.id === b.id);
    const before = direction < 0 ? bands[i - 1] : bands[i + 2];
    if (direction > 0 && i === bands.length - 2) {
      this.dispatch({
        type: "reorder-band",
        id: bands[i + 1].id,
        beforeId: b.id,
      });
      return;
    }
    if (before)
      this.dispatch({ type: "reorder-band", id: b.id, beforeId: before.id });
  }
  removeBand() {
    const b = this.selectedBand();
    if (b) this.dispatch({ type: "remove-band", id: b.id });
  }
  bandHeight(event: Event) {
    this.bandProperty({ height: this.inputMillimetres(event) });
    const band = this.selectedBand();
    if (band)
      (event.target as HTMLInputElement).value = String(
        this.measure(band.height),
      );
  }
  readonly paperSize = computed(() => {
    const { width, height } = this.report().page;
    return (
      this.paperFormats.find(
        (p) =>
          Math.abs(p.width - width) < 0.00001 &&
          Math.abs(p.height - height) < 0.00001,
      )?.id ?? ""
    );
  });
  pageProperty(
    key:
      | "width"
      | "height"
      | "marginTop"
      | "marginRight"
      | "marginBottom"
      | "marginLeft",
    event: Event,
  ) {
    this.dispatch({
      type: "update-report",
      patch: {
        page: { ...this.report().page, [key]: this.inputMillimetres(event) },
      },
    });
    (event.target as HTMLInputElement).value = String(
      this.measure(this.report().page[key]),
    );
  }
  pageOption(key: "dpi" | "colorSpace" | "unit", event: Event) {
    this.dispatch({
      type: "update-report",
      patch: {
        page: {
          ...this.report().page,
          [key]: key === "dpi" ? this.number(event) : this.text(event),
        },
      },
    });
    (event.target as HTMLInputElement).value = String(
      this.report().page[key] ??
        (key === "dpi" ? 300 : key === "colorSpace" ? "rgb" : "mm"),
    );
  }
  gridProperty(event: Event) {
    this.dispatch({
      type: "update-report",
      patch: { grid: this.inputMillimetres(event) },
    });
    (event.target as HTMLInputElement).value = String(
      this.measure(this.report().grid),
    );
  }
  reportLocale(value: string | null) {
    if (value)
      this.dispatch({ type: "update-report", patch: { locale: value } });
  }
  paperPreset(event: Event) {
    const size = this.paperFormats.find((p) => p.id === this.text(event));
    if (size)
      this.dispatch({
        type: "update-report",
        patch: {
          page: {
            ...this.report().page,
            width: size.width,
            height: size.height,
          },
        },
      });
    (event.target as HTMLSelectElement).value = this.paperSize();
    this.fit();
  }
  key(event: KeyboardEvent) {
    if (event.isComposing) return;
    const target = event.target as HTMLElement,
      typing =
        target.matches("input,textarea,select") || target.isContentEditable;
    if (typing) return;
    if (event.key === "Escape") {
      this.cancelGesture();
      this.cancelNavigation();
      this.editingId.set("");
      return;
    }
    if (this.readonly() || this.mode() !== "design") return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      event.shiftKey ? this.redo() : this.undo();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
      event.preventDefault();
      this.redo();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d") {
      event.preventDefault();
      this.duplicate();
      return;
    }
    const o = this.selected();
    if (!o || o.locked) return;
    if (["Delete", "Backspace"].includes(event.key)) {
      event.preventDefault();
      this.remove();
      return;
    }
    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    ) {
      event.preventDefault();
      const step = this.report().grid * (event.shiftKey ? 10 : 1),
        dx =
          event.key === "ArrowRight"
            ? step
            : event.key === "ArrowLeft"
              ? -step
              : 0,
        dy =
          event.key === "ArrowDown"
            ? step
            : event.key === "ArrowUp"
              ? -step
              : 0;
      if (event.altKey)
        this.updateObject({
          width: Math.max(
            1,
            Math.min(this.printableWidth() - o.x, o.width + dx),
          ),
          height: Math.max(
            1,
            Math.min(this.owner()!.height - o.y, o.height + dy),
          ),
        });
      else
        this.updateObject({
          x: Math.max(0, Math.min(this.printableWidth() - o.width, o.x + dx)),
          y: Math.max(0, Math.min(this.owner()!.height - o.height, o.y + dy)),
        });
    }
  }
  exportReport() {
    try {
      this.download(goodQSerializeReport(this.doc()), "report.json");
      this.announcement.set(this.locale.t("Report downloaded."));
    } catch (error) {
      this.fail(error);
    }
  }
  exportSchema() {
    this.download(
      JSON.stringify(GOOD_QREPORT_SCHEMA, null, 2),
      "qreport-v1.schema.json",
    );
  }
  private download(content: string, name: string) {
    const url = URL.createObjectURL(
        new Blob([content], { type: "application/json" }),
      ),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    const timer = setTimeout(() => {
      URL.revokeObjectURL(url);
      this.urls.delete(url);
    }, 1000);
    this.urls.set(url, timer);
  }
  async loadAsset(event: Event) {
    const input = event.target as HTMLInputElement,
      file = input.files?.[0],
      object = this.selected();
    input.value = "";
    if (!file || !object) return;
    try {
      if (file.size > 500000) throw Error("Asset file is too large.");
      let value: string;
      if (object.kind === "svg") {
        value = await file.text();
        if (!goodQSvgSource(value))
          throw Error("SVG contains unsupported or unsafe content.");
      } else {
        if (
          !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(
            file.type,
          )
        )
          throw Error("Choose a PNG, JPEG, WebP or GIF image.");
        const bytes = new Uint8Array(await file.arrayBuffer());
        let text = "";
        for (let i = 0; i < bytes.length; i += 16000)
          text += String.fromCharCode(...bytes.slice(i, i + 16000));
        value = "data:" + file.type + ";base64," + btoa(text);
      }
      if (!this.destroy.destroyed)
        this.dispatch({
          type: "update-object",
          id: object.id,
          patch: { value: { kind: "literal", text: value } },
        });
    } catch (error) {
      this.fail(error);
    }
  }
  parentBand(event: Event) {
    const parent = this.bands().find((b) => b.id === this.text(event)),
      source = this.doc().sources.find(
        (s) => s.parentSourceId === parent?.sourceId,
      );
    if (!source) {
      this.fail(
        Error("Subdetail source requires a parent source and relation path."),
      );
      return;
    }
    this.bandProperty({ parentBandId: parent!.id, sourceId: source.id });
  }
  async importReport(event: Event) {
    const input = event.target as HTMLInputElement,
      file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      if (file.size > 2000000) throw Error("Report file is too large.");
      const report = goodQParseReport(await file.text());
      this.dispatch({ type: "replace-report", report });
    } catch (error) {
      this.fail(error);
    }
  }
}
