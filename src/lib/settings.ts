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

export function applyPrimaryColor(primary: string) {
  const isDefault = primary === DEFAULT_PRIMARY;
  setRootProperty('--primary', isDefault ? null : primary);
  setRootProperty('--ring', isDefault ? null : `${primary}66`);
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
