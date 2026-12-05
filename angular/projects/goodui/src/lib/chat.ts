import { NgTemplateOutlet, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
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
  viewChild,
} from "@angular/core";
import { GoodButtonIcon } from "./models";
import { GoodButtonComponent } from "./button";
import { GoodCodeBlockComponent } from "./code-block";
import {
  GoodAttachment,
  GoodAttachmentListComponent,
  GoodAttachmentPickerComponent,
} from "./attachments";
import { GoodModalComponent, GoodModalHeaderComponent } from "./modal";
import { GoodTranslatePipe, GoodLocaleService } from "./locale";
import { goodParseMessage, goodParseMessageInline } from "./message-utils";
import {
  LucideMenu,
  LucideX,
  LucideArrowUp,
  LucideArrowDown,
  LucideSquare,
  LucideCopy,
  LucideQuote,
  LucidePencil,
  LucideRotateCcw,
  LucideThumbsUp,
  LucideThumbsDown,
  LucideCode2,
} from "@lucide/angular";

@Component({
  selector: "good-chat-layout",
  standalone: true,
  imports: [
    NgTemplateOutlet,
    GoodButtonComponent,
    GoodModalComponent,
    GoodModalHeaderComponent,
    GoodTranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "good-chat-layout",
    "[attr.data-appearance]": "appearance()",
    "[attr.data-sidebar]": "showSidebar()",
  },
  template: ` <ng-template #sidebar
      ><ng-content select="[goodChatSidebar]"
    /></ng-template>
    @if (showSidebar()) {
      @if (mobile()) {
        <good-modal
          [(open)]="sidebarOpen"
          size="small"
          mobilePresentation="dialog"
          [scrollBody]="true"
          ><good-modal-header [title]="sidebarLabel() | goodT" /><ng-container
            [ngTemplateOutlet]="sidebar"
        /></good-modal>
      } @else {
        <aside
          class="good-chat-sidebar"
          [attr.aria-label]="sidebarLabel() | goodT"
        >
          <ng-container [ngTemplateOutlet]="sidebar" />
        </aside>
      }
    }
    <section class="good-chat-main" [attr.aria-label]="title() | goodT">
      <header class="good-chat-header">
        @if (showSidebar() && mobile()) {
          <good-button
            variant="ghost"
            [icon]="menuIcon"
            [iconOnly]="true"
            [ariaLabel]="sidebarLabel() | goodT"
            hasPopup="dialog"
            [ariaExpanded]="sidebarOpen()"
            (click)="sidebarOpen.set(true)"
          />
        }
        <h1>{{ title() | goodT }}</h1>
        <div class="good-chat-header-actions">
          <ng-content select="[goodChatHeaderActions]" />
        </div>
      </header>
      <ng-content />
    </section>`,
})
export class GoodChatLayoutComponent {
  readonly title = input("GoodUI Chat");
  readonly sidebarLabel = input("Unterhaltungen");
  readonly showSidebar = input(true);
  readonly appearance = input<"assistant" | "messenger">("assistant");
  readonly sidebarOpen = model(false);
  readonly menuIcon = LucideMenu;
  readonly mobile = signal(false);
  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const media = window.matchMedia("(max-width:900px)");
      this.mobile.set(media.matches);
      const listener = (event: MediaQueryListEvent) => {
        this.mobile.set(event.matches);
        if (!event.matches) this.sidebarOpen.set(false);
      };
      media.addEventListener("change", listener);
      inject(DestroyRef).onDestroy(() =>
        media.removeEventListener("change", listener),
      );
    }
  }
}

@Component({
  selector: "good-chat-thread",
  standalone: true,
  imports: [GoodButtonComponent, GoodTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "good-chat-thread" },
  template: `<div
      #viewport
      class="good-chat-viewport"
      tabindex="0"
      role="region"
      [attr.aria-label]="label() | goodT"
      (scroll)="scrolled()"
    >
      <div #content class="good-chat-thread-content"><ng-content /></div>
    </div>
    @if (!atBottom() && autoScroll() !== "off") {
      <good-button
        class="good-chat-jump"
        variant="outline"
        size="small"
        [icon]="downIcon"
        (click)="scrollToLatest()"
        >{{ "Zur neuesten Nachricht" | goodT }}</good-button
      >
    }
    <span
      class="good-sr-only"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      >{{ announcement() | goodT }}</span
    >`,
})
export class GoodChatThreadComponent {
  private readonly viewport =
    viewChild.required<ElementRef<HTMLElement>>("viewport");
  private readonly content =
    viewChild.required<ElementRef<HTMLElement>>("content");
  readonly label = input("Chatverlauf");
  readonly autoScroll = input<"smart" | "always" | "off">("smart");
  readonly announcement = input("");
  readonly atBottom = signal(true);
  readonly downIcon = LucideArrowDown;
  constructor() {
    effect((onCleanup) => {
      const viewport = this.viewport().nativeElement,
        content = this.content().nativeElement,
        mode = this.autoScroll();
      if (typeof ResizeObserver === "undefined") return;
      let frame = 0;
      const observer = new ResizeObserver(() => {
        if (mode === "always" || (mode === "smart" && this.atBottom())) {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(
            () => (viewport.scrollTop = viewport.scrollHeight),
          );
        }
      });
      observer.observe(content);
      observer.observe(viewport);
      onCleanup(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }
  scrolled() {
    const el = this.viewport().nativeElement;
    this.atBottom.set(el.scrollHeight - el.scrollTop - el.clientHeight < 80);
  }
  scrollToLatest() {
    const el = this.viewport().nativeElement;
    el.scrollTop = el.scrollHeight;
    this.atBottom.set(true);
  }
}

@Component({
  selector: "good-message-inline",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "good-message-inline" },
  template: `@for (part of parts(); track $index) {
    @switch (part.type) {
      @case ("strong") {
        <strong>{{ part.text }}</strong>
      }
      @case ("em") {
        <em>{{ part.text }}</em>
      }
      @case ("code") {
        <code>{{ part.text }}</code>
      }
      @case ("link") {
        <a [href]="part.url" target="_blank" rel="noopener noreferrer">{{
          part.text
        }}</a>
      }
      @default {
        <span>{{ part.text }}</span>
      }
    }
  }`,
})
export class GoodMessageInlineComponent {
  readonly text = input("");
  readonly parts = computed(() => goodParseMessageInline(this.text()));
}

@Component({
  selector: "good-message-content",
  standalone: true,
  imports: [GoodMessageInlineComponent, GoodCodeBlockComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "good-message-content", "[attr.dir]": "direction()" },
  template: `
    @for (block of blocks(); track $index) {
      @switch (block.type) {
        @case ("code") {
          <good-code-block
            [code]="block.text"
            [language]="block.language"
            [copyable]="copyableCode()"
          />
        }
        @case ("quote") {
          <blockquote><good-message-inline [text]="block.text" /></blockquote>
        }
        @case ("heading") {
          @switch (block.level) {
            @case (1) {
              <h2><good-message-inline [text]="block.text" /></h2>
            }
            @case (2) {
              <h3><good-message-inline [text]="block.text" /></h3>
            }
            @default {
              <h4><good-message-inline [text]="block.text" /></h4>
            }
          }
        }
        @case ("list") {
          @if (block.ordered) {
            <ol>
              @for (item of block.items; track $index) {
                <li><good-message-inline [text]="item" /></li>
              }
            </ol>
          } @else {
            <ul>
              @for (item of block.items; track $index) {
                <li><good-message-inline [text]="item" /></li>
              }
            </ul>
          }
        }
        @case ("image") {
          @if (images()) {
            <figure>
              <a [href]="block.url" target="_blank" rel="noopener noreferrer"
                ><img [src]="block.url" [alt]="block.alt" loading="lazy"
              /></a>
              @if (block.alt) {
                <figcaption>{{ block.alt }}</figcaption>
              }
            </figure>
          }
        }
        @default {
          <p>
            @if (format() === "text") {
              {{ block.text }}
            } @else {
              <good-message-inline [text]="block.text" />
            }
          </p>
        }
      }
    }
  `,
})
export class GoodMessageContentComponent {
  readonly direction = input<"auto" | "ltr" | "rtl">("auto");
  readonly text = input("");
  readonly format = input<"markdown" | "text">("markdown");
  readonly images = input(true);
  readonly copyableCode = input(true);
  readonly blocks = computed(() =>
    this.format() === "text"
      ? [{ type: "paragraph" as const, text: this.text() }]
      : goodParseMessage(this.text()),
  );
}

export type GoodChatAction =
  "copy" | "quote" | "edit" | "regenerate" | "like" | "dislike";
export type GoodChatDelivery =
  "sending" | "sent" | "delivered" | "read" | "failed";
export interface GoodChatMessageAction {
  readonly id: string;
  readonly label: string;
  readonly icon: GoodButtonIcon;
  readonly disabled?: boolean;
  readonly pressed?: boolean;
}
const CHAT_ACTIONS: Readonly<Record<GoodChatAction, GoodChatMessageAction>> = {
  copy: { id: "copy", label: "Nachricht kopieren", icon: LucideCopy },
  quote: { id: "quote", label: "Nachricht zitieren", icon: LucideQuote },
  edit: { id: "edit", label: "Nachricht bearbeiten", icon: LucidePencil },
  regenerate: {
    id: "regenerate",
    label: "Antwort neu erzeugen",
    icon: LucideRotateCcw,
  },
  like: { id: "like", label: "Hilfreich", icon: LucideThumbsUp },
  dislike: { id: "dislike", label: "Nicht hilfreich", icon: LucideThumbsDown },
};
@Component({
  selector: "good-chat-message",
  standalone: true,
  imports: [
    GoodTranslatePipe,
    GoodButtonComponent,
    GoodMessageContentComponent,
    GoodAttachmentListComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "good-chat-message",
    "[attr.data-role]": "role()",
    "[attr.data-appearance]": "appearance()",
  },
  template: `<article
    [attr.aria-label]="author()"
    [attr.aria-busy]="streaming()"
  >
    <div class="good-chat-message-frame">
      <header>
        <strong>{{ author() }}</strong>
        @if (time()) {
          <time [attr.datetime]="dateTime() || null">{{ time() }}</time>
        }
      </header>
      @if (quote()) {
        <blockquote class="good-chat-reply-preview">{{ quote() }}</blockquote>
      }
      <good-message-content
        [text]="text()"
        [format]="format()"
        [images]="images()"
      /><ng-content />
      @if (attachments().length) {
        <good-attachment-list
          [items]="attachments()"
          [previews]="images()"
          appearance="tiles"
        />
      }
      @if (streaming()) {
        <span class="good-chat-streaming" aria-hidden="true"></span>
      }
      @if (delivery()) {
        <small class="good-chat-delivery">{{ deliveryLabel() | goodT }}</small>
      }
      @if (actions().length && !streaming()) {
        <footer [attr.aria-label]="'Nachrichtenaktionen' | goodT">
          @for (action of actionItems(); track action.id) {
            <good-button
              variant="ghost"
              size="small"
              [icon]="action.icon"
              [iconOnly]="true"
              [ariaLabel]="action.label | goodT"
              [disabled]="action.disabled || false"
              [ariaPressed]="
                action.pressed ??
                (action.id === 'like' || action.id === 'dislike'
                  ? feedback() === action.id
                  : null)
              "
              (click)="actionSelected.emit(action.id)"
            />
          }
        </footer>
      }
    </div>
  </article>`,
})
export class GoodChatMessageComponent {
  readonly role = input<"user" | "assistant" | "peer" | "system">("assistant");
  readonly author = input.required<string>();
  readonly text = input("");
  readonly format = input<"markdown" | "text">("markdown");
  readonly quote = input("");
  readonly time = input("");
  readonly dateTime = input("");
  readonly attachments = input<readonly GoodAttachment[]>([]);
  readonly streaming = input(false);
  readonly delivery = input<GoodChatDelivery>();
  readonly appearance = input<"assistant" | "bubble">("assistant");
  readonly images = input(true);
  readonly actions = input<readonly (GoodChatAction | GoodChatMessageAction)[]>(
    ["copy", "quote"],
  );
  readonly feedback = input<"like" | "dislike" | null>(null);
  readonly actionSelected = output<string>();
  readonly actionItems = computed(() =>
    this.actions().map((action) =>
      typeof action === "string" ? CHAT_ACTIONS[action] : action,
    ),
  );
  readonly deliveryLabel = computed(
    () =>
      ({
        sending: "Wird gesendet",
        sent: "Gesendet",
        delivered: "Zugestellt",
        read: "Gelesen",
        failed: "Senden fehlgeschlagen",
      })[this.delivery() || "sent"],
  );
}

export interface GoodChatSubmission {
  readonly text: string;
  readonly attachments: readonly GoodAttachment[];
}
@Component({
  selector: "good-chat-composer",
  standalone: true,
  imports: [
    GoodTranslatePipe,
    GoodButtonComponent,
    GoodAttachmentPickerComponent,
    GoodAttachmentListComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "good-chat-composer",
    "[attr.data-appearance]": "appearance()",
    "(paste)": "paste($event)",
    "(dragover)": "dragOver($event)",
    "(drop)": "drop($event)",
  },
  template: ` <div class="good-chat-composer-frame">
      @if (replyTo()) {
        <div class="good-chat-composer-quote">
          <blockquote>{{ replyTo() }}</blockquote>
          <good-button
            variant="ghost"
            size="small"
            [icon]="closeIcon"
            [iconOnly]="true"
            [ariaLabel]="'Zitat entfernen' | goodT"
            (click)="replyDismissed.emit()"
          />
        </div>
      }
      @if (attachments().length) {
        <good-attachment-list
          [items]="attachments()"
          [removable]="!disabled() && !busy()"
          appearance="tiles"
          (removed)="removeAttachment($event)"
        />
      }
      <textarea
        #editor
        [value]="value()"
        [placeholder]="placeholder() | goodT"
        [attr.aria-label]="label() | goodT"
        [attr.aria-describedby]="helpId"
        [attr.aria-keyshortcuts]="
          sendOn() === 'enter' ? 'Enter' : 'Control+Enter Meta+Enter'
        "
        [disabled]="disabled()"
        [readOnly]="busy()"
        [attr.maxlength]="maxLength()"
        rows="1"
        (input)="typed($event)"
        (keydown)="keydown($event)"
      ></textarea>
      <div class="good-chat-composer-toolbar">
        <div>
          @if (allowAttachments()) {
            <good-attachment-picker
              #picker
              [items]="attachments()"
              [showList]="false"
              [showHint]="false"
              [accept]="accept()"
              [maxFiles]="maxFiles()"
              [maxFileBytes]="maxFileBytes()"
              [maxTotalBytes]="maxTotalBytes()"
              [disabled]="disabled() || busy()"
              (filesAdded)="filesAdded.emit($event)"
            />
          }
          @if (formatting()) {
            <good-button
              variant="ghost"
              size="small"
              [icon]="codeIcon"
              [iconOnly]="true"
              [disabled]="disabled() || busy()"
              [ariaLabel]="'Codeblock einfügen' | goodT"
              (click)="insert('code')"
            /><good-button
              variant="ghost"
              size="small"
              [icon]="quoteIcon"
              [iconOnly]="true"
              [disabled]="disabled() || busy()"
              [ariaLabel]="'Zitat einfügen' | goodT"
              (click)="insert('quote')"
            />
          }
          <ng-content select="[goodChatComposerTools]" />
        </div>
        @if (busy()) {
          <good-button
            [icon]="stopIcon"
            [iconOnly]="true"
            [ariaLabel]="'Antwort stoppen' | goodT"
            (click)="stopped.emit()"
          />
        } @else {
          <good-button
            [icon]="sendIcon"
            [iconOnly]="true"
            [disabled]="disabled() || !canSend()"
            [ariaLabel]="sendLabel() | goodT"
            (click)="submit()"
          />
        }
      </div>
    </div>
    <small class="good-chat-composer-hint" [id]="helpId">{{
      hint() ||
        (sendOn() === "enter"
          ? "Enter sendet · Umschalt+Enter für neue Zeile"
          : "Strg/⌘+Enter sendet") | goodT
    }}</small>`,
})
export class GoodChatComposerComponent {
  private static nextId = 0;
  readonly helpId =
    "good-chat-composer-help-" + ++GoodChatComposerComponent.nextId;
  private readonly editor =
    viewChild.required<ElementRef<HTMLTextAreaElement>>("editor");
  private readonly picker = viewChild(GoodAttachmentPickerComponent);
  readonly value = model("");
  readonly attachments = model<readonly GoodAttachment[]>([]);
  readonly label = input("Nachricht");
  readonly placeholder = input("Schreibe eine Nachricht …");
  readonly sendLabel = input("Nachricht senden");
  readonly hint = input("");
  readonly replyTo = input("");
  readonly appearance = input<"assistant" | "messenger">("assistant");
  readonly busy = input(false);
  readonly disabled = input(false);
  readonly allowAttachments = input(true);
  readonly accept = input("");
  readonly maxFiles = input(10);
  readonly maxFileBytes = input(25 * 1024 * 1024);
  readonly maxTotalBytes = input(50 * 1024 * 1024);
  readonly maxLength = input(20000);
  readonly formatting = input(true);
  readonly sendOn = input<"enter" | "mod-enter">("enter");
  readonly submitted = output<GoodChatSubmission>();
  readonly stopped = output<void>();
  readonly filesAdded = output<readonly File[]>();
  readonly attachmentRemoved = output<string>();
  readonly replyDismissed = output<void>();
  readonly sendIcon = LucideArrowUp;
  readonly stopIcon = LucideSquare;
  readonly closeIcon = LucideX;
  readonly codeIcon = LucideCode2;
  readonly quoteIcon = LucideQuote;
  readonly canSend = computed(
    () => !!this.value().trim() || !!this.attachments().length,
  );
  constructor() {
    effect(() => {
      this.value();
      const editor = this.editor().nativeElement;
      editor.style.height = "auto";
      editor.style.height =
        Math.min(180, Math.max(28, editor.scrollHeight)) + "px";
    });
  }
  typed(event: Event) {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }
  keydown(event: KeyboardEvent) {
    if (
      event.isComposing ||
      event.repeat ||
      event.key !== "Enter" ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const modifier = event.ctrlKey || event.metaKey;
    if (this.sendOn() === "enter" ? !modifier : modifier) {
      event.preventDefault();
      this.submit();
    }
  }
  submit() {
    if (
      this.disabled() ||
      this.busy() ||
      !this.canSend() ||
      this.value().length > this.maxLength()
    )
      return;
    this.submitted.emit({
      text: this.value().trim(),
      attachments: this.attachments(),
    });
  }
  focus() {
    this.editor().nativeElement.focus();
  }
  insert(kind: "code" | "quote") {
    const editor = this.editor().nativeElement;
    const start = editor.selectionStart,
      end = editor.selectionEnd;
    const selected = this.value().slice(start, end);
    const snippet =
      kind === "code"
        ? "\n```text\n" + selected + "\n```\n"
        : "\n> " + selected.replaceAll("\n", "\n> ") + "\n";
    this.value.set(
      this.value().slice(0, start) + snippet + this.value().slice(end),
    );
    editor.focus();
    requestAnimationFrame(() =>
      editor.setSelectionRange(
        start + (kind === "code" ? 9 : 3),
        start + (kind === "code" ? 9 : 3) + selected.length,
      ),
    );
  }
  paste(event: ClipboardEvent) {
    const files = [...(event.clipboardData?.files || [])];
    if (
      files.length &&
      this.allowAttachments() &&
      !this.busy() &&
      !this.disabled()
    ) {
      event.preventDefault();
      this.picker()?.addFiles(files);
    }
  }
  dragOver(event: DragEvent) {
    if (
      this.allowAttachments() &&
      !this.disabled() &&
      !this.busy() &&
      event.dataTransfer?.types.includes("Files")
    )
      event.preventDefault();
  }
  drop(event: DragEvent) {
    if (!event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    if (this.allowAttachments() && !this.disabled() && !this.busy())
      this.picker()?.addFiles([...event.dataTransfer.files]);
  }
  removeAttachment(id: string) {
    this.attachments.update((items) => items.filter((file) => file.id !== id));
    this.attachmentRemoved.emit(id);
  }
}
