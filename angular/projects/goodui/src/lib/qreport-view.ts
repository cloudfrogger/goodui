import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from "@angular/core";
import { encode } from "uqr";
import { GoodQObject } from "./qreport-model";
import { goodQFieldToken, goodQResolveValue } from "./qreport-data";
import {
  goodQCode39,
  goodQImageSource,
  goodQSvgSource,
} from "./qreport-engine";
import { GoodTranslatePipe } from "./locale";
@Component({
  selector: "span[goodQReportItem]",
  standalone: true,
  imports: [GoodTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "good-qreport-item-view",
    "[style.color]": "object().color",
    "[style.background]": "object().background",
    "[style.font-size.pt]": "object().fontSize",
    "[style.font-family]": "object().fontFamily",
    "[style.font-weight]": "object().bold?700:400",
    "[style.font-style]": 'object().italic?"italic":"normal"',
    "[style.text-align]": "object().align",
  },
  template: `@switch (object().kind) {
    @case ("text") {
      <span class="good-qreport-text">{{ value() }}</span>
    }
    @case ("image") {
      @if (image(); as src) {
        <img
          [src]="src"
          [alt]="object().name"
          draggable="false"
          [style.object-fit]="object().fit"
          (error)="imageFailed.set(src)"
        />
      } @else {
        <span class="good-qreport-placeholder"
          >▧
          @if (object().width >= 20 && object().height >= 12) {
            <small>{{
              object().value.kind === "literal" ? ("Image" | goodT) : value()
            }}</small>
          }
        </span>
      }
    }
    @case ("svg") {
      @if (svg(); as src) {
        <img
          [src]="src"
          [alt]="object().name"
          draggable="false"
          [style.object-fit]="object().fit"
          (error)="imageFailed.set(src)"
        />
      } @else {
        <span class="good-qreport-placeholder"
          >&lt;/&gt;
          <small>{{
            design() && object().value.kind !== "literal"
              ? value()
              : ("SVG unavailable" | goodT)
          }}</small></span
        >
      }
    }
    @case ("shape") {
      <svg
        width="100%"
        height="100%"
        [attr.viewBox]="'0 0 ' + object().width + ' ' + object().height"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        @switch (object().shape) {
          @case ("line") {
            <line
              x1="0"
              [attr.y1]="object().height / 2"
              [attr.x2]="object().width"
              [attr.y2]="object().height / 2"
              [attr.stroke]="object().color"
              [attr.stroke-width]="stroke()"
            />
          }
          @case ("ellipse") {
            <ellipse
              [attr.cx]="object().width / 2"
              [attr.cy]="object().height / 2"
              [attr.rx]="object().width / 2 - stroke() / 2"
              [attr.ry]="object().height / 2 - stroke() / 2"
              [attr.fill]="object().background"
              [attr.stroke]="object().color"
              [attr.stroke-width]="stroke()"
            />
          }
          @default {
            <rect
              [attr.x]="stroke() / 2"
              [attr.y]="stroke() / 2"
              [attr.width]="object().width - stroke()"
              [attr.height]="object().height - stroke()"
              [attr.fill]="object().background"
              [attr.stroke]="object().color"
              [attr.stroke-width]="stroke()"
            />
          }
        }
      </svg>
    }
    @case ("barcode") {
      @if (barcode(); as code) {
        <svg
          width="100%"
          height="100%"
          [attr.viewBox]="'0 0 ' + code.width + ' 50'"
          preserveAspectRatio="none"
          role="img"
          [attr.aria-label]="value()"
        >
          <rect width="100%" height="100%" fill="white" />
          @for (bar of code.bars; track $index) {
            <rect
              [attr.x]="bar.x"
              y="0"
              [attr.width]="bar.width"
              height="36"
              fill="black"
            />
          }
          <text
            [attr.x]="code.width / 2"
            y="47"
            text-anchor="middle"
            font-size="9"
            fill="black"
          >
            {{
              design() && object().value.kind !== "literal" ? value() : value()
            }}
          </text>
        </svg>
      } @else {
        <span class="good-qreport-placeholder" role="status">{{
          "Invalid Code 39 value" | goodT
        }}</span>
      }
    }
    @case ("qrcode") {
      @if (qr(); as code) {
        <svg
          width="100%"
          height="100%"
          [attr.viewBox]="'0 0 ' + code.size + ' ' + code.size"
          role="img"
          [attr.aria-label]="value()"
          shape-rendering="crispEdges"
        >
          <rect width="100%" height="100%" fill="white" />
          <path [attr.d]="code.path" fill="black" />
        </svg>
      } @else {
        <span class="good-qreport-placeholder" role="status">{{
          "QR data unavailable" | goodT
        }}</span>
      }
    }
  }`,
})
export class GoodQReportItemView {
  readonly object = input.required<GoodQObject>();
  readonly context = input<Readonly<Record<string, unknown>>>({});
  readonly design = input(true);
  readonly locale = input("en-GB");
  readonly allowRemote = input(false);
  readonly imageFailed = signal("");
  readonly value = computed(() => {
    const v = this.object().value;
    return this.design()
      ? v.kind === "field"
        ? goodQFieldToken(v.sourceId ?? "", v.text)
        : v.text
      : goodQResolveValue(v, this.context(), this.locale());
  });
  readonly image = computed(() => {
    const src = goodQImageSource(this.value(), this.allowRemote());
    return src === this.imageFailed() ? null : src;
  });
  readonly stroke = computed(() =>
    Math.min(
      this.object().strokeWidth,
      this.object().width,
      this.object().height,
    ),
  );
  readonly svg = computed(() => {
    const src = goodQSvgSource(this.value());
    return src === this.imageFailed() ? null : src;
  });
  readonly barcode = computed(() =>
    goodQCode39(
      this.design() && this.object().value.kind !== "literal"
        ? "DATA"
        : this.value(),
    ),
  );
  readonly qr = computed(() => {
    try {
      const value = this.value();
      if (!value || value.length > 2000) return null;
      const qr = encode(value, { ecc: "M", border: 0 }),
        path: string[] = [];
      for (let y = 0; y < qr.size; y++)
        for (let x = 0; x < qr.size; x++)
          if (qr.data[y][x]) path.push(`M${x + 4} ${y + 4}h1v1h-1z`);
      return { size: qr.size + 8, path: path.join("") };
    } catch {
      return null;
    }
  });
}
