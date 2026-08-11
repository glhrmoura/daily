import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  applyPrimaryColor,
  applyTheme,
  DEFAULT_LANGUAGE,
  DEFAULT_PRIMARY,
  DEFAULT_THEME,
  loadSettings,
  saveSettings,
  type AppLanguage,
  type AppSettings,
  type AppTheme,
} from '@/lib/settings';

export function useSettings() {
  const { i18n } = useTranslation();
  const [settings, setSettings] = useState<AppSettings>({
    primary: DEFAULT_PRIMARY,
    language: DEFAULT_LANGUAGE,
    theme: DEFAULT_THEME,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const next = loadSettings();
    setSettings(next);
    applyPrimaryColor(next.primary);
    applyTheme(next.theme);
    void i18n.changeLanguage(next.language);
    document.documentElement.lang = next.language;
    setHydrated(true);
  }, [i18n]);

  useEffect(() => {
    if (!hydrated) return;
    saveSettings(settings);
    applyPrimaryColor(settings.primary);
    applyTheme(settings.theme);
    void i18n.changeLanguage(settings.language);
    document.documentElement.lang = settings.language;
  }, [settings, hydrated, i18n]);

  const setPrimary = useCallback((primary: string) => {
    setSettings((prev) => ({ ...prev, primary }));
  }, []);

  const setLanguage = useCallback((language: AppLanguage) => {
    setSettings((prev) => ({ ...prev, language }));
  }, []);

  const setTheme = useCallback((theme: AppTheme) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  return { settings, hydrated, setPrimary, setLanguage, setTheme };
}
