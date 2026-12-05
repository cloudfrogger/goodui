/** Shared transport-independent message/attachment policies. No HTML injection or trust bypass. */
export function goodSafeLink(value: string): string {
  if (!value || /[\u0000-\u0020\u007f]/.test(value)) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? value : "";
  } catch {
    return "";
  }
}
export function goodSafeMediaUrl(value: string): string {
  if (!value || /[\u0000-\u0020\u007f]/.test(value)) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:", "blob:"].includes(url.protocol) ? value : "";
  } catch {
    return "";
  }
}
export function goodFormatBytes(size: number, locale = "de-DE"): string {
  const value = Number.isFinite(size) ? Math.max(0, size) : 0;
  const units = ["B", "KB", "MB", "GB"];
  const unit = Math.min(
    3,
    Math.floor(Math.log(Math.max(1, value)) / Math.log(1024)),
  );
  return (
    new Intl.NumberFormat(locale, {
      maximumFractionDigits: unit ? 1 : 0,
    }).format(value / 1024 ** unit) +
    " " +
    units[unit]
  );
}
export interface GoodAttachmentLimits {
  accept: string;
  maxFiles: number;
  maxFileBytes: number;
  maxTotalBytes: number;
}
export function goodMailAddressListValid(
  value: string,
  required = false,
): boolean {
  const list = value
    .split(/[,;]/)
    .map((v) => v.trim())
    .filter(Boolean);
  return (
    (!required || list.length > 0) &&
    list.every((address) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address))
  );
}
export function goodAttachmentErrors(
  files: readonly { name: string; size: number; type: string }[],
  existing: readonly { size: number }[],
  limits: GoodAttachmentLimits,
): string[] {
  if (existing.length + files.length > limits.maxFiles)
    return ["Zu viele Anhänge."];
  if (
    files.some(
      (file) =>
        !Number.isFinite(file.size) ||
        file.size < 0 ||
        file.size > limits.maxFileBytes,
    )
  )
    return ["Eine Datei überschreitet die erlaubte Größe."];
  if (
    [...existing, ...files].reduce((sum, file) => sum + file.size, 0) >
    limits.maxTotalBytes
  )
    return ["Die Anhänge sind zusammen zu groß."];
  const accepted = limits.accept
    .toLowerCase()
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    accepted.length &&
    files.some(
      (file) =>
        !accepted.some((rule) =>
          rule.startsWith(".")
            ? file.name.toLowerCase().endsWith(rule)
            : rule.endsWith("/*")
              ? file.type.toLowerCase().startsWith(rule.slice(0, -1))
              : file.type.toLowerCase() === rule,
        ),
    )
  )
    return ["Dieser Dateityp ist nicht erlaubt."];
  return [];
}
export type GoodMessageBlock =
  | { type: "paragraph" | "heading" | "quote"; text: string; level?: number }
  | { type: "code"; text: string; language: string }
  | { type: "list"; items: string[]; ordered: boolean }
  | { type: "image"; url: string; alt: string };
/** Deliberately small Markdown subset, returned as data for Angular's escaped templates. Raw HTML stays text. */
export function goodParseMessage(source: string): GoodMessageBlock[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: GoodMessageBlock[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index++;
      continue;
    }
    const fence = line.match(/^\s*```([\w+-]*)\s*$/);
    if (fence) {
      const text: string[] = [];
      index++;
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index]))
        text.push(lines[index++]);
      if (index < lines.length) index++;
      blocks.push({
        type: "code",
        language: fence[1] || "plaintext",
        text: text.join("\n"),
      });
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2],
      });
      index++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const text: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index]))
        text.push(lines[index++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", text: text.join("\n") });
      continue;
    }
    const image = line.match(/^!\[([^\]]*)\]\(([^\s)]+)\)$/);
    if (image && goodSafeMediaUrl(image[2])) {
      blocks.push({ type: "image", url: image[2], alt: image[1] });
      index++;
      continue;
    }
    if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      const items: string[] = [];
      const ordered = /^\s*\d+\./.test(line);
      while (
        index < lines.length &&
        (ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/).test(lines[index])
      )
        items.push(lines[index++].replace(/^\s*(?:[-*]|\d+\.)\s+/, ""));
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const text = [line];
    index++;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^\s*```|^#{1,6}\s|^>\s?|^\s*(?:[-*]|\d+\.)\s+|^!\[/.test(lines[index])
    )
      text.push(lines[index++]);
    blocks.push({ type: "paragraph", text: text.join("\n") });
  }
  return blocks;
}
export interface GoodInlineMessagePart {
  type: "text" | "strong" | "em" | "code" | "link";
  text: string;
  url?: string;
}
export function goodParseMessageInline(text: string): GoodInlineMessagePart[] {
  const parts: GoodInlineMessagePart[] = [];
  const pattern =
    /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\)|https?:\/\/[^\s<>]+)/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index!;
    if (index > cursor)
      parts.push({ type: "text", text: text.slice(cursor, index) });
    const token = match[0];
    if (token.startsWith("`"))
      parts.push({ type: "code", text: token.slice(1, -1) });
    else if (token.startsWith("**"))
      parts.push({ type: "strong", text: token.slice(2, -2) });
    else if (token.startsWith("*"))
      parts.push({ type: "em", text: token.slice(1, -1) });
    else {
      const link = token.match(/^\[([^\]]+)\]\((.+)\)$/);
      const url = link?.[2] || token;
      parts.push(
        goodSafeLink(url)
          ? { type: "link", text: link?.[1] || token, url }
          : { type: "text", text: token },
      );
    }
    cursor = index + token.length;
  }
  if (cursor < text.length)
    parts.push({ type: "text", text: text.slice(cursor) });
  return parts;
}
