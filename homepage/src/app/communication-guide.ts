import { Component } from "@angular/core";
import {
  GoodMainViewComponent,
  GoodHeading1Component,
  GoodParagraphComponent,
  GoodStackComponent,
  GoodGroupComponent,
  GoodCodeBlockComponent,
  GoodLinkComponent,
  GoodMessageContentComponent,
  GoodChatMessageComponent,
  GoodTranslatePipe,
} from "@cloudfrogger/goodui";
@Component({
  selector: "studio-communication-guide",
  standalone: true,
  imports: [
    GoodMainViewComponent,
    GoodHeading1Component,
    GoodParagraphComponent,
    GoodStackComponent,
    GoodGroupComponent,
    GoodCodeBlockComponent,
    GoodLinkComponent,
    GoodMessageContentComponent,
    GoodChatMessageComponent,
    GoodTranslatePipe,
  ],
  template: ` <good-main-view layout="page"
    ><good-stack gap="large">
      <good-heading-1>{{ "Kommunikationsbausteine" | goodT }}</good-heading-1>
      <good-paragraph>{{
        "Dieselben Inhalte lassen sich als Assistent, Messenger oder Mail darstellen. GoodUI verwaltet Darstellung und Interaktion; Daten, Transport und Berechtigungen bleiben in der Anwendung."
          | goodT
      }}</good-paragraph>
      <good-stack direction="responsive"
        ><good-link route="/showcase/chat">{{
          "Chat-Beispiel öffnen" | goodT
        }}</good-link
        ><good-link route="/showcase/mail/compose">{{
          "Mail verfassen" | goodT
        }}</good-link
        ><good-link route="/showcase/environment">{{
          "Konfigurationsformular öffnen" | goodT
        }}</good-link></good-stack
      >
      <good-group [title]="'Sichere Nachrichteninhalte' | goodT"
        ><good-message-content [text]="content" /><good-paragraph>{{
          "Unterstützt: Absätze, Überschriften, Listen, Zitate, Codeblöcke, Hervorhebungen, Links und Bilder. HTML wird als Text behandelt; ausführbare URL-Protokolle werden verworfen."
            | goodT
        }}</good-paragraph></good-group
      >
      <good-group [title]="'Zwei Darstellungen, dieselbe Nachricht' | goodT"
        ><good-stack gap="large"
          ><good-chat-message
            author="GoodUI"
            [text]="sample"
            [actions]="[]" /><good-chat-message
            author="Mila"
            appearance="bubble"
            role="user"
            [text]="sample"
            delivery="read"
            [actions]="[]" /></good-stack
      ></good-group>
      <good-group [title]="'Komposition' | goodT"
        ><good-code-block language="html" [code]="example" /><good-paragraph>{{
          "Die Anwendung reagiert auf submitted, stopped und actionSelected. Nachrichten sind normale Daten; GoodUI schreibt keine KI- oder Messenger-API vor."
            | goodT
        }}</good-paragraph></good-group
      >
      <good-group [title]="'Anhänge gemeinsam verwenden' | goodT"
        ><good-code-block
          language="typescript"
          [code]="attachments"
        /><good-paragraph>{{
          "Dateiauswahl, Drag-and-drop, Größenlimits und Entfernen verwenden dieselben Bausteine in Mail und Chat. URLs gehören dem Aufrufer; sie werden beim Beenden seiner Ansicht freigegeben."
            | goodT
        }}</good-paragraph></good-group
      >
    </good-stack></good-main-view
  >`,
})
export class CommunicationGuideComponent {
  readonly sample = '**GoodUI** · `appearance="assistant" | "bubble"`';
  readonly content =
    "## GoodUI\n\n**Text**, `Code` und [Angular](https://angular.dev).\n\n> Inhalt und Transport bleiben getrennt.\n\n```typescript\nconst attachments = signal<GoodAttachment[]>([]);\n```";
  readonly example =
    '<good-chat-layout title="Support" appearance="messenger">\n  <good-nav-list goodChatSidebar [items]="chats" />\n  <good-chat-thread [announcement]="status">\n    @for (message of messages(); track message.id) {\n      <good-chat-message [author]="message.author"\n        [text]="message.text" [attachments]="message.attachments"\n        appearance="bubble" (actionSelected)="onAction(message, $event)" />\n    }\n  </good-chat-thread>\n  <good-chat-composer [(value)]="draft" [(attachments)]="attachments"\n    [busy]="streaming()" (submitted)="send($event)"\n    (filesAdded)="addFiles($event)" (stopped)="stop()" />\n</good-chat-layout>';
  readonly attachments =
    "// Scope the URL owner to your view, not to the app singleton.\nproviders: [GoodAttachmentUrls]\n\nreadonly urls = inject(GoodAttachmentUrls);\nreadonly attachments = signal<readonly GoodAttachment[]>([]);\n\naddFiles(files: readonly File[]) {\n  this.attachments.update(items => [\n    ...items, ...files.map(file => this.urls.create(file))\n  ]);\n}";
}
