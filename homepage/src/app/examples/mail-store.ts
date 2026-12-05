import { DestroyRef, Injectable, effect, inject, signal } from "@angular/core";
import {
  GoodAttachment,
  GoodMailComposition,
  GoodMailDraft,
  GoodMailMessage,
  GoodLocaleService,
  GoodNotificationCenter,
} from "@cloudfrogger/goodui";
import { MAIL_SEED } from "./mail-data";

/** Local demo adapter; replace this service with an authenticated mail API in a real app. */
@Injectable({ providedIn: "root" })
export class MailDemoStore {
  private readonly locale = inject(GoodLocaleService);
  private readonly notices = inject(GoodNotificationCenter);
  private readonly urls = new Map<string, GoodAttachment>();
  private readonly savedFileIds = new Set<string>();
  readonly messages = signal<GoodMailMessage[]>(this.load());
  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const file of this.urls.values())
        if (file.url) URL.revokeObjectURL(file.url);
    });
    effect(() => {
      try {
        this.persistMessages(this.messages());
      } catch {
        this.notices.publish({
          title: this.locale.t("Entwurf konnte nicht gespeichert werden"),
          message: this.locale.t("Der lokale Speicher ist nicht verfügbar."),
          tone: "warning",
        });
      }
    });
  }
  private persistMessages(messages: readonly GoodMailMessage[]) {
    localStorage.setItem(
      "goodui-mail-demo-v1",
      JSON.stringify(
        messages.map((message) => ({
          ...message,
          attachments: message.attachments?.map(({ url, ...file }) => file),
        })),
      ),
    );
  }
  private load(): GoodMailMessage[] {
    try {
      const data = JSON.parse(
        localStorage.getItem("goodui-mail-demo-v1") || "null",
      );
      return Array.isArray(data) &&
        data.every((m) => m.id && Array.isArray(m.body))
        ? data
        : structuredClone(MAIL_SEED);
    } catch {
      return structuredClone(MAIL_SEED);
    }
  }
  private database(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("goodui-mail-files", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("files");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("IndexedDB blocked"));
    });
  }
  private async file(id: string, file?: File): Promise<File | undefined> {
    const db = await this.database();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("files", file ? "readwrite" : "readonly");
        const request = file
          ? tx.objectStore("files").put(file, id)
          : tx.objectStore("files").get(id);
        let result: File | undefined;
        request.onsuccess = () =>
          (result =
            request.result instanceof Blob
              ? (request.result as File)
              : undefined);
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }
  async attachments(
    message: GoodMailMessage,
  ): Promise<readonly GoodAttachment[]> {
    const result: GoodAttachment[] = [];
    for (const meta of message.attachments || []) {
      const id = meta.id || message.id + ":" + meta.name;
      let attachment = this.urls.get(id);
      if (!attachment) {
        let file: File | undefined;
        try {
          file = meta.id ? await this.file(meta.id) : undefined;
        } catch {
          /* Metadata remains readable even when IndexedDB is unavailable. */
        }
        attachment = {
          id,
          name: meta.name,
          size: meta.bytes || 0,
          type: meta.type || "",
          file,
          url: file ? URL.createObjectURL(file) : undefined,
        };
        this.urls.set(id, attachment);
        if (file) this.savedFileIds.add(id);
      }
      result.push(attachment);
    }
    return result;
  }
  async hydrate(id: string) {
    const message = this.messages().find((m) => m.id === id);
    if (!message) return;
    const attachments = await this.attachments(message);
    this.messages.update((all) =>
      all.map((m) =>
        m.id === id
          ? {
              ...m,
              attachments: m.attachments?.map((meta, index) => ({
                ...meta,
                url: attachments[index]?.url,
              })),
            }
          : m,
      ),
    );
  }
  async loadDraft(id: string): Promise<GoodMailDraft | null> {
    const message = this.messages().find(
      (m) => m.id === id && m.folder === "drafts",
    );
    if (!message) return null;
    return {
      to: message.recipient,
      cc: message.cc || "",
      bcc: message.bcc || "",
      subject: message.subject,
      html:
        message.html ||
        message.body
          .map((text) => "<p>" + escapeMailText(text) + "</p>")
          .join(""),
      attachments: await this.attachments(message),
    };
  }
  async save(id: string, composition: GoodMailComposition, draft: boolean) {
    const value = composition.draft;
    for (const attachment of value.attachments)
      if (attachment.file && !this.savedFileIds.has(attachment.id)) {
        await this.file(attachment.id, attachment.file);
        this.savedFileIds.add(attachment.id);
      }
    const message: GoodMailMessage = {
      id,
      sender: "Dein Workspace",
      email: "du@example.test",
      recipient: value.to,
      cc: value.cc,
      bcc: value.bcc,
      subject: value.subject,
      html: value.html,
      preview: composition.text.slice(0, 100),
      body: [composition.text],
      time: this.locale.date(new Date(), {
        hour: "2-digit",
        minute: "2-digit",
      }),
      date: this.locale.date(new Date()),
      read: true,
      starred: false,
      folder: draft ? "drafts" : "sent",
      attachments: value.attachments.map((file) => ({
        id: file.id,
        name: file.name,
        size:
          this.locale.number(file.size / 1024, { maximumFractionDigits: 0 }) +
          " KB",
        bytes: file.size,
        type: file.type,
      })),
    };
    const previous = this.messages().find((entry) => entry.id === id);
    const next = [
      message,
      ...this.messages().filter((entry) => entry.id !== id),
    ];
    this.persistMessages(next);
    this.messages.set(next);
    const unused = (previous?.attachments || []).flatMap((file) =>
      file.id &&
      !next.some((entry) =>
        entry.attachments?.some((other) => other.id === file.id),
      )
        ? [file.id]
        : [],
    );
    if (unused.length) void this.removeUnusedFiles(unused).catch(() => {});
  }
  private async removeUnusedFiles(ids: readonly string[]) {
    const db = await this.database();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("files", "readwrite");
        for (const id of ids) tx.objectStore("files").delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
      for (const id of ids) {
        const file = this.urls.get(id);
        if (file?.url) URL.revokeObjectURL(file.url);
        this.urls.delete(id);
        this.savedFileIds.delete(id);
      }
    } finally {
      db.close();
    }
  }
}
export function escapeMailText(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
