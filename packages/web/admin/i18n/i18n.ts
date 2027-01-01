import { setAtomValue } from '@skyroc/core-state';
import i18next from 'i18next';
import type { ResourceLanguage } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { fallbackLangAtom, langAtom, localeOptionsAtom } from './atoms/lang';
import { defaultLangConfig } from './config/default';
import { localeResources } from './langs';
import type { LangOption, LangType, LocaleChangeHandler, LocaleSetupOptions, LocaleStorage } from './types';

/**
 * Shared i18next instance with the React binding registered. Call `setupI18n` before using it.
 *
 * 注册了 React 绑定的 i18next 共享实例，使用前需先调用 `setupI18n`。
 */
// oxlint-disable-next-line import/no-named-as-default-member
export const i18n = i18next.use(initReactI18next);

/**
 * Alias of `i18n`, for APIs that expect a react-i18next instance.
 *
 * `i18n` 的别名，供需要 react-i18next 实例的 API 使用。
 */
export const reactI18nextInstance = i18n;

/**
 * Translate outside React. It does not subscribe to language changes, so components should use `useTranslation`.
 *
 * 在 React 之外翻译文案。它不会订阅语言变化，组件内应使用 `useTranslation`。
 */
export const $t = i18n.t;

/**
 * Settings the host app injects through `setupI18n`, kept at module level so non-React code can read them.
 *
 * 宿主应用通过 `setupI18n` 注入的配置，放在模块级以便非 React 代码读取。
 */
interface RuntimeConfig {
  /**
   * Language used when a key is missing in the current one.
   *
   * 当前语言缺少某个 key 时使用的回退语言。
   */
  fallbackLocale: LangType;
  /**
   * Languages offered for selection.
   *
   * 可供选择的语言列表。
   */
  localeOptions: LangOption[];
  /**
   * App-owned messages, merged over the shared ones.
   *
   * 应用自己的文案，合并到公共文案之上。
   */
  messages?: Partial<Record<LangType, ResourceLanguage>>;
  /**
   * Called after every language load, including the initial one.
   *
   * 每次语言加载完成后调用，包括首次初始化。
   */
  onLocaleChange?: LocaleChangeHandler<LangType>;
  /**
   * Persists the selected language. Without it, the selection is not remembered.
   *
   * 持久化所选语言；未提供时不会记住选择。
   */
  storage?: LocaleStorage<LangType>;
}

const runtimeConfig: RuntimeConfig = {
  fallbackLocale: defaultLangConfig.fallbackLang,
  localeOptions: defaultLangConfig.langOptions
};

/**
 * Narrow a string to `LangType`. This is only a type assertion; the value is not validated.
 *
 * 将字符串收窄为 `LangType`。仅为类型断言，不做运行时校验。
 */
function normalizeLocale(lang: string) {
  return lang as LangType;
}

/**
 * Merge the options into the runtime config and sync the atoms that the UI reads. Omitted options keep their current
 * values.
 *
 * 将选项合并到运行时配置，并同步供 UI 读取的 atom。未传入的选项保留当前值。
 */
function configureRuntime(options: LocaleSetupOptions<LangType>) {
  runtimeConfig.fallbackLocale = options.fallbackLocale ?? runtimeConfig.fallbackLocale;
  runtimeConfig.localeOptions = options.localeOptions ?? runtimeConfig.localeOptions;
  runtimeConfig.messages = options.messages ?? runtimeConfig.messages;
  runtimeConfig.storage = options.storage ?? runtimeConfig.storage;
  runtimeConfig.onLocaleChange = options.onLocaleChange ?? runtimeConfig.onLocaleChange;

  setAtomValue(fallbackLangAtom, runtimeConfig.fallbackLocale);
  setAtomValue(localeOptionsAtom, runtimeConfig.localeOptions);
}

/**
 * Pick the initial language: explicit `defaultLocale`, then the stored language, then the built-in default. Note that
 * passing `defaultLocale` overrides the language the user saved.
 *
 * 确定初始语言，优先级：显式传入的 `defaultLocale` > 已存储的语言 > 内置默认值。注意：传入 `defaultLocale` 会覆盖用户保存的语言。
 */
function resolveInitialLocale(options: LocaleSetupOptions<LangType>) {
  return options.defaultLocale ?? runtimeConfig.storage?.getLocale() ?? defaultLangConfig.defaultLang;
}

/**
 * Register the shared messages of a language, then the app's own ones.
 *
 * 注册某个语言的公共文案，再注册应用自己的文案。
 */
function registerLocaleMessages(lang: LangType) {
  i18n.addResourceBundle(lang, 'translation', localeResources[lang], true, true);

  const appMessages = runtimeConfig.messages?.[lang];

  if (appMessages) {
    // Deep merge and overwrite: the app wins over the shared messages on the same key.
    // 深度合并并覆盖：key 相同时，应用文案优先于公共文案。
    i18n.addResourceBundle(lang, 'translation', appMessages, true, true);
  }
}

/**
 * Get the languages offered for selection.
 *
 * 获取可供选择的语言列表。
 */
export function getLocaleOptions() {
  return runtimeConfig.localeOptions;
}

/**
 * Get the fallback language.
 *
 * 获取回退语言。
 */
export function getFallbackLocale() {
  return runtimeConfig.fallbackLocale;
}

/**
 * Get the persisted language, or `null` if there is none or no storage is configured.
 *
 * 获取已持久化的语言；没有记录或未配置存储时返回 `null`。
 */
export function getStoredLocale() {
  return runtimeConfig.storage?.getLocale() ?? null;
}

/**
 * Persist the language without switching to it. Does nothing if no storage is configured.
 *
 * 仅持久化语言，不会切换语言；未配置存储时不执行任何操作。
 */
export function saveLocale(lang: LangType) {
  runtimeConfig.storage?.setLocale(lang);
}

/**
 * Initialize i18n and load the initial language. Await it before rendering the app. Calling it again updates the
 * runtime config and reloads the language, but does not re-run `i18n.init`.
 *
 * 初始化 i18n 并加载初始语言，应在渲染应用前等待其完成。重复调用会更新运行时配置并重新加载语言，但不会再次执行 `i18n.init`。
 */
export async function setupI18n(options: LocaleSetupOptions<LangType> = {}) {
  configureRuntime(options);

  const locale = resolveInitialLocale(options);

  if (!i18n.isInitialized) {
    await i18n.init({
      fallbackLng: options.fallbackLocale ?? runtimeConfig.fallbackLocale,
      interpolation: {
        // React already escapes rendered values.
        // React 渲染时已自动转义。
        escapeValue: false
      },
      lng: locale,
      missingKeyHandler(lng, _namespace, key) {
        // Only dotted keys are treated as real keys; plain text passed to `t` is ignored.
        // 只把带点号的 key 视为真正的 key，忽略直接传给 `t` 的普通文本。
        if (options.missingWarn && key.includes('.')) {
          console.warn(`[i18next] Not found '${key}' key in '${lng}' locale messages.`);
        }
      },
      react: {
        useSuspense: false
      },
      // i18next calls `missingKeyHandler` only when `saveMissing` is enabled.
      // 只有启用 `saveMissing`，i18next 才会调用 `missingKeyHandler`。
      saveMissing: options.missingWarn,
      // Spread last so the host app can override the init options above (shallow merge; `lng`, `fallbackLng` and `resources` are excluded by type).
      // 放在最后展开，宿主应用可覆盖上面的初始化选项（浅合并；类型上已排除 `lng`、`fallbackLng` 和 `resources`）。
      ...options.i18nextOptions
    });
  }

  // The fallback language is never switched to, so register it here or missing keys have nothing to fall back to.
  // 回退语言不会被主动切换到，需在此注册，否则缺失的 key 无内容可回退。
  registerLocaleMessages(runtimeConfig.fallbackLocale);

  await loadLocaleMessages(locale);
}

/**
 * Load the messages of a language and switch to it: register messages, persist, change language, sync the atom, notify
 * the host.
 *
 * 加载指定语言的语言包并切换到该语言：注册语言包、持久化、切换语言、同步 atom、通知宿主应用。
 */
export async function loadLocaleMessages(lang: LangType) {
  const locale = normalizeLocale(lang);

  registerLocaleMessages(locale);

  saveLocale(locale);

  await i18n.changeLanguage(locale);
  // Sync the atom after i18next has switched, so subscribers read the new translations.
  // 在 i18next 切换完成后再同步 atom，确保订阅者读到新的翻译。
  setAtomValue(langAtom, locale);

  await runtimeConfig.onLocaleChange?.(locale);
}

/**
 * Switch the language. Equivalent to `loadLocaleMessages`.
 *
 * 切换语言，等价于 `loadLocaleMessages`。
 */
export async function setLng(lang: LangType) {
  await loadLocaleMessages(lang);
}

/**
 * Get the active language, or the built-in default before i18n is initialized.
 *
 * 获取当前语言；i18n 初始化前返回内置默认语言。
 */
export function getCurrentLang() {
  return normalizeLocale(i18n.language || defaultLangConfig.defaultLang);
}
