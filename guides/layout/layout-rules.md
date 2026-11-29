# Layout rules

GoodUI is reviewed at 1440 × 900 px and 390 × 844 px. Its current layout rules are:

- Sidebar: 280 px wide with a 1 px right border and 70 px brand area. Its menu scrolls independently from the page.
- Brand artwork: the desktop sidebar places a 160 × 35 px wordmark 24 px from the left; the mobile drawer places a 145 × 32 px wordmark 32 px from the left; the closed mobile topbar places a 30 × 28 px symbol before its drawer trigger. Applications provide the images.
- Header: 70 px on desktop, 60 px on mobile. It begins to the right of the sidebar on desktop and fills the viewport on mobile.
- Header navigation: items share a dedicated container. At the mobile breakpoint, the menu moves into the drawer.
- HeaderActions: four 36 px actions, spaced 10 px apart and right aligned, in this order: search, notifications, settings, avatar.
- MainView `layout="fillpadded"` is the default: one bounded workspace with 32 px padding, reduced to 16 px horizontally at viewport widths of 640 px and below.
- MainView `layout="fill"` has no padding and gives one primary child all remaining height. The workspace owns internal scrolling. `padding="none"` explicitly removes MainView padding in any layout; `padding="auto"` follows the layout.
- MainView `layout="page"` grows and scrolls normally. It uses the same responsive inset as `fillpadded` and aligns direct Sections to the centered reading width.
- Subnav: optional full-width row at the top of MainView; 60 px desktop and 44 px mobile. Its items stay on one line and scroll within the row on narrow screens. The active item has a 2 px accent underline.
- Active sidebar item: 8 px radius. Cards and open panels: 12 px radius with a subtle border.
- Expanded sidebar groups stay within the sidebar scroll area. `SidebarSubmenuGroup` owns the guide lines and indentation; active child links use a neutral surface and accent dot.

Dropdowns and dialogs overlay the shell. Search opens a centered dialog, notifications open a right-side dialog, and the avatar/settings menus anchor to their triggers. Angular components handle focus and Escape; native dialogs make the background inert.
