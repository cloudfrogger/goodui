export interface GoodThemeAccent {
  readonly name: string;
  readonly color: string;
  readonly ink: string;
  readonly soft: string;
  readonly onColor: string;
  readonly hover?: string;
  readonly deep?: string;
}

export interface GoodThemePalette {
  readonly canvas: string;
  readonly surface: string;
  readonly subtle: string;
  readonly text: string;
  readonly muted: string;
  readonly border: string;
  readonly primary: GoodThemeAccent;
  readonly secondary: GoodThemeAccent;
  readonly tertiary: GoodThemeAccent;
}

/** Additional themes are data, with one palette for each appearance. */
export interface GoodThemeDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** Opt into the reusable low-vision presentation rules. */
  readonly contrast?: 'standard' | 'high';
  readonly light: GoodThemePalette;
  readonly dark: GoodThemePalette;
}

export function mergeGoodThemes(current: readonly GoodThemeDefinition[], additions: readonly GoodThemeDefinition[]): readonly GoodThemeDefinition[] {
  const result = [...current];
  for (const theme of additions) {
    if (!/^[a-z][a-z0-9-]*$/.test(theme.id) || !theme.name.trim()) throw new Error('GoodUI theme requires an id and name.');
    if (theme.contrast !== undefined && !['standard','high'].includes(theme.contrast)) throw new Error('Invalid GoodUI contrast mode.');
    if (result.some(item => item.id === theme.id)) throw new Error(`GoodUI theme already registered: ${theme.id}`);
    for (const palette of [theme.light, theme.dark]) {
      if (!palette) throw new Error(`GoodUI theme requires light and dark palettes: ${theme.id}`);
      for (const key of ['canvas', 'surface', 'subtle', 'text', 'muted', 'border'] as const) {
        if (!/^#[0-9a-f]{6}$/i.test(palette[key])) throw new Error(`Invalid ${key} color in GoodUI theme: ${theme.id}`);
      }
      for (const key of ['primary', 'secondary', 'tertiary'] as const) {
        const accent = palette[key];
        if (!accent?.name.trim()) throw new Error(`Missing ${key} accent in GoodUI theme: ${theme.id}`);
        for (const field of ['color', 'ink', 'soft', 'onColor', 'hover', 'deep'] as const) {
          if ((field === 'hover' || field === 'deep') && accent[field] === undefined) continue;
          if (!/^#[0-9a-f]{6}$/i.test(accent[field]!)) throw new Error(`Invalid ${key}.${field} color in GoodUI theme: ${theme.id}`);
        }
      }
    }
    result.push(theme);
  }
  return result;
}

export function resolveGoodTheme(themes: readonly GoodThemeDefinition[], id: string): GoodThemeDefinition {
  const found = themes.find(theme => theme.id === id)
    ?? (id === 'shadcn' ? themes.find(theme => theme.id === 'ink') : undefined)
    ?? (id === 'evergreen' ? themes.find(theme => theme.id === 'fruit-pop') : undefined)
    ?? (id === 'aubergine' ? themes.find(theme => theme.id === 'high-contrast') : undefined)
    ?? themes.find(theme => theme.id === 'carbon') ?? themes[0];
  if (!found) throw new Error('No GoodUI themes registered.');
  return found;
}

/** All aliases are resolved together, including original GoodUI tokens. */
export function goodThemeVariables(p: GoodThemePalette): Record<string, string> {
  return {
    '--studio-canvas': p.canvas, '--studio-surface': p.surface, '--studio-subtle': p.subtle,
    '--studio-text': p.text, '--studio-muted': p.muted, '--studio-border': p.border,
    '--studio-accent': p.primary.color, '--studio-accent-hover': p.primary.hover ?? p.primary.color,
    '--studio-accent-soft': p.primary.soft, '--studio-lime': p.primary.color,
    '--precision-indigo': p.primary.color, '--precision-petrol': p.secondary.color,
    '--precision-petrol-ink': p.secondary.ink, '--precision-petrol-soft': p.secondary.soft,
    '--precision-petrol-deep': p.secondary.deep ?? p.secondary.soft,
    '--precision-copper': p.tertiary.color, '--precision-copper-ink': p.tertiary.ink,
    '--precision-copper-soft': p.tertiary.soft,
    '--good-color-canvas': p.canvas, '--good-color-surface': p.surface, '--good-color-text': p.text,
    '--good-color-muted': p.muted, '--good-color-icon': p.muted, '--good-color-border': p.border,
    '--good-color-selected': p.primary.soft, '--good-color-brand': p.primary.color, '--good-color-accent': p.primary.color,
    '--good-color-info': p.primary.ink, '--good-color-success': p.secondary.color,
    '--good-button-default-foreground': p.primary.onColor, '--good-button-default-hover': p.primary.hover ?? p.primary.color,
    '--good-button-secondary-hover': p.border,
    '--good-badge-primary-light-background': p.primary.soft, '--good-badge-primary-light-foreground': p.primary.ink,
    '--good-badge-info-light-background': p.primary.soft, '--good-badge-info-light-foreground': p.primary.ink,
    '--good-badge-success-light-background': p.secondary.soft, '--good-badge-success-light-foreground': p.secondary.ink,
    '--good-badge-warning-light-background': p.tertiary.soft, '--good-badge-warning-light-foreground': p.tertiary.ink,
    '--good-color-marker-violet': p.primary.color, '--good-color-marker-teal': p.secondary.color,
    '--good-color-marker-amber': p.tertiary.color,
  };
}
