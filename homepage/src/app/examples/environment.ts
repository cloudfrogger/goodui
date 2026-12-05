import { Component, computed, inject, signal, viewChild } from "@angular/core";
import {
  GoodFillHostDirective,
  GoodWorkspaceComponent,
  GoodWorkspaceHeaderComponent,
  GoodScrollAreaComponent,
  GoodStackComponent,
  GoodGroupComponent,
  GoodRadioGroupComponent,
  GoodExpandableComponent,
  GoodBasicTableComponent,
  GoodBasicTableColumn,
  GoodTableCellDirective,
  GoodStatusIconComponent,
  GoodSelectComponent,
  GoodCheckboxComponent,
  GoodInputComponent,
  GoodAlertComponent,
  GoodActionGroupComponent,
  GoodButtonComponent,
  GoodHintComponent,
  GoodParagraphComponent,
  GoodFormComponent,
  GoodDetailListComponent,
  GoodDetailItemComponent,
  GoodTranslatePipe,
  GoodLocaleService,
  GoodExampleSourceComponent,
  LucideCloud,
  LucideServer,
  LucideCode2,
} from "@cloudfrogger/goodui";
import { exampleSources } from "./source.generated";
interface Feature {
  description: string;
  full: boolean;
  managed: boolean;
}
@Component({
  selector: "studio-environment-example",
  standalone: true,
  hostDirectives: [GoodFillHostDirective],
  imports: [
    GoodWorkspaceComponent,
    GoodWorkspaceHeaderComponent,
    GoodScrollAreaComponent,
    GoodStackComponent,
    GoodGroupComponent,
    GoodRadioGroupComponent,
    GoodExpandableComponent,
    GoodBasicTableComponent,
    GoodTableCellDirective,
    GoodStatusIconComponent,
    GoodSelectComponent,
    GoodCheckboxComponent,
    GoodInputComponent,
    GoodAlertComponent,
    GoodActionGroupComponent,
    GoodButtonComponent,
    GoodHintComponent,
    GoodParagraphComponent,
    GoodFormComponent,
    GoodDetailListComponent,
    GoodDetailItemComponent,
    GoodTranslatePipe,
    GoodExampleSourceComponent,
  ],
  templateUrl: "./environment.html",
})
export class EnvironmentExampleComponent {
  readonly locale = inject(GoodLocaleService);
  readonly source = exampleSources.environment;
  readonly icons = { cloud: LucideCloud, code: LucideCode2 };
  readonly form = viewChild.required(GoodFormComponent);
  readonly setup = signal<string | null>("managed");
  readonly home = signal("eu-central-1");
  readonly regions = signal<readonly string[]>(["eu-west-1"]);
  readonly enroll = signal(true);
  readonly config = signal<string | null>("enabled");
  readonly account = signal("123456789012");
  readonly customKey = signal(false);
  readonly kms = signal("");
  readonly customBucket = signal(false);
  readonly bucket = signal("");
  readonly attempted = signal(false);
  readonly enabled = signal(false);
  readonly setupOptions = [
    {
      value: "full",
      label: "Vollständige Einrichtung",
      description:
        "Organisation, Integrationen und verwaltete Kontrollen gemeinsam vorbereiten.",
      icon: LucideCloud,
    },
    {
      value: "managed",
      label: "Bestehende Umgebung",
      description:
        "Verwaltete Kontrollen aktivieren und vorhandene Strukturen weiterverwenden.",
      icon: LucideServer,
    },
  ];
  readonly configOptions = [
    { value: "enabled", label: "AWS Config aktivieren" },
    { value: "disabled", label: "Ohne AWS Config fortfahren" },
  ];
  readonly regionOptions = [
    { value: "eu-central-1", label: "Europa · Frankfurt (eu-central-1)" },
    { value: "eu-west-1", label: "Europa · Irland (eu-west-1)" },
    { value: "eu-west-2", label: "Europa · London (eu-west-2)" },
    { value: "us-west-2", label: "USA · Oregon (us-west-2)" },
  ];
  readonly additionalRegions = computed(() =>
    this.regionOptions.filter((region) => region.value !== this.home()),
  );
  readonly comparison: readonly Feature[] = [
    {
      description: "Bestehende Organisation verwenden",
      full: true,
      managed: true,
    },
    {
      description: "Verwaltete Kontrollen aktivieren",
      full: true,
      managed: true,
    },
    { description: "Integrationen später ändern", full: true, managed: true },
    {
      description: "Integrationen während der Einrichtung wählen",
      full: true,
      managed: false,
    },
    { description: "Neue Organisation erstellen", full: true, managed: false },
  ];
  readonly columns: readonly GoodBasicTableColumn<Feature>[] = [
    { key: "description", label: "Funktion", width: 400 },
    {
      key: "full",
      label: "Vollständige Einrichtung",
      align: "center",
      width: 230,
    },
    {
      key: "managed",
      label: "Bestehende Umgebung",
      align: "center",
      width: 230,
    },
  ];
  readonly keyOpen = signal(false);
  readonly bucketOpen = signal(false);
  readonly accountError = computed(() =>
    this.attempted() &&
    this.config() === "enabled" &&
    !/^\d{12}$/.test(this.account())
      ? "Bitte eine 12-stellige Konto-ID eingeben."
      : "",
  );
  readonly keyError = computed(() =>
    this.attempted() &&
    this.customKey() &&
    !/^arn:aws:kms:[a-z0-9-]+:\d{12}:key\/[a-zA-Z0-9-]+$/.test(this.kms())
      ? "Bitte einen gültigen KMS-Key-ARN eingeben."
      : "",
  );
  readonly bucketError = computed(() =>
    this.attempted() &&
    this.customBucket() &&
    !/^(?!\d+\.\d+\.\d+\.\d+$)(?!.*\.\.)(?!.*\.-)(?!.*-\.)[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(
      this.bucket(),
    )
      ? "Bitte einen gültigen Bucket-Namen eingeben."
      : "",
  );
  toggleRegion(region: string, checked: boolean) {
    this.regions.update((regions) =>
      checked
        ? [...new Set([...regions, region])]
        : regions.filter((value) => value !== region),
    );
    this.enabled.set(false);
  }
  submit() {
    this.attempted.set(true);
    if (this.accountError() || this.keyError() || this.bucketError()) {
      if (this.keyError()) this.keyOpen.set(true);
      if (this.bucketError()) this.bucketOpen.set(true);
      this.form().focusInvalid();
      return;
    }
    this.enabled.set(true);
  }
  reset() {
    this.setup.set("managed");
    this.home.set("eu-central-1");
    this.regions.set(["eu-west-1"]);
    this.enroll.set(true);
    this.config.set("enabled");
    this.account.set("123456789012");
    this.customKey.set(false);
    this.kms.set("");
    this.customBucket.set(false);
    this.bucket.set("");
    this.attempted.set(false);
    this.enabled.set(false);
  }
  summary() {
    return (
      this.locale.t(
        this.setup() === "full"
          ? "Vollständige Einrichtung"
          : "Bestehende Umgebung",
      ) +
      " · " +
      this.home() +
      " · " +
      this.locale.number(
        1 + this.regions().filter((r) => r !== this.home()).length,
      ) +
      " " +
      this.locale.t("Regionen")
    );
  }
}
