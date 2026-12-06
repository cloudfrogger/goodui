import { GoodExampleCard, LucideFileText,LucideCloud,LucideMessageSquare,LucideStethoscope, LucideMail, LucideNavigation, LucideCalendarDays, LucideUserRoundPlus } from '@cloudfrogger/goodui';
export const examples:readonly (GoodExampleCard & {navigationIcon:string})[]=[
 {navigationIcon:'FileText',title:'Reportdesigner',description:'Drucklayouts auf echtem Papier gestalten: Bänder, Datenfelder, Eigenschaften und Vorschau.',route:'/showcase/qreport',icon:LucideFileText,tag:'REPORTS',tone:'record'},
 {navigationIcon:'Mail',title:'Mailclient',description:'Ordner, Nachrichtenliste und Lesebereich. Drei Bereiche, ein Arbeitsfluss.',route:'/showcase/mail',icon:LucideMail,tag:'KOMMUNIKATION',tone:'mail'},
 {navigationIcon:'Navigation',title:'Navigation',description:'Route planen, Alternativen wählen und die Demokarte erkunden.',route:'/showcase/navigation',icon:LucideNavigation,tag:'UNTERWEGS',tone:'map'},
 {navigationIcon:'CalendarDays',title:'Kalender & Planner',description:'Eine ganze Woche im Blick. Termine erstellen, verschieben und organisieren.',route:'/showcase/planner',icon:LucideCalendarDays,tag:'PLANUNG',tone:'planner'},
 {navigationIcon:'UserRoundPlus',title:'Registrierung',description:'Ein ruhiger Einstieg mit drei Schritten und verständlicher Validierung.',route:'/showcase/registration',icon:LucideUserRoundPlus,tag:'ONBOARDING',tone:'form'},
 {navigationIcon:'Stethoscope',title:'Patientenanlage',description:'Personalien, Kontakt, Versicherung und medizinische Stammdaten in einem kompakten Aufnahmeformular.',route:'/showcase/patients',icon:LucideStethoscope,tag:'PRAXIS & VERWALTUNG',tone:'record'},
 {navigationIcon:'ClipboardList',title:'Patientenakte',description:'Patientenhistorie mit Behandlungs- und Gesprächsnotizen, Rechnungen und Zahlungen.',route:'/showcase/patient-record',icon:LucideStethoscope,tag:'PRAXIS & VERWALTUNG',tone:'record'},
 {navigationIcon:'Cloud',title:'Umgebung einrichten',description:'Auswahlkarten, Vergleich und Konfiguration in einem übersichtlichen Formular.',route:'/showcase/environment',icon:LucideCloud,tag:'KONFIGURATION',tone:'form'},
 {navigationIcon:'MessageSquare',title:'GoodUI Chat',description:'Assistent und Messenger mit Bildern, Code, Zitaten und Anhängen.',route:'/showcase/chat',icon:LucideMessageSquare,tag:'KOMMUNIKATION',tone:'mail'},
];
