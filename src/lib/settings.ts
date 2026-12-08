const SETTINGS_KEY = 'daily_settings_v1';

export const DEFAULT_PRIMARY = '#0073e2';
const LEGACY_DEFAULT_PRIMARY = '#0084fc';
export const DEFAULT_LANGUAGE = 'pt-BR';
export const DEFAULT_THEME = 'dark';

export type AppLanguage = 'pt-BR' | 'en-US' | 'es-ES';
export type AppTheme = 'dark' | 'light';

export type AppSettings = {
  primary: string;
  language: AppLanguage;
  theme: AppTheme;
};

const LANGUAGES: AppLanguage[] = ['pt-BR', 'en-US', 'es-ES'];
const THEMES: AppTheme[] = ['dark', 'light'];

const THEME_COLORS: Record<AppTheme, string> = {
  dark: '#1a191b',
  light: '#f4f5f7',
};

function isLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && LANGUAGES.includes(value as AppLanguage);
}

function isTheme(value: unknown): value is AppTheme {
  return typeof value === 'string' && THEMES.includes(value as AppTheme);
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { primary: DEFAULT_PRIMARY, language: DEFAULT_LANGUAGE, theme: DEFAULT_THEME };
    }

    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const primary =
      typeof parsed.primary === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.primary)
        ? parsed.primary.toLowerCase() === LEGACY_DEFAULT_PRIMARY
          ? DEFAULT_PRIMARY
          : parsed.primary
        : DEFAULT_PRIMARY;
    const language = isLanguage(parsed.language) ? parsed.language : DEFAULT_LANGUAGE;
    const theme = isTheme(parsed.theme) ? parsed.theme : DEFAULT_THEME;

    return { primary, language, theme };
  } catch {
    return { primary: DEFAULT_PRIMARY, language: DEFAULT_LANGUAGE, theme: DEFAULT_THEME };
  }
}

export function saveSettings(settings: AppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function setRootProperty(name: string, value: string | null) {
  const style = document.documentElement.style;
  if (value === null) {
    if (style.getPropertyValue(name)) style.removeProperty(name);
    return;
  }
  if (style.getPropertyValue(name) !== value) style.setProperty(name, value);
}

const LIGHT_FOREGROUND = '#ffffff';
const DARK_FOREGROUND = '#1a191b';

function relativeLuminance(hex: string) {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((start) => {
    const channel = parseInt(value.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(a: string, b: string) {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export function getPrimaryForeground(primary: string) {
  return contrastRatio(primary, LIGHT_FOREGROUND) >= contrastRatio(primary, DARK_FOREGROUND)
    ? LIGHT_FOREGROUND
    : DARK_FOREGROUND;
}

export function applyPrimaryColor(primary: string) {
  const isDefault = primary === DEFAULT_PRIMARY;
  setRootProperty('--primary', isDefault ? null : primary);
  setRootProperty('--ring', isDefault ? null : `${primary}66`);
  setRootProperty('--primary-foreground', isDefault ? null : getPrimaryForeground(primary));
}

export function applyTheme(theme: AppTheme) {
  const root = document.documentElement;
  const other = theme === 'dark' ? 'light' : 'dark';
  if (root.classList.contains(other)) root.classList.remove(other);
  if (!root.classList.contains(theme)) root.classList.add(theme);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && meta.getAttribute('content') !== THEME_COLORS[theme]) {
    meta.setAttribute('content', THEME_COLORS[theme]);
  }
}
