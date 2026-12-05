import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injectable,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  ElementRef,
} from "@angular/core";
import { GoodTranslatePipe, GoodLocaleService } from "./locale";
import { GoodButtonComponent } from "./button";
import {
  LucidePaperclip,
  LucideX,
  LucideDownload,
  LucideFile,
  LucideDynamicIcon,
} from "@lucide/angular";
import {
  goodAttachmentErrors,
  goodSafeMediaUrl,
  goodFormatBytes,
} from "./message-utils";

export interface GoodAttachment {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly type: string;
  readonly url?: string;
  readonly file?: File;
  readonly alt?: string;
  readonly sizeLabel?: string;
}
/** Local object URLs belong to their caller's scope, never to the renderer. */
@Injectable()
export class GoodAttachmentUrls {
  private readonly urls = new Set<string>();
  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
  }
  create(file: File): GoodAttachment {
    const url = URL.createObjectURL(file);
    this.urls.add(url);
    return {
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      type: file.type,
      url,
      file,
    };
  }
  release(attachment: GoodAttachment): void {
    if (attachment.url && this.urls.delete(attachment.url))
      URL.revokeObjectURL(attachment.url);
  }
  clear(): void {
    for (const url of this.urls) URL.revokeObjectURL(url);
    this.urls.clear();
  }
}

@Component({
  selector: "good-attachment-list",
  standalone: true,
  imports: [GoodTranslatePipe, GoodButtonComponent, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "good-attachment-list",
    "[attr.data-appearance]": "appearance()",
  },
  template: ` <ul [attr.aria-label]="label() | goodT">
    @for (file of items(); track file.id) {
      <li>
        @if (preview(file)) {
          <a
            class="good-attachment-preview"
            [href]="safeUrl(file)"
            target="_blank"
            rel="noopener noreferrer"
            [attr.aria-label]="file.alt || file.name"
            ><img
              [src]="safeUrl(file)"
              [alt]="file.alt || file.name"
              loading="lazy"
          /></a>
        }
        <div class="good-attachment-info">
          <svg [lucideIcon]="fileIcon" [size]="18" aria-hidden="true" />
          <div>
            <strong>{{ file.name }}</strong><small dir="auto">{{
              file.sizeLabel || formatSize(file.size)
            }}</small>
          </div>
          @if (safeUrl(file)) {
            <a
              class="good-attachment-download"
              [href]="safeUrl(file)"
              [attr.download]="file.name"
              target="_blank"
              rel="noopener noreferrer"
              [attr.aria-label]="('Herunterladen' | goodT) + ': ' + file.name"
              ><svg [lucideIcon]="downloadIcon" [size]="18" aria-hidden="true"
            /></a>
          }
          @if (removable()) {
            <good-button
              variant="ghost"
              size="small"
              [icon]="removeIcon"
              [iconOnly]="true"
              [ariaLabel]="('Anhang entfernen' | goodT) + ': ' + file.name"
              (click)="removed.emit(file.id)"
            />
          }
        </div>
      </li>
    }
  </ul>`,
})
export class GoodAttachmentListComponent {
  readonly locale = inject(GoodLocaleService);
  readonly items = input<readonly GoodAttachment[]>([]);
  readonly label = input("Anhänge");
  readonly appearance = input<"list" | "tiles">("list");
  readonly removable = input(false);
  readonly previews = input(true);
  readonly removed = output<string>();
  readonly fileIcon = LucideFile;
  readonly downloadIcon = LucideDownload;
  readonly removeIcon = LucideX;
  safeUrl(file: GoodAttachment) {
    return goodSafeMediaUrl(file.url || "");
  }
  preview(file: GoodAttachment) {
    return (
      this.previews() &&
      /^image\/(png|jpeg|gif|webp|avif)$/.test(file.type) &&
      !!this.safeUrl(file)
    );
  }
  formatSize(size: number) {
    return goodFormatBytes(size, this.locale.locale());
  }
}

@Component({
  selector: "good-attachment-picker",
  standalone: true,
  imports: [
    GoodTranslatePipe,
    GoodButtonComponent,
    GoodAttachmentListComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "good-attachment-picker",
    "[attr.data-dragging]": "dragging()",
    "(dragover)": "dragOver($event)",
    "(dragleave)": "dragLeave($event)",
    "(drop)": "drop($event)",
  },
  template: ` <input
      #picker
      class="good-sr-only"
      tabindex="-1"
      aria-hidden="true"
      type="file"
      [accept]="accept()"
      [multiple]="multiple()"
      [disabled]="disabled()"
      [attr.aria-label]="label() | goodT"
      (change)="picked($event)"
    />
    <good-button
      variant="outline"
      size="small"
      [icon]="attachIcon"
      [disabled]="disabled()"
      (click)="open()"
      >{{ label() | goodT }}</good-button
    >
    @if (showHint()) {
      <small class="good-attachment-hint"
        >{{ "Dateien hier ablegen oder auswählen" | goodT }} ·
        {{ limitLabel() }}</small
      >
    }
    @if (showList()) {
      <good-attachment-list
        [items]="items()"
        [removable]="!disabled()"
        [appearance]="appearance()"
        (removed)="remove($event)"
      />
    }
    <span class="good-attachment-error" role="status">{{ error() }}</span>`,
})
export class GoodAttachmentPickerComponent {
  private readonly picker =
    viewChild.required<ElementRef<HTMLInputElement>>("picker");
  readonly locale = inject(GoodLocaleService);
  readonly items = model<readonly GoodAttachment[]>([]);
  readonly label = input("Datei anhängen");
  readonly accept = input("");
  readonly multiple = input(true);
  readonly disabled = input(false);
  readonly maxFiles = input(10);
  readonly maxFileBytes = input(25 * 1024 * 1024);
  readonly maxTotalBytes = input(50 * 1024 * 1024);
  readonly showHint = input(true);
  readonly showList = input(true);
  readonly appearance = input<"list" | "tiles">("list");
  readonly filesAdded = output<readonly File[]>();
  readonly removed = output<string>();
  readonly error = signal("");
  readonly dragging = signal(false);
  readonly attachIcon = LucidePaperclip;
  readonly limitLabel = computed(
    () =>
      goodFormatBytes(this.maxFileBytes(), this.locale.locale()) +
      " / " +
      this.locale.t("Datei"),
  );
  open() {
    if (!this.disabled()) this.picker().nativeElement.click();
  }
  picked(event: Event) {
    const element = event.target as HTMLInputElement;
    this.addFiles([...(element.files || [])]);
    element.value = "";
  }
  addFiles(files: readonly File[]) {
    if (this.disabled() || !files.length) return;
    const errors = goodAttachmentErrors(files, this.items(), {
      accept: this.accept(),
      maxFiles: this.multiple() ? this.maxFiles() : 1,
      maxFileBytes: this.maxFileBytes(),
      maxTotalBytes: this.maxTotalBytes(),
    });
    if (errors.length) {
      this.error.set(this.locale.t(errors[0]));
      return;
    }
    this.error.set("");
    this.filesAdded.emit(files);
  }
  remove(id: string) {
    this.items.update((items) => items.filter((file) => file.id !== id));
    this.removed.emit(id);
    this.error.set("");
  }
  dragOver(event: DragEvent) {
    if (this.disabled() || !event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    this.dragging.set(true);
  }
  dragLeave(event: DragEvent) {
    if (
      !(event.currentTarget as HTMLElement).contains(
        event.relatedTarget as Node | null,
      )
    )
      this.dragging.set(false);
  }
  drop(event: DragEvent) {
    if (!event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    event.stopPropagation();
    this.dragging.set(false);
    this.addFiles([...(event.dataTransfer?.files || [])]);
  }
}
