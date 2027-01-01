import enUSPage from './en-us/page.json';
import zhCNPage from './zh-cn/page.json';

const zhCN = {
  page: zhCNPage
};

const enUS = {
  page: enUSPage
} satisfies AppLocaleMessages;

export type AppLocaleMessages = typeof zhCN;

/**
 * Messages owned by this app. Shared ones live in `@shell/i18n/langs`.
 *
 * 本应用自己的文案，公共文案在 `@shell/i18n/langs`。
 */
export const localeMessages: Record<I18n.LangType, AppLocaleMessages> = {
  'en-US': enUS,
  'zh-CN': zhCN
};
