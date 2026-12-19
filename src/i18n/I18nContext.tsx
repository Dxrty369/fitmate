import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../storage';
import { pt, TRANSLATIONS, uk, type Language, type TranslationKey } from './translations';

const LANGUAGE_KEY = 'fitmate.language.v1';

interface I18nApi {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nApi | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('uk');

  useEffect(() => {
    (async () => {
      const saved = await storage.get<Language>(LANGUAGE_KEY);
      if (saved === 'uk' || saved === 'pt') setLanguageState(saved);
    })();
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    void storage.set(LANGUAGE_KEY, lang);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      let text = TRANSLATIONS[language][key] ?? uk[key] ?? key;
      if (params) {
        for (const [name, value] of Object.entries(params)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    },
    [language],
  );

  const value = useMemo<I18nApi>(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nApi {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

// експорт для тестів/утиліт без React-контексту
export { pt, uk };
