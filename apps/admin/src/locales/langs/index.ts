import enUSPage from './en-us/page.json';
import enUSRoute from './en-us/route.json';
import zhCNPage from './zh-cn/page.json';
import zhCNRoute from './zh-cn/route.json';

const zhCN = {
  page: zhCNPage,
  route: zhCNRoute
};

const enUS = {
  page: enUSPage,
  route: enUSRoute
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
