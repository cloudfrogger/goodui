import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { GoodTranslatePipe } from "./locale";
import { GoodButtonComponent } from "./button";
import { GoodInputComponent } from "./input";
import { GoodRichTextEditorComponent } from "./rich-text-editor";
import { GoodAttachment, GoodAttachmentPickerComponent } from "./attachments";
import { LucideSend, LucideSave, LucideX } from "@lucide/angular";
import { goodMailAddressListValid } from "./message-utils";

export interface GoodMailDraft {
  readonly to: string;
  readonly cc: string;
  readonly bcc: string;
  readonly subject: string;
  readonly html: string;
  readonly attachments: readonly GoodAttachment[];
}
export interface GoodMailComposition {
  readonly draft: GoodMailDraft;
  readonly text: string;
}
export const GOOD_EMPTY_MAIL_DRAFT: GoodMailDraft = {
  to: "",
  cc: "",
  bcc: "",
  subject: "",
  html: "<p><br></p>",
  attachments: [],
};
/** A bounded compose screen. Routing, transport and draft persistence belong to the application. */
@Component({
  selector: "good-mail-composer",
  standalone: true,
  imports: [
    GoodTranslatePipe,
    GoodButtonComponent,
    GoodInputComponent,
    GoodRichTextEditorComponent,
    GoodAttachmentPickerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "good-mail-composer" },
  template: ` <header class="good-mail-compose-header">
      <good-button
        variant="ghost"
        [icon]="closeIcon"
        [iconOnly]="true"
        [ariaLabel]="'Zurück zum Postfach' | goodT"
        [disabled]="busy()"
        (click)="cancelled.emit()"
      />
      <h1 [title]="title() | goodT">{{ title() | goodT }}</h1>
      <div>
        <good-button
          variant="outline"
          [icon]="saveIcon"
          [ariaLabel]="'Entwurf speichern' | goodT"
          [disabled]="busy()"
          (click)="saveDraft()"
          >{{ "Entwurf speichern" | goodT }}</good-button><good-button
          [icon]="sendIcon"
          [disabled]="busy()"
          (click)="send()"
          >{{ sendLabel() | goodT }}</good-button
        >
      </div>
    </header>
    <div class="good-mail-compose-body">
      <section
        class="good-mail-compose-main"
        [attr.aria-label]="'E-Mail verfassen' | goodT"
      >
        <div class="good-mail-compose-addresses">
          <good-input
            #recipient
            [label]="'An' | goodT"
            [showLabel]="true"
            [required]="true"
            autocomplete="email"
            [value]="value().to"
            (valueChange)="update('to', $event)"
            [disabled]="busy()"
            [errorText]="
              attempted() && !validTo()
                ? ('Bitte eine gültige E-Mail-Adresse eingeben.' | goodT)
                : ''
            "
          />
          <good-button
            variant="ghost"
            size="small"
            [ariaExpanded]="showCopies()"
            (click)="showCopies.update(toggle)"
            >{{ "Cc / Bcc" | goodT }}</good-button
          >
          @if (showCopies() || value().cc || value().bcc) {
            <good-input
              #cc
              [label]="'Cc' | goodT"
              [showLabel]="true"
              [value]="value().cc"
              (valueChange)="update('cc', $event)"
              [disabled]="busy()"
              [errorText]="
                attempted() && !validCc()
                  ? ('Bitte gültige Cc- und Bcc-Adressen eingeben.' | goodT)
                  : ''
              "
            /><good-input
              #bcc
              [label]="'Bcc' | goodT"
              [showLabel]="true"
              [value]="value().bcc"
              (valueChange)="update('bcc', $event)"
              [disabled]="busy()"
              [errorText]="
                attempted() && !validBcc()
                  ? ('Bitte gültige Cc- und Bcc-Adressen eingeben.' | goodT)
                  : ''
              "
            />
          }
          <good-input
            #subject
            [label]="'Betreff' | goodT"
            [showLabel]="true"
            [required]="true"
            [value]="value().subject"
            (valueChange)="update('subject', $event)"
            [disabled]="busy()"
            [errorText]="
              attempted() && !value().subject.trim()
                ? ('Bitte einen Betreff eingeben.' | goodT)
                : ''
            "
          />
        </div>
        <good-rich-text-editor
          #editor
          [label]="'Nachrichtentext' | goodT"
          [value]="value().html"
          (valueChange)="update('html', $event)"
          [disabled]="busy()"
          [fillHeight]="true"
          [features]="[
            'undo',
            'redo',
            'bold',
            'italic',
            'underline',
            'blockquote',
            'bullets',
            'numbering',
            'link',
            'clearformatting',
          ]"
        />
        @if (messageError()) {
          <p class="good-mail-compose-error" role="alert">
            {{ messageError() | goodT }}
          </p>
        }
      </section>
      <aside
        class="good-mail-compose-attachments"
        [attr.aria-label]="'Anhänge' | goodT"
      >
        <h2>{{ "Anhänge" | goodT }}</h2>
        <good-attachment-picker
          [items]="value().attachments"
          (itemsChange)="updateAttachments($event)"
          [disabled]="busy()"
          [maxFiles]="maxFiles()"
          [maxFileBytes]="maxFileBytes()"
          [maxTotalBytes]="maxTotalBytes()"
          (filesAdded)="filesAdded.emit($event)"
          (removed)="attachmentRemoved.emit($event)"
        />
      </aside>
    </div>
    <footer class="good-mail-compose-footer">{{ status() | goodT }}</footer>`,
})
export class GoodMailComposerComponent {
  readonly value = model<GoodMailDraft>(GOOD_EMPTY_MAIL_DRAFT);
  readonly title = input("Neue Nachricht");
  readonly sendLabel = input("Senden");
  readonly status = input("Lokale Demo · Kein externes Postfach verbunden");
  readonly busy = input(false);
  readonly maxFiles = input(10);
  readonly maxFileBytes = input(25 * 1024 * 1024);
  readonly maxTotalBytes = input(50 * 1024 * 1024);
  readonly submitted = output<GoodMailComposition>();
  readonly draftSaved = output<GoodMailComposition>();
  readonly cancelled = output<void>();
  readonly filesAdded = output<readonly File[]>();
  readonly attachmentRemoved = output<string>();
  readonly attempted = signal(false);
  readonly messageError = signal("");
  readonly showCopies = signal(false);
  readonly toggle = (value: boolean) => !value;
  private readonly recipient =
    viewChild.required<GoodInputComponent>("recipient");
  private readonly cc = viewChild<GoodInputComponent>("cc");
  private readonly bcc = viewChild<GoodInputComponent>("bcc");
  private readonly subject = viewChild.required<GoodInputComponent>("subject");
  private readonly editor =
    viewChild.required<GoodRichTextEditorComponent>("editor");
  readonly sendIcon = LucideSend;
  readonly saveIcon = LucideSave;
  readonly closeIcon = LucideX;
  readonly validTo = computed(() =>
    goodMailAddressListValid(this.value().to, true),
  );
  readonly validCc = computed(() => goodMailAddressListValid(this.value().cc));
  readonly validBcc = computed(() =>
    goodMailAddressListValid(this.value().bcc),
  );
  readonly validCopies = computed(() => this.validCc() && this.validBcc());
  update(field: "to" | "cc" | "bcc" | "subject" | "html", value: string) {
    this.value.update((draft) => ({ ...draft, [field]: value }));
    this.messageError.set("");
  }
  updateAttachments(attachments: readonly GoodAttachment[]) {
    this.value.update((draft) => ({ ...draft, attachments }));
  }
  private composition(): GoodMailComposition {
    return { draft: this.value(), text: this.editor().getPlainText() };
  }
  saveDraft() {
    if (!this.busy()) this.draftSaved.emit(this.composition());
  }
  send() {
    if (this.busy()) return;
    this.attempted.set(true);
    if (!this.validTo()) {
      this.recipient().focus();
      return;
    }
    if (!this.validCopies()) {
      this.showCopies.set(true);
      requestAnimationFrame(() =>
        (this.validCc() ? this.bcc() : this.cc())?.focus(),
      );
      return;
    }
    if (!this.value().subject.trim()) {
      this.subject().focus();
      return;
    }
    const composition = this.composition();
    if (!composition.text && !composition.draft.attachments.length) {
      this.messageError.set("Schreibe noch eine Nachricht.");
      return;
    }
    this.submitted.emit(composition);
  }
}
