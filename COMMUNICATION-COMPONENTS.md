# Communication and configuration components

All components are standalone exports of `@cloudfrogger/goodui`. Consumer templates need no HTML wrappers or Tailwind classes. Their renderer/CSS stays in GoodUI; application code supplies state, routing, storage and transport.

Live examples: `/showcase/chat`, `/showcase/mail/compose`, `/showcase/environment`. Live component guide: `/components/chat` and `/components/attachments`.

## Shared attachments

```ts
import {Component, inject, signal} from '@angular/core';
import {GoodAttachment, GoodAttachmentUrls, GoodAttachmentPickerComponent} from '@cloudfrogger/goodui';

@Component({
  selector: 'app-files', standalone: true,
  imports: [GoodAttachmentPickerComponent],
  providers: [GoodAttachmentUrls],
  template: `<good-attachment-picker [(items)]="files"
    accept="image/*,.pdf" [maxFiles]="5"
    (filesAdded)="add($event)" />`
})
export class FilesComponent {
  readonly files = signal<readonly GoodAttachment[]>([]);
  readonly urls = inject(GoodAttachmentUrls);
  add(files: readonly File[]) {
    this.files.update(current => [...current, ...files.map(file => this.urls.create(file))]);
  }
}
```

`GoodAttachment`: `id`, `name`, `size` (bytes), `type` (MIME), optional `url`, `file`, `alt`, `sizeLabel` (legacy/formatted metadata). Use stable IDs. URL/File data is not JSON persistence; store bytes in a blob store and hydrate URLs at the adapter boundary.

| Component/API | Contract |
| --- | --- |
| `good-attachment-picker` | Controlled `[(items)]`; native file picker and file drop target |
| `filesAdded` | Emits validated `readonly File[]`; the consumer creates models/URLs or starts its upload adapter |
| `removed` | Emits an attachment ID after removing it from the model |
| Limits | `maxFiles=10`, `maxFileBytes=25 MiB`, `maxTotalBytes=50 MiB`; atomic batch rejection |
| `accept`, `multiple`, `disabled` | MIME types, MIME wildcards or extensions; native chooser and JS checks agree |
| `showHint`, `showList`, `appearance` | Optional help/list, `list` or `tiles`; compact picker use in chat |
| `open()`, `addFiles(files)` | Programmatic chooser and shared validation entry points for paste/drop integrations |
| `good-attachment-list` | Read-only rendering; optional `removable`, `removed`, `previews`, `label`, `appearance` |
| `GoodAttachmentUrls` | View-scoped owner: `create(file)`, `release(attachment)`, `clear()`. Automatically revokes its object URLs on scope destruction |

The list previews raster images with useful alternative text. Other files stay downloadable when a safe URL exists. SVG is a normal file; received SVG/HTML is not injected. Downloads support HTTP(S) or blob URLs. Labels and errors use the locale service. File selection never uploads by itself.

A message may retain the same attachment after the composer clears. Do not revoke its URL while any message still uses it. The renderer does not revoke caller-owned URLs. Server integrations must repeat limits, content checks, authentication and authorization; client MIME values are not trusted security evidence.

## Chat layout and thread

| Component | Configuration and events |
| --- | --- |
| `good-chat-layout` | `title`, `sidebarLabel`, `showSidebar=true`, `appearance='assistant'|'messenger'`, `[(sidebarOpen)]` |
| Slots | `[goodChatSidebar]` and `[goodChatHeaderActions]`; default content contains thread/composer |
| Responsive behavior | Sidebar at desktop; existing GoodModal navigation at <=900 px, with focus/inert behavior retained |
| `good-chat-thread` | `label`, `autoScroll='smart'|'always'|'off'`, `announcement` |
| Methods | `scrollToLatest()`; `atBottom()` signal is observable |
| Scroll behavior | Bounded viewport, smart follow near the bottom, jump-to-latest action while reading earlier messages |
| Announcements | A dedicated polite/atomic live region. Pass concise status strings; streamed tokens are not all announced |

Use `GoodFillHostDirective` and `good-workspace` for a routed full-client screen. In another host application, provide a bounded flex/grid height chain with min-height:0. Components do not infer a viewport from global page chrome.

## Messages and content

| API | Meaning |
| --- | --- |
| `good-chat-message` | `author`, `role='user'|'assistant'|'peer'|'system'`, `text`, `attachments` |
| Presentation | `appearance='assistant'|'bubble'`, `format='markdown'|'text'`, `images=true` |
| Context | `quote`, `time`, ISO `dateTime`, `delivery`, `streaming` |
| Delivery values | `sending`, `sent`, `delivered`, `read`, `failed`; rendered as text, not color alone |
| Actions | `actions` accepts built-in IDs or `{id,label,icon,disabled?,pressed?}` objects; `actionSelected` emits the ID |
| Built-in action IDs | `copy`, `quote`, `edit`, `regenerate`, `like`, `dislike`; `feedback` controls like/dislike state |
| Slots | Default projected GoodUI content can extend the message body |
| `good-message-content` | Reusable outside chat: `text`, `format`, `images`, `copyableCode` |
| `good-message-inline` | Inline safe formatting for `text`; useful in other framework renderers |

The Markdown subset supports paragraphs, six heading levels (rendered below the page h1), flat ordered/unordered lists, multiline block quotes, fenced code with language metadata, bold, emphasis, inline code, links, standalone images and bare HTTP(S) links. It is not a full CommonMark parser. Raw HTML stays escaped text. Unsafe URL schemes are rejected. Plain-text mode does not apply Markdown. Code uses the existing lazy `good-code-block` highlighter; no new parser/highlighting dependency was added.

External images may make requests to their URLs; set `images=false` for privacy-sensitive received messages until an application proxy/consent policy is in place. For `good-chat-message`, this also disables attachment previews; the standalone attachment list exposes its own `previews` option. The framework does not fetch link previews, execute code, evaluate HTML or infer attachment content.

## Composer

`good-chat-composer` is transport-independent. It exposes:

- `[(value)]` and `[(attachments)]` for controlled state.
- `submitted: GoodChatSubmission` containing `{text, attachments}`. The application clears the draft after accepting it.
- `busy` switches Send to Stop; `stopped` requests cancellation from the application's stream adapter.
- `filesAdded`, `attachmentRemoved`; file selection, drop and image/file paste share attachment validation.
- `replyTo`, `replyDismissed` for quote context; the application decides how reply references are stored.
- `sendOn='enter'|'mod-enter'`, `maxLength=20000`, `disabled`, `label`, `placeholder`, `sendLabel`, `hint`.
- `formatting=true`, `allowAttachments=true`, `accept` and the same three attachment limits as the picker.
- `appearance='assistant'|'messenger'`, `[goodChatComposerTools]` slot and `focus()`.

Shift+Enter inserts a line break. Enter submission respects IME composition and repeat protection. Textarea height grows to a bounded 180 px, then scrolls. A paused or failed stream does not clear an unsent draft. Rendering Stop does not cancel a network request by itself; handle `stopped` with AbortController or the transport's equivalent.

### Customization tokens

Component CSS supports `--good-chat-sidebar-width`, `--good-chat-content-width`, `--good-chat-font-size`, `--good-chat-sidebar-background`, `--good-chat-user-background`, `--good-chat-peer-background`, `--good-chat-thread-background`, `--good-chat-composer-border`, `--good-chat-composer-background`, `--good-chat-composer-radius`. Defaults use the active GoodUI semantic palette. Configure these in an integrating application's theme stylesheet; example templates still need no classes/styles.

The messenger example reuses exactly the same message/composer/attachment types. A WhatsApp-like adapter can supply peer names, timestamps, delivery state and actions without depending on an AI response schema.

## Full mail composition

`good-mail-composer` is a full compose screen, not a modal:

| Input/output | Contract |
| --- | --- |
| `[(value)]` | `GoodMailDraft`: `to`, `cc`, `bcc`, `subject`, `html`, `attachments` |
| `submitted`, `draftSaved` | `GoodMailComposition`: `{draft, text}`; text comes from the rendered rich editor |
| `cancelled` | User leaves via the back/close action; the application decides whether to persist |
| `filesAdded`, `attachmentRemoved` | Same file event contract as chat |
| Configuration | `title`, `sendLabel`, `status`, `busy` and file count/size limits |
| Validation | One or more comma/semicolon-separated bare email addresses; optional Cc/Bcc, required To/subject, text or attachment for sending |

Draft saving allows incomplete addresses/subjects. The editor keeps existing GoodUI formatting/history/sanitization. Desktop uses a main editor and attachment sidebar; mobile uses one scroll flow with attachments below the editor. Save/Send remain reachable in the screen header and icon-only Save retains its accessible name.

The Studio routes initialize reply recipients, a single `Re:` prefix and the quoted original. Drafts autosave after 1.2 seconds and reopen from the draft folder. Metadata uses LocalStorage, bytes use IndexedDB. Save failures keep the editor open. Removing attachments and resaving prunes old unreferenced blobs; complete account deletion/retention policies are outside this demo. All “send” actions are explicitly local simulations.

Roundcube's compose workflow was used as the behavioral reference: https://docs.roundcube.net/doc/help/1.1/en_US/mail/compose.html .

## Configuration form

`good-radio-group` adds `appearance='cards'`; old appearances and CVA behavior remain intact. Options can include an icon, label, description and disabled state. It still uses native same-name radio inputs, preserving keyboard navigation and Angular forms. Selection uses a boundary and native indicator rather than color alone. Decorative icons are omitted on narrow screens to reduce vertical space.

The environment example demonstrates composition from existing `good-form`, `good-group`, `good-expandable`, `good-basic-table`, fields and alerts. Comparison data, account/KMS/bucket rules and the resulting summary belong to the application. No AWS SDK, account lookup or cloud mutation is included.
