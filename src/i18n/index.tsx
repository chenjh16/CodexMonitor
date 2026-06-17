import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { englishMessages, type TranslationMessages } from "./messages/en";
import { simplifiedChineseMessages } from "./messages/zh-CN";

export type LanguagePreference = "system" | "en" | "zh-CN";
export type ResolvedLanguage = Exclude<LanguagePreference, "system">;
export type TranslationValues = Record<string, string | number>;
export type TranslationSelector = (messages: TranslationMessages) => string;
export type Translator = (
  selector: TranslationSelector,
  values?: TranslationValues,
) => string;

const messagesByLanguage: Record<ResolvedLanguage, TranslationMessages> = {
  en: englishMessages,
  "zh-CN": simplifiedChineseMessages,
};

const languageNames: Record<ResolvedLanguage, TranslationSelector> = {
  en: (messages) => messages.common.english,
  "zh-CN": (messages) => messages.common.simplifiedChinese,
};

export const LANGUAGE_PREFERENCES: readonly LanguagePreference[] = [
  "system",
  "en",
  "zh-CN",
];

export function normalizeLanguagePreference(value: unknown): LanguagePreference {
  return LANGUAGE_PREFERENCES.includes(value as LanguagePreference)
    ? (value as LanguagePreference)
    : "system";
}

function detectSystemLanguage(): ResolvedLanguage {
  if (typeof navigator === "undefined") {
    return "en";
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const preferred = languages.find(Boolean)?.toLowerCase() ?? "";
  return preferred.startsWith("zh") ? "zh-CN" : "en";
}

export function resolveLanguagePreference(
  preference: LanguagePreference,
): ResolvedLanguage {
  return preference === "system" ? detectSystemLanguage() : preference;
}

function interpolate(template: string, values?: TranslationValues): string {
  if (!values) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

export function getMessages(language: ResolvedLanguage): TranslationMessages {
  return messagesByLanguage[language];
}

export function translate(
  language: ResolvedLanguage,
  selector: TranslationSelector,
  values?: TranslationValues,
): string {
  return interpolate(selector(getMessages(language)), values);
}

export function createTranslator(preference: LanguagePreference): {
  language: ResolvedLanguage;
  systemLanguage: ResolvedLanguage;
  t: Translator;
  languageName: (language: ResolvedLanguage) => string;
} {
  const normalizedPreference = normalizeLanguagePreference(preference);
  const systemLanguage = detectSystemLanguage();
  const language =
    normalizedPreference === "system" ? systemLanguage : normalizedPreference;
  const t: Translator = (selector, values) => translate(language, selector, values);
  return {
    language,
    systemLanguage,
    t,
    languageName: (targetLanguage) => t(languageNames[targetLanguage]),
  };
}

export function countLabel(
  count: number,
  one: TranslationSelector,
  other: TranslationSelector,
  t: Translator,
) {
  return t(count === 1 ? one : other);
}

type I18nContextValue = {
  preference: LanguagePreference;
  language: ResolvedLanguage;
  systemLanguage: ResolvedLanguage;
  t: Translator;
  languageName: (language: ResolvedLanguage) => string;
};

const fallbackContext: I18nContextValue = {
  preference: "system",
  language: "en",
  systemLanguage: "en",
  t: (selector, values) => interpolate(selector(englishMessages), values),
  languageName: (language) => languageNames[language](englishMessages),
};

const I18nContext = createContext<I18nContextValue>(fallbackContext);

type I18nProviderProps = {
  preference: LanguagePreference;
  children: ReactNode;
};

export function I18nProvider({ preference, children }: I18nProviderProps) {
  const normalizedPreference = normalizeLanguagePreference(preference);
  const { language, systemLanguage } = createTranslator(normalizedPreference);
  const messages = messagesByLanguage[language];

  const t = useCallback(
    (selector: TranslationSelector, values?: TranslationValues) =>
      interpolate(selector(messages), values),
    [messages],
  );

  const languageName = useCallback(
    (targetLanguage: ResolvedLanguage) => t(languageNames[targetLanguage]),
    [t],
  );

  useEffect(() => {
    document.documentElement.lang = language === "zh-CN" ? "zh-CN" : "en";
    document.documentElement.dataset.locale = language;
  }, [language]);

  const value = useMemo<I18nContextValue>(
    () => ({
      preference: normalizedPreference,
      language,
      systemLanguage,
      t,
      languageName,
    }),
    [language, languageName, normalizedPreference, systemLanguage, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  return useContext(I18nContext);
}
