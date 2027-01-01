import { useAtomValue } from 'jotai';
import { currentLangOptionAtom, fallbackLangAtom, langAtom, localeOptionsAtom } from '../atoms/lang';
import { getFallbackLocale, getLocaleOptions, loadLocaleMessages } from '../i18n';
import type { LangOption, LangType } from '../types';

export interface UseLangReturn {
  /** Change the current language. */
  changeLocale: (lang: LangType) => void;
  /** Current language option. */
  currentOption: LangOption | undefined;

  /** Fallback language. */
  fallbackLang: LangType;
  /** Check whether the supplied language is active. */
  isCurrentLang: (lang: LangType) => boolean;

  /** Current language. */
  locale: LangType;
  /** Language options for switch UI. */
  localeOptions: LangOption[];

  /** Alias of changeLocale. */
  setLocale: (lang: LangType) => void;
}

/**
 * Switch the language. `langAtom` is updated by `loadLocaleMessages` once the translations are ready.
 *
 * 切换语言。`langAtom` 由 `loadLocaleMessages` 在翻译就绪后更新。
 */
function changeLocale(lang: LangType) {
  loadLocaleMessages(lang);
}

/** Hook for language management */
export function useLang(): UseLangReturn {
  const locale = useAtomValue(langAtom);
  const currentOption = useAtomValue(currentLangOptionAtom);
  const localeOptions = useAtomValue(localeOptionsAtom);
  const fallbackLang = useAtomValue(fallbackLangAtom);

  return {
    locale,
    currentOption,
    localeOptions: localeOptions.length > 0 ? localeOptions : getLocaleOptions(),
    fallbackLang: fallbackLang || getFallbackLocale(),
    changeLocale,
    setLocale: changeLocale,
    isCurrentLang: (lang: LangType) => locale === lang
  };
}
