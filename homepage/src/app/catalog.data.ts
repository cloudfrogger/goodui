export const categories = [{"name": "Grundlagen", "icon": "Type", "description": "Typografie und Layout"}, {"name": "Navigation", "icon": "PanelLeft", "description": "Struktur und Orientierung"}, {"name": "Aktionen", "icon": "MousePointer2", "description": "Befehle und Auswahl"}, {"name": "Eingaben", "icon": "TextCursorInput", "description": "Formulare und Validierung"}, {"name": "Daten", "icon": "Table2", "description": "Daten, Status und Abläufe"}, {"name": "Datum & Zeit", "icon": "CalendarDays", "description": "Planung und Termine"}, {"name": "Inhalte", "icon": "FileText", "description": "Editoren, Dateien und Medien"}, {"name": "Visualisierung", "icon": "ChartNoAxesCombined", "description": "Diagramme und Karten"}, {"name": "Oberflächen", "icon": "PanelsTopLeft", "description": "Dialoge und Arbeitsbereiche"}];
export const families = [
  {
    "id": "typography",
    "label": "Typografie",
    "category": "Grundlagen",
    "icon": "Type",
    "route": "/getting-started/typography",
    "selectors": [
      "good-citation",
      "good-error-text",
      "good-eyebrow",
      "good-field-label",
      "good-form-field",
      "good-heading-1",
      "good-heading-2",
      "good-heading-3",
      "good-heading-4",
      "good-heading-5",
      "good-heading-6",
      "good-heading-7",
      "good-heading-group",
      "good-hint",
      "good-inline-image",
      "good-paragraph",
      "good-prose",
      "good-section",
      "good-separator",
      "good-summary"
    ]
  },
  {
    "id": "labels",
    "label": "Beschriftungen",
    "category": "Grundlagen",
    "icon": "Type",
    "route": "/components/labels",
    "selectors": [
      "form[goodForm]"
    ]
  },
  {
    "id": "groups",
    "label": "Gruppen & Spalten",
    "category": "Grundlagen",
    "icon": "Type",
    "route": "/components/groups",
    "selectors": [
      "div[goodDetailRow]",
      "good-columns",
      "good-detail-list",
      "good-form-row",
      "good-group",
      "good-column"
    ]
  },
  {
    "id": "cards",
    "label": "Cards",
    "category": "Grundlagen",
    "icon": "Type",
    "route": "/components/cards",
    "selectors": [
      "[goodCardActions]",
      "good-card",
      "good-card-footer",
      "good-card-header"
    ]
  },
  {
    "id": "links",
    "label": "Links",
    "category": "Grundlagen",
    "icon": "Type",
    "route": "/components/links",
    "selectors": [
      "good-link"
    ]
  },
  {
    "id": "color-scheme",
    "label": "Farbpalette",
    "category": "Grundlagen",
    "icon": "Type",
    "route": "/getting-started/color-scheme",
    "selectors": []
  },
  {
    "id": "default-shell",
    "label": "App Shell",
    "category": "Navigation",
    "icon": "PanelLeft",
    "route": "/getting-started/layout/default-shell",
    "selectors": [
      "good-app-header",
      "good-app-shell",
      "good-brand-icon",
      "good-main-view",
      "good-subnav"
    ]
  },
  {
    "id": "sidebar",
    "label": "Sidebar",
    "category": "Navigation",
    "icon": "PanelLeft",
    "route": "/getting-started/layout/sidebar",
    "selectors": [
      "good-sidebar",
      "good-sidebar-footer",
      "good-sidebar-item",
      "good-sidebar-menu-container",
      "good-sidebar-submenu-group",
      "good-sidebar-submenu-item"
    ]
  },
  {
    "id": "header-menu",
    "label": "Header-Menüs",
    "category": "Navigation",
    "icon": "PanelLeft",
    "route": "/components/header-menu",
    "selectors": [
      "good-header-dropdown-item",
      "good-header-dropdown-menu",
      "good-header-menu",
      "good-header-menu-item",
      "good-header-submenu"
    ]
  },
  {
    "id": "header-actions",
    "label": "Suche & Benutzer",
    "category": "Navigation",
    "icon": "PanelLeft",
    "route": "/components/header-actions",
    "selectors": [
      "good-avatar",
      "good-avatar-menu-item",
      "good-header-actions",
      "good-header-avatar",
      "good-header-notification",
      "good-header-search",
      "good-header-themetoggle"
    ]
  },
  {
    "id": "breadcrumbs",
    "label": "Breadcrumbs",
    "category": "Navigation",
    "icon": "PanelLeft",
    "route": "/components/breadcrumbs",
    "selectors": [
      "good-breadcrumbs"
    ]
  },
  {
    "id": "tabs",
    "label": "Tabs",
    "category": "Navigation",
    "icon": "PanelLeft",
    "route": "/components/tabs",
    "selectors": [
      "good-tab",
      "good-tabs"
    ]
  },
  {
    "id": "buttons",
    "label": "Buttons",
    "category": "Aktionen",
    "icon": "MousePointer2",
    "route": "/components/buttons",
    "selectors": [
      "good-button"
    ]
  },
  {
    "id": "action-groups",
    "label": "Aktionsgruppen",
    "category": "Aktionen",
    "icon": "MousePointer2",
    "route": "/components/action-groups",
    "selectors": [
      "good-action-group"
    ]
  },
  {
    "id": "action-bars",
    "label": "Aktionsleisten",
    "category": "Aktionen",
    "icon": "MousePointer2",
    "route": "/components/action-bars",
    "selectors": [
      "good-action-bar"
    ]
  },
  {
    "id": "dropdowns",
    "label": "Dropdowns",
    "category": "Aktionen",
    "icon": "MousePointer2",
    "route": "/components/dropdowns",
    "selectors": [
      "[goodDropdownFooter]",
      "[goodDropdownHeader]",
      "good-action-menu",
      "good-dropdown"
    ]
  },
  {
    "id": "inputs",
    "label": "Texteingaben",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/inputs",
    "selectors": [
      "good-input"
    ]
  },
  {
    "id": "textareas",
    "label": "Textareas",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/textareas",
    "selectors": [
      "good-textarea"
    ]
  },
  {
    "id": "email-inputs",
    "label": "E-Mail",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/email-inputs",
    "selectors": [
      "good-input-email"
    ]
  },
  {
    "id": "phone-inputs",
    "label": "Telefonnummern",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/phone-inputs",
    "selectors": [
      "good-input-phone"
    ]
  },
  {
    "id": "number-inputs",
    "label": "Zahlen",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/number-inputs",
    "selectors": [
      "good-number-input"
    ]
  },
  {
    "id": "currency-inputs",
    "label": "Währungen",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/currency-inputs",
    "selectors": [
      "good-currency-input"
    ]
  },
  {
    "id": "pin-inputs",
    "label": "PIN-Eingabe",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/pin-inputs",
    "selectors": [
      "good-pin-input"
    ]
  },
  {
    "id": "time-inputs",
    "label": "Uhrzeiten",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/time-inputs",
    "selectors": [
      "good-input-time"
    ]
  },
  {
    "id": "selects",
    "label": "Select & Länder",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/selects",
    "selectors": [
      "good-select",
      "good-select-country"
    ]
  },
  {
    "id": "listboxes",
    "label": "Listbox",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/listboxes",
    "selectors": [
      "good-listbox",
      "ng-template[goodListboxItem]"
    ]
  },
  {
    "id": "switches",
    "label": "Switches",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/switches",
    "selectors": [
      "good-switch"
    ]
  },
  {
    "id": "checkboxes",
    "label": "Checkboxes",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/checkboxes",
    "selectors": [
      "good-checkbox"
    ]
  },
  {
    "id": "radio-groups",
    "label": "Radio Groups",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/radio-groups",
    "selectors": [
      "good-radio-group"
    ]
  },
  {
    "id": "range-sliders",
    "label": "Range Slider",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/range-sliders",
    "selectors": [
      "good-range-slider"
    ]
  },
  {
    "id": "ratings",
    "label": "Bewertungen",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/ratings",
    "selectors": [
      "good-rating"
    ]
  },
  {
    "id": "select-font",
    "label": "Schriftwahl",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/select-font",
    "selectors": [
      "good-select-font"
    ]
  },
  {
    "id": "color-controls",
    "label": "Farbauswahl",
    "category": "Eingaben",
    "icon": "TextCursorInput",
    "route": "/components/color-controls",
    "selectors": [
      "good-color-controls",
      "good-color-picker"
    ]
  },
  {
    "id": "tables",
    "label": "Datentabellen",
    "category": "Daten",
    "icon": "Table2",
    "route": "/components/tables",
    "selectors": [
      "good-table",
      "ng-template[goodTableCell]",
      "ng-template[goodTableEmpty]"
    ]
  },
  {
    "id": "badges",
    "label": "Badges",
    "category": "Daten",
    "icon": "Table2",
    "route": "/components/badges",
    "selectors": [
      "good-badge"
    ]
  },
  {
    "id": "status-icons",
    "label": "Statusanzeigen",
    "category": "Daten",
    "icon": "Table2",
    "route": "/components/status-icons",
    "selectors": [
      "good-status-icon",
      "good-icon"
    ]
  },
  {
    "id": "progress",
    "label": "Fortschritt",
    "category": "Daten",
    "icon": "Table2",
    "route": "/components/progress",
    "selectors": [
      "good-progress"
    ]
  },
  {
    "id": "timelines",
    "label": "Timeline",
    "category": "Daten",
    "icon": "Table2",
    "route": "/components/timelines",
    "selectors": [
      "good-timeline",
      "good-timeline-section",
      "good-timeline-step"
    ]
  },
  {
    "id": "expandables",
    "label": "Aufklappbereiche",
    "category": "Daten",
    "icon": "Table2",
    "route": "/components/expandables",
    "selectors": [
      "[goodExpandableHeader]",
      "good-expandable"
    ]
  },
  {
    "id": "calendar",
    "label": "Kalender",
    "category": "Datum & Zeit",
    "icon": "CalendarDays",
    "route": "/components/calendar",
    "selectors": [
      "good-calendar"
    ]
  },
  {
    "id": "date-inputs",
    "label": "Datumseingaben",
    "category": "Datum & Zeit",
    "icon": "CalendarDays",
    "route": "/components/date-inputs",
    "selectors": [
      "good-date-input"
    ]
  },
  {
    "id": "rich-text-editor",
    "label": "Rich Text Editor",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/rich-text-editor",
    "selectors": [
      "good-rich-text-editor"
    ]
  },
  {
    "id": "code-blocks",
    "label": "Code Blocks",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/code-blocks",
    "selectors": [
      "good-code-block"
    ]
  },
  {
    "id": "image-inputs",
    "label": "Bilder & Upload",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/image-inputs",
    "selectors": [
      "good-image-input",
      "good-image-preview"
    ]
  },
  {
    "id": "thumbnails",
    "label": "Vorschaubilder",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/thumbnails",
    "selectors": [
      "good-thumbnail"
    ]
  },
  {
    "id": "pdf-preview",
    "label": "PDF Viewer",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/pdf-preview",
    "selectors": [
      "good-pdf-preview"
    ]
  },
  {
    "id": "signature-pads",
    "label": "Unterschriften",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/signature-pads",
    "selectors": [
      "good-signature-pad"
    ]
  },
  {
    "id": "qr-code",
    "label": "QR-Codes",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/qr-code",
    "selectors": [
      "good-qr-code"
    ]
  },
  {
    "id": "line-charts",
    "label": "Liniendiagramme",
    "category": "Visualisierung",
    "icon": "ChartNoAxesCombined",
    "route": "/visualizations/line-charts",
    "selectors": [
      "good-line-chart",
      "good-chart-axis",
      "good-chart-line"
    ]
  },
  {
    "id": "bar-charts",
    "label": "Balkendiagramme",
    "category": "Visualisierung",
    "icon": "ChartNoAxesCombined",
    "route": "/visualizations/bar-charts",
    "selectors": [
      "good-bar-chart",
      "good-chart-bar"
    ]
  },
  {
    "id": "scatter-plots",
    "label": "Streudiagramme",
    "category": "Visualisierung",
    "icon": "ChartNoAxesCombined",
    "route": "/visualizations/scatter-plots",
    "selectors": [
      "good-scatter-chart",
      "good-chart-scatter"
    ]
  },
  {
    "id": "histograms",
    "label": "Histogramme",
    "category": "Visualisierung",
    "icon": "ChartNoAxesCombined",
    "route": "/visualizations/histograms",
    "selectors": [
      "good-histogram",
      "good-chart-histogram"
    ]
  },
  {
    "id": "sparklines",
    "label": "Sparklines",
    "category": "Visualisierung",
    "icon": "ChartNoAxesCombined",
    "route": "/visualizations/sparklines",
    "selectors": [
      "good-sparkline"
    ]
  },
  {
    "id": "world-maps",
    "label": "Weltkarte",
    "category": "Visualisierung",
    "icon": "ChartNoAxesCombined",
    "route": "/visualizations/world-maps",
    "selectors": [
      "good-map-color-scale",
      "good-map-overlay",
      "good-world-map"
    ]
  },
  {
    "id": "modals",
    "label": "Dialoge",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/components/modals",
    "selectors": [
      "good-modal",
      "good-modal-footer",
      "good-modal-header"
    ]
  },
  {
    "id": "alerts",
    "label": "Alerts & Toasts",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/components/alerts",
    "selectors": [
      "good-alert",
      "good-notification-host"
    ]
  },
  {
    "id": "error-pages",
    "label": "Fehlerseiten",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/examples/error-pages",
    "selectors": [
      "good-error-page",
      "good-empty-state"
    ]
  },
  {
    "id": "resizable",
    "label": "Flexible Panels",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/components/resizable",
    "selectors": [
      "good-resizable",
      "good-resizable-pane"
    ]
  },
  {
    "id": "assistant-panels",
    "label": "Assistent",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/components/assistant-panels",
    "selectors": [
      "good-assistant-body",
      "good-assistant-footer",
      "good-assistant-header",
      "good-assistant-main",
      "good-assistant-mobile",
      "good-assistant-panel"
    ]
  },
  {
    "id": "settings",
    "label": "Einstellungen",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/examples/settings",
    "selectors": [
      "good-settings"
    ]
  },
  {
    "id": "month-calendars",
    "label": "Monatskalender",
    "category": "Datum & Zeit",
    "icon": "CalendarDays",
    "route": "/components/month-calendar",
    "selectors": [
      "good-month-calendar"
    ]
  },
  {
    "id": "workspaces",
    "label": "Workspace Layout",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/components/workspaces",
    "selectors": [
      "[goodFillHost]",
      "good-workspace",
      "good-workspace-header",
      "good-workspace-pane",
      "good-workspace-body",
      "good-workspace-footer",
      "good-pane-header",
      "good-scroll-area",
      "good-stack",
      "good-nav-list",
      "good-info-card",
      "good-example-grid",
      "good-example-source",
      "good-workspace-commandbar"
    ]
  },
  {
    "id": "mail-components",
    "label": "Mail-Bausteine",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/showcase/mail",
    "selectors": [
      "good-message-list",
      "good-message-reader",
      "good-mail-composer"
    ]
  },
  {
    "id": "route-components",
    "label": "Routen & Karte",
    "category": "Visualisierung",
    "icon": "ChartNoAxesCombined",
    "route": "/showcase/navigation",
    "selectors": [
      "good-route-map",
      "good-route-option",
      "good-route-steps"
    ]
  },
  {
    "id": "onboarding-components",
    "label": "Onboarding Layout",
    "category": "Oberflächen",
    "icon": "PanelsTopLeft",
    "route": "/showcase/registration",
    "selectors": [
      "good-onboarding-aside",
      "good-onboarding-content",
      "good-onboarding",
      "good-step-indicator"
    ]
  },
  {
    "id": "themes",
    "label": "Themes",
    "category": "Grundlagen",
    "icon": "Palette",
    "route": "/components/themes",
    "selectors": [
      "good-theme",
      "good-theme-picker"
    ]
  },
  {
    "id": "locales",
    "label": "Sprache & Region",
    "category": "Eingaben",
    "icon": "Globe",
    "route": "/components/locales",
    "selectors": [
      "good-select-locale"
    ]
  },
  {
    "id": "accessibility",
    "label": "Barrierefreie Eingaben",
    "category": "Eingaben",
    "icon": "CircleCheck",
    "route": "/components/accessibility",
    "selectors": [
      "good-field-messages"
    ]
  },
  {
    "id": "composition",
    "label": "Komposition",
    "category": "Grundlagen",
    "icon": "Layers",
    "route": "/components/composition",
    "selectors": [
      "good-metric",
      "good-metric-group",
      "good-form",
      "good-detail-item"
    ]
  },
  {
    "id": "password",
    "label": "Passworteingabe",
    "category": "Eingaben",
    "icon": "KeyRound",
    "route": "/components/password",
    "selectors": [
      "good-input-password"
    ]
  },
  {
    "id": "table-composition",
    "label": "Tabellen: einfach und erweitert",
    "category": "Daten",
    "icon": "Table2",
    "route": "/components/table-composition",
    "selectors": [
      "good-basic-table",
      "good-advanced-table",
      "good-table-content"
    ]
  },
  {
    "id": "mobile-navigation",
    "label": "Mobile Navigation",
    "category": "Navigation",
    "icon": "Smartphone",
    "route": "/components/mobile-navigation",
    "selectors": [
      "good-mobile-navigation",
      "good-mobile-navigation-item"
    ]
  },
  {
    "id": "record-markers",
    "label": "Farbige Reiter",
    "category": "Daten",
    "icon": "Bookmark",
    "route": "/components/record-markers",
    "selectors": [
      "good-record-markers"
    ]
  },
  {
    "id": "attachments",
    "label": "Anhänge",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/attachments",
    "selectors": [
      "good-attachment-picker",
      "good-attachment-list"
    ]
  },
  {
    "id": "chat",
    "label": "Chat & Nachrichten",
    "category": "Inhalte",
    "icon": "MessageSquare",
    "route": "/components/chat",
    "selectors": [
      "good-chat-layout",
      "good-chat-thread",
      "good-chat-message",
      "good-chat-composer",
      "good-message-content",
      "good-message-inline"
    ]
  },
  {
    "id": "qreport",
    "label": "QReport Reportdesigner",
    "category": "Inhalte",
    "icon": "FileText",
    "route": "/components/qreport",
    "selectors": [
      "good-qreport"
    ]
  }
];
export const selectorCount = 185;
