import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
  GoodAttachmentUrls,
  GoodFillHostDirective,
  GoodMailComposerComponent,
  GoodMailDraft,
  GoodMailComposition,
  GOOD_EMPTY_MAIL_DRAFT,
  GoodWorkspaceComponent,
  GoodTranslatePipe,
  GoodNotificationCenter,
  GoodLocaleService,
} from "@cloudfrogger/goodui";
import { MailDemoStore, escapeMailText } from "./mail-store";

@Component({
  selector: "studio-mail-compose",
  standalone: true,
  hostDirectives: [GoodFillHostDirective],
  providers: [GoodAttachmentUrls],
  imports: [
    GoodWorkspaceComponent,
    GoodMailComposerComponent,
    GoodTranslatePipe,
  ],
  templateUrl: "./mail-compose.html",
})
export class MailComposeExampleComponent {
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly store = inject(MailDemoStore);
  private readonly urls = inject(GoodAttachmentUrls);
  private readonly notices = inject(GoodNotificationCenter);
  private readonly locale = inject(GoodLocaleService);
  readonly draft = signal<GoodMailDraft>({ ...GOOD_EMPTY_MAIL_DRAFT });
  readonly busy = signal(false);
  readonly ready = signal(false);
  readonly status = signal("Lokale Demo · Kein externes Postfach verbunden");
  readonly replying = !!this.route.snapshot.queryParamMap.get("reply");
  readonly title = computed(() =>
    this.replying ? "Antwort verfassen" : "Neue Nachricht",
  );
  private readonly id =
    this.route.snapshot.queryParamMap.get("draft") || crypto.randomUUID();
  private finished = false;
  private saveQueue = Promise.resolve();
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor() {
    void this.initialize();
    effect(() => {
      const draft = this.draft();
      if (!this.ready() || this.finished) return;
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        if (this.hasContent(draft))
          void this.persist({ draft, text: plainDraftText(draft.html) }).catch(
            () => this.failed(),
          );
      }, 1200);
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.timer) clearTimeout(this.timer);
      if (!this.finished && this.ready() && this.hasContent(this.draft()))
        void this.persist({
          draft: this.draft(),
          text: plainDraftText(this.draft().html),
        }).catch(() => this.failed());
    });
  }
  private async initialize() {
    const draftId = this.route.snapshot.queryParamMap.get("draft");
    if (draftId) {
      const draft = await this.store.loadDraft(draftId);
      if (draft) this.draft.set(draft);
    } else {
      const message = this.store
        .messages()
        .find((m) => m.id === this.route.snapshot.queryParamMap.get("reply"));
      if (message)
        this.draft.set({
          ...GOOD_EMPTY_MAIL_DRAFT,
          to: message.email,
          subject: /^re:/i.test(message.subject)
            ? message.subject
            : "Re: " + message.subject,
          html:
            "<p><br></p><blockquote><p>" +
            escapeMailText(message.sender) +
            " · " +
            escapeMailText(message.date) +
            "</p>" +
            message.body
              .map((text) => "<p>" + escapeMailText(text) + "</p>")
              .join("") +
            "</blockquote>",
        });
    }
    this.ready.set(true);
  }
  addFiles(files: readonly File[]) {
    this.draft.update((draft) => ({
      ...draft,
      attachments: [
        ...draft.attachments,
        ...files.map((file) => this.urls.create(file)),
      ],
    }));
  }
  removeFile(id: string) {
    /* URLs stay valid until this compose view is destroyed. */
  }
  private hasContent(draft: GoodMailDraft) {
    return !!(
      draft.to ||
      draft.subject ||
      plainDraftText(draft.html) ||
      draft.attachments.length
    );
  }
  private persist(composition: GoodMailComposition) {
    this.saveQueue = this.saveQueue
      .catch(() => {})
      .then(() => this.store.save(this.id, composition, true))
      .then(() => this.status.set("Entwurf lokal gespeichert"));
    return this.saveQueue;
  }
  private failed() {
    this.status.set("Entwurf konnte nicht gespeichert werden");
    this.notices.publish({
      title: this.locale.t("Entwurf konnte nicht gespeichert werden"),
      message: this.locale.t("Der lokale Speicher ist nicht verfügbar."),
      tone: "warning",
    });
  }
  async save(composition: GoodMailComposition, sent = false) {
    this.busy.set(true);
    if (this.timer) clearTimeout(this.timer);
    try {
      await this.saveQueue.catch(() => {});
      await this.store.save(this.id, composition, !sent);
      this.finished = true;
      this.notices.publish({
        title: this.locale.t(
          sent ? "In der Demo gesendet" : "Entwurf lokal gespeichert",
        ),
        message: this.locale.t("Es wurde keine externe E-Mail verschickt."),
        tone: "success",
      });
      void this.router.navigateByUrl("/showcase/mail");
    } catch {
      this.failed();
    } finally {
      this.busy.set(false);
    }
  }
  async leave() {
    if (this.hasContent(this.draft()))
      await this.save({
        draft: this.draft(),
        text: plainDraftText(this.draft().html),
      });
    else {
      this.finished = true;
      void this.router.navigateByUrl("/showcase/mail");
    }
  }
}
/** Angular's sanitized editor remains the source of HTML; this is only an autosave preview. */
function plainDraftText(html: string) {
  return html
    .replace(/<\/(?:p|div|blockquote)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .trim();
}
