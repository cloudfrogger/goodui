export type GoodTimeFormat = '24h' | '12h';
export interface GoodTimeParts { hour: number; minute: number; second: number; }

const pad = (value: number) => String(value).padStart(2, '0');
export function goodTimeLocalDate(value: Date): string {
  return `${String(value.getFullYear()).padStart(4, '0')}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/** UTC values include seconds and a trailing Z; an empty control uses null. */
export function goodTimeUtcDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/.test(value)) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 19) !== value.slice(0, 19)) return null;
  return date;
}

export function goodTimeFormat(parts: GoodTimeParts, format: GoodTimeFormat = '24h', seconds = false): string {
  return `${pad(format === '12h' ? parts.hour % 12 || 12 : parts.hour)}:${pad(parts.minute)}${seconds ? ':' + pad(parts.second) : ''}${format === '12h' ? parts.hour >= 12 ? ' PM' : ' AM' : ''}`;
}

export function goodTimeParse(text: string, format: GoodTimeFormat = '24h', seconds = false): GoodTimeParts | null {
  const match = text.trim().match(format === '12h'
    ? seconds ? /^(\d{1,2}):(\d{2}):(\d{2})\s*(AM|PM)$/i : /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
    : seconds ? /^(\d{1,2}):(\d{2}):(\d{2})$/ : /^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]), second = seconds ? Number(match[3]) : 0;
  if (minute > 59 || second > 59 || hour > (format === '12h' ? 12 : 23) || (format === '12h' && hour < 1)) return null;
  if (format === '12h') hour = hour % 12 + (match[seconds ? 4 : 3].toUpperCase() === 'PM' ? 12 : 0);
  return { hour, minute, second };
}

/** Resolve an unambiguous browser-local time; reject DST gaps and repeated times. */
export function goodTimeToUtc(day: string, parts: GoodTimeParts): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || ![parts.hour, parts.minute, parts.second].every(Number.isInteger)
    || parts.hour < 0 || parts.hour > 23 || parts.minute < 0 || parts.minute > 59 || parts.second < 0 || parts.second > 59) return null;
  const wall = new Date(`${day}T${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}Z`);
  if (!Number.isFinite(wall.getTime()) || wall.toISOString().slice(0, 10) !== day) return null;
  const offsets = new Set([-48, -24, 0, 24, 48].map(hours => new Date(wall.getTime() + hours * 3600000).getTimezoneOffset()));
  const candidates = [...offsets].map(offset => new Date(wall.getTime() + offset * 60000)).filter(date =>
    goodTimeLocalDate(date) === day && date.getHours() === parts.hour && date.getMinutes() === parts.minute && date.getSeconds() === parts.second);
  return candidates.length === 1 ? candidates[0].toISOString() : null;
}
