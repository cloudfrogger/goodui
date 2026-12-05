import {
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import {
  GoodAttachment,
  GoodAttachmentUrls,
  GoodChatAction,
  GoodChatSubmission,
  GoodChatLayoutComponent,
  GoodChatThreadComponent,
  GoodChatMessageComponent,
  GoodChatComposerComponent,
  GoodFillHostDirective,
  GoodWorkspaceComponent,
  GoodStackComponent,
  GoodButtonComponent,
  GoodNavListComponent,
  GoodInputComponent,
  GoodSelectComponent,
  GoodHeading2Component,
  GoodParagraphComponent,
  GoodHintComponent,
  GoodActionGroupComponent,
  GoodExampleSourceComponent,
  GoodTranslatePipe,
  GoodLocaleService,
  GoodNotificationCenter,
  LucidePlus,
  LucideSearch,
  LucideCode2,
  LucideMessageSquare,
} from "@cloudfrogger/goodui";
import { exampleSources } from "./source.generated";
interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "peer";
  text: string;
  at: Date;
  attachments: readonly GoodAttachment[];
  quote?: string;
  feedback?: "like" | "dislike" | null;
}
interface Conversation {
  id: string;
  title: string;
  messages: readonly ChatMessage[];
}
@Component({
  selector: "studio-chat-example",
  standalone: true,
  hostDirectives: [GoodFillHostDirective],
  providers: [GoodAttachmentUrls],
  imports: [
    GoodWorkspaceComponent,
    GoodChatLayoutComponent,
    GoodChatThreadComponent,
    GoodChatMessageComponent,
    GoodChatComposerComponent,
    GoodStackComponent,
    GoodButtonComponent,
    GoodNavListComponent,
    GoodInputComponent,
    GoodSelectComponent,
    GoodHeading2Component,
    GoodParagraphComponent,
    GoodHintComponent,
    GoodActionGroupComponent,
    GoodExampleSourceComponent,
    GoodTranslatePipe,
  ],
  templateUrl: "./chat.html",
})
export class ChatExampleComponent {
  readonly locale = inject(GoodLocaleService);
  private readonly notices = inject(GoodNotificationCenter);
  private readonly urls = inject(GoodAttachmentUrls);
  readonly composer = viewChild.required(GoodChatComposerComponent);
  readonly thread = viewChild.required(GoodChatThreadComponent);
  readonly source = exampleSources.chat;
  readonly icons = {
    plus: LucidePlus,
    search: LucideSearch,
    code: LucideCode2,
  };
  readonly layout = signal("assistant");
  readonly sidebarOpen = signal(false);
  readonly search = signal("");
  readonly draft = signal("");
  readonly attachments = signal<readonly GoodAttachment[]>([]);
  readonly quote = signal("");
  readonly editing = signal<string | null>(null);
  readonly active = signal("goodui-design");
  readonly busy = signal(false);
  readonly streamingId = signal<string | null>(null);
  readonly announcement = signal("");
  readonly appearanceOptions = [
    { value: "assistant", label: "Assistent" },
    { value: "messenger", label: "Messenger" },
  ];
  readonly conversations = signal<readonly Conversation[]>(this.seed());
  readonly current = computed(() =>
    this.conversations().find((chat) => chat.id === this.active())!,
  );
  readonly history = computed(() =>
    this.conversations()
      .filter((chat) =>
        chat.title
          .toLocaleLowerCase()
          .includes(this.search().toLocaleLowerCase()),
      )
      .map((chat) => ({
        id: chat.id,
        label: chat.title,
        icon: LucideMessageSquare,
      })),
  );
  readonly composerHint = computed(() =>
    this.editing()
      ? "Bearbeitung: Nachfolgende Antworten werden ersetzt."
      : "Lokale Demo · Keine KI-Verbindung",
  );
  private timer: ReturnType<typeof setTimeout> | undefined;
  private generation = 0;
  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.timer) clearTimeout(this.timer);
    });
  }
  private seed(): readonly Conversation[] {
    return [
      {
        id: "goodui-design",
        title: this.locale.t("Ein Workspace, zwei Ansichten"),
        messages: [
          {
            id: "u1",
            role: "user",
            text: this.locale.t(
              "Wie kann ich mit denselben GoodUI-Bausteinen einen Assistenten und einen Messenger gestalten?",
            ),
            at: new Date("2026-12-05T09:30:00"),
            attachments: [],
          },
          {
            id: "a1",
            role: "assistant",
            text:
              this.locale.t(
                "Die Inhalte bleiben gleich. Du veränderst Layout und Darstellung über die Komponenten-API.",
              ) +
              "\n\n## " +
              this.locale.t("Nachrichten als Bausteine") +
              "\n\n" +
              this.locale.t(
                "**Text, Bilder, Code und Zitate** gehören zur Nachricht. Navigation und Eingabe bleiben davon unabhängig.",
              ) +
              "\n\n> " +
              this.locale.t(
                "Eine gute Unterhaltung braucht Raum für Inhalt und eine Eingabe, die erreichbar bleibt.",
              ) +
              '\n\n```html\n<good-chat-message\n  author="Mila"\n  appearance="bubble"\n  [text]="message.text"\n  [attachments]="message.attachments"\n/>\n```\n\n' +
              this.locale.t(
                "Wechsle oben zu **Messenger**, um dieselbe Unterhaltung in Sprechblasen zu sehen.",
              ) +
              "\n\n" +
              this.locale.t(
                "Die [Angular-Dokumentation](https://angular.dev/guide/components) beschreibt die Komposition von Komponenten.",
              ),
            at: new Date("2026-12-05T09:30:10"),
            attachments: [],
          },
        ],
      },
      {
        id: "image-review",
        title: this.locale.t("Bild und Layout besprechen"),
        messages: [
          {
            id: "u2",
            role: "user",
            text:
              this.locale.t("Hier ist mein Layoutentwurf. Was fällt dir auf?") +
              "\n\n![" +
              this.locale.t(
                "Schematischer Workspace mit Navigation, Verlauf und Eingabe",
              ) +
              "](" +
              new URL("chat-layout-preview.svg", window.location.href).href +
              ")",
            at: new Date("2026-12-05T08:15:00"),
            attachments: [
              {
                id: "preview-layout",
                name: "workspace-preview.svg",
                type: "image/svg+xml",
                size: 4200,
                url: new URL("chat-layout-preview.svg", window.location.href)
                  .href,
                alt: this.locale.t(
                  "Schematischer Workspace mit Navigation, Verlauf und Eingabe",
                ),
              },
            ],
          },
          {
            id: "a2",
            role: "assistant",
            text:
              this.locale.t(
                "Die drei Bereiche sind klar getrennt. Auf Mobilgeräten wird die seitliche Navigation als Dialog geöffnet, während Verlauf und Eingabe den verfügbaren Platz nutzen.",
              ) +
              "\n\n- " +
              this.locale.t(
                "Eine gemeinsame Inhaltsbreite für Nachrichten und Eingabe.",
              ) +
              "\n- " +
              this.locale.t("Code bleibt innerhalb der Nachricht scrollbar.") +
              "\n- " +
              this.locale.t(
                "Anhänge sind auch ohne Farbe eindeutig beschriftet.",
              ),
            at: new Date("2026-12-05T08:15:10"),
            attachments: [],
          },
        ],
      },
    ];
  }
  newConversation() {
    this.stop();
    const id = crypto.randomUUID();
    this.conversations.update((chats) => [
      { id, title: this.locale.t("Neuer Chat"), messages: [] },
      ...chats,
    ]);
    this.select(id);
  }
  select(id: string) {
    this.stop();
    this.active.set(id);
    this.draft.set("");
    this.attachments.set([]);
    this.quote.set("");
    this.editing.set(null);
    this.sidebarOpen.set(false);
    requestAnimationFrame(() => this.thread().scrollToLatest());
  }
  addFiles(files: readonly File[]) {
    this.attachments.update((items) => [
      ...items,
      ...files.map((file) => this.urls.create(file)),
    ]);
  }
  removeFile(id: string) {
    /* The same attachment may already belong to a message; scoped URLs survive until view destruction. */
  }
  usePrompt(text: string) {
    this.draft.set(this.locale.t(text));
    this.composer().focus();
  }
  time(message: ChatMessage) {
    return this.locale.date(message.at, { hour: "2-digit", minute: "2-digit" });
  }
  actions(message: ChatMessage): readonly GoodChatAction[] {
    return message.role === "user"
      ? ["copy", "quote", "edit"]
      : ["copy", "quote", "regenerate", "like", "dislike"];
  }
  async action(message: ChatMessage, action: string) {
    if (action === "copy") {
      try {
        await navigator.clipboard.writeText(message.text);
        this.announcement.set("Nachricht kopiert");
      } catch {
        this.notices.publish({
          title: this.locale.t("Kopieren fehlgeschlagen"),
          message: this.locale.t(
            "Bitte den Text direkt auswählen und kopieren.",
          ),
          tone: "warning",
        });
      }
      return;
    }
    if (this.busy()) return;
    if (action === "quote") {
      this.quote.set(message.text.slice(0, 600));
      this.composer().focus();
    } else if (action === "edit") {
      this.editing.set(message.id);
      this.draft.set(message.text);
      this.attachments.set(message.attachments);
      this.quote.set(message.quote || "");
      this.composer().focus();
    } else if (action === "regenerate") {
      const messages = this.current().messages,
        index = messages.findIndex((item) => item.id === message.id);
      const parent = messages
        .slice(0, index)
        .reverse()
        .find((item) => item.role === "user");
      if (parent) {
        this.updateMessages(messages.slice(0, index));
        this.generate(parent);
      }
    } else if (action === "like" || action === "dislike")
      this.updateMessages(
        this.current().messages.map((item) =>
          item.id === message.id
            ? { ...item, feedback: item.feedback === action ? null : action }
            : item,
        ),
      );
  }
  submit(event: GoodChatSubmission) {
    if (this.busy()) return;
    const messages = this.current().messages;
    const editIndex = messages.findIndex(
      (message) => message.id === this.editing(),
    );
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: event.text,
      attachments: event.attachments,
      quote: this.quote() || undefined,
      at: new Date(),
    };
    this.updateMessages([
      ...(editIndex >= 0 ? messages.slice(0, editIndex) : messages),
      message,
    ]);
    if (!messages.length)
      this.conversations.update((chats) =>
        chats.map((chat) =>
          chat.id === this.active()
            ? {
                ...chat,
                title:
                  event.text.slice(0, 45) ||
                  event.attachments[0]?.name ||
                  this.locale.t("Neuer Chat"),
              }
            : chat,
        ),
      );
    this.draft.set("");
    this.attachments.set([]);
    this.quote.set("");
    this.editing.set(null);
    this.thread().scrollToLatest();
    this.generate(message);
  }
  private updateMessages(messages: readonly ChatMessage[]) {
    const id = this.active();
    this.conversations.update((chats) =>
      chats.map((chat) => (chat.id === id ? { ...chat, messages } : chat)),
    );
  }
  private generate(parent: ChatMessage) {
    const id = crypto.randomUUID(),
      chatId = this.active(),
      generation = ++this.generation;
    const reply = this.answer(parent);
    this.updateMessages([
      ...this.current().messages,
      { id, role: "assistant", text: "", attachments: [], at: new Date() },
    ]);
    this.busy.set(true);
    this.streamingId.set(id);
    this.announcement.set("Antwort wird geschrieben");
    let cursor = 0;
    const step = () => {
      if (generation !== this.generation) return;
      cursor = Math.min(reply.length, cursor + 18);
      this.conversations.update((chats) =>
        chats.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: chat.messages.map((message) =>
                  message.id === id
                    ? { ...message, text: reply.slice(0, cursor) }
                    : message,
                ),
              }
            : chat,
        ),
      );
      if (cursor < reply.length) this.timer = setTimeout(step, 28);
      else {
        this.busy.set(false);
        this.streamingId.set(null);
        this.announcement.set("Antwort vollständig");
      }
    };
    this.timer = setTimeout(step, 120);
  }
  private answer(parent: ChatMessage) {
    return (
      this.locale.t(
        "Das ist eine simulierte Antwort, um die Chat-Komponenten zu erproben.",
      ) +
      "\n\n" +
      (parent.attachments.length
        ? this.locale.t(
            "Deine Anhänge werden lokal angezeigt. Ihr Inhalt wird in dieser Demo nicht ausgewertet.",
          ) + "\n\n"
        : "") +
      "## " +
      this.locale.t("So setzt du es mit GoodUI um") +
      "\n\n" +
      this.locale.t(
        "Die Anwendung liefert Daten und Ereignisse. GoodUI übernimmt Darstellung, Tastaturbedienung und responsive Anordnung.",
      ) +
      "\n\n- `good-chat-layout`: " +
      this.locale.t("Navigation und Arbeitsbereich") +
      "\n- `good-chat-thread`: " +
      this.locale.t("Verlauf mit intelligentem Nachscrollen") +
      "\n- `good-chat-composer`: " +
      this.locale.t("Eingabe mit Anhängen und Zitaten") +
      '\n\n```typescript\nconst message = {\n  role: "user",\n  text: "Hallo GoodUI",\n  attachments: []\n};\n```\n\n> ' +
      this.locale.t(
        "Die Verbindung zu einem KI-Dienst oder Messenger bleibt Aufgabe deiner Anwendung.",
      ) +
      "\n\n" +
      this.locale.t(
        "Probiere **Zitieren**, **Bearbeiten** oder **Antwort stoppen** aus. Du kannst auch ein Bild einfügen oder eine Datei anhängen.",
      )
    );
  }
  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.generation++;
    if (this.busy()) {
      const id = this.streamingId();
      this.updateMessages(
        this.current().messages.map((message) =>
          message.id === id && !message.text
            ? { ...message, text: this.locale.t("Antwort gestoppt") }
            : message,
        ),
      );
      this.announcement.set("Antwort gestoppt");
      this.busy.set(false);
      this.streamingId.set(null);
    }
  }
}
