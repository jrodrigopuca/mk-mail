/*
 * mk-mail's settings: what they are, their defaults, and how they are stored (localStorage, with
 * try/catch: in a private window or with storage blocked they live in memory for the session).
 *
 * The appearance part is also applied before the first paint by an inline script in the root
 * layout (APPEARANCE_SCRIPT), so a stored dark theme never flashes light. That script cannot import
 * this module, so it repeats the key and the attribute names: keep them in sync.
 */

export type ThemeChoice = 'system' | 'light' | 'dark'
export type PaletteChoice = 'baseline' | 'blue' | 'green' | 'orange'
export type ContrastChoice = 'system' | 'standard' | 'medium' | 'high'

export interface Appearance {
  theme: ThemeChoice
  palette: PaletteChoice
  contrast: ContrastChoice
  /** Text size of message bodies, as a factor of matekit's Body Large (1 = 16 px). */
  textScale: number
}

export interface Notifications {
  newMail: boolean
  directMessages: boolean
  mentionsOnly: boolean
  quietHours: boolean
  /** "HH:MM", 24 h. */
  quietFrom: string
  quietTo: string
  /** Emails of the accounts that notify. */
  accounts: string[]
}

export interface Settings {
  appearance: Appearance
  notifications: Notifications
}

export const THEMES: readonly ThemeChoice[] = ['system', 'light', 'dark']
export const PALETTES: readonly PaletteChoice[] = ['baseline', 'blue', 'green', 'orange']
export const CONTRASTS: readonly ContrastChoice[] = ['system', 'standard', 'medium', 'high']
export const TEXT_SCALE = { min: 0.875, max: 1.5, step: 0.125 } as const

export const DEFAULT_SETTINGS: Settings = {
  appearance: { theme: 'system', palette: 'baseline', contrast: 'system', textScale: 1 },
  notifications: {
    newMail: true,
    directMessages: true,
    mentionsOnly: false,
    quietHours: true,
    quietFrom: '22:00',
    quietTo: '07:00',
    accounts: ['marisol@example.com'],
  },
}

export const STORAGE_KEY = 'mk-mail:settings'

const pick = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

const time = (value: unknown, fallback: string) =>
  typeof value === 'string' && /^\d{2}:\d{2}$/.test(value) ? value : fallback

/** Reads and validates the stored settings (anything unknown falls back to the default). */
export function loadSettings(): Settings {
  const d = DEFAULT_SETTINGS
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as {
      appearance?: Record<string, unknown>
      notifications?: Record<string, unknown>
    }
    const a = raw.appearance ?? {}
    const n = raw.notifications ?? {}
    const scale = typeof a['textScale'] === 'number' ? a['textScale'] : d.appearance.textScale
    const bool = (v: unknown, f: boolean) => (typeof v === 'boolean' ? v : f)
    return {
      appearance: {
        theme: pick(a['theme'], THEMES, d.appearance.theme),
        palette: pick(a['palette'], PALETTES, d.appearance.palette),
        contrast: pick(a['contrast'], CONTRASTS, d.appearance.contrast),
        textScale: Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, scale)),
      },
      notifications: {
        newMail: bool(n['newMail'], d.notifications.newMail),
        directMessages: bool(n['directMessages'], d.notifications.directMessages),
        mentionsOnly: bool(n['mentionsOnly'], d.notifications.mentionsOnly),
        quietHours: bool(n['quietHours'], d.notifications.quietHours),
        quietFrom: time(n['quietFrom'], d.notifications.quietFrom),
        quietTo: time(n['quietTo'], d.notifications.quietTo),
        accounts: Array.isArray(n['accounts'])
          ? n['accounts'].filter((x): x is string => typeof x === 'string')
          : d.notifications.accounts,
      },
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Private window, blocked or full storage: the settings stay in memory for this visit.
  }
}

/** Puts the appearance on <html>: matekit's data-theme/data-palette/data-contrast, and the text size. */
export function applyAppearance(a: Appearance): void {
  const html = document.documentElement
  const set = (name: string, value: string | null) => (value === null ? html.removeAttribute(name) : html.setAttribute(name, value))
  set('data-theme', a.theme === 'system' ? null : a.theme)
  set('data-palette', a.palette === 'baseline' ? null : a.palette)
  set('data-contrast', a.contrast === 'system' ? null : a.contrast)
  html.style.setProperty('--mk-mail-text-scale', String(a.textScale))
}

/**
 * The same as loadSettings + applyAppearance, as a self-contained script for <head>: it runs before
 * the body is parsed, so the first paint already has the stored theme. Plain ES5-ish code, no
 * imports; failures leave the system defaults.
 */
export const APPEARANCE_SCRIPT = `(function(){try{
var a=(JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||'{}').appearance)||{};
var h=document.documentElement;
if(a.theme==='light'||a.theme==='dark')h.setAttribute('data-theme',a.theme);
if(a.palette==='blue'||a.palette==='green'||a.palette==='orange')h.setAttribute('data-palette',a.palette);
if(a.contrast==='standard'||a.contrast==='medium'||a.contrast==='high')h.setAttribute('data-contrast',a.contrast);
if(typeof a.textScale==='number')h.style.setProperty('--mk-mail-text-scale',String(Math.min(${TEXT_SCALE.max},Math.max(${TEXT_SCALE.min},a.textScale))));
}catch(e){}})();`
