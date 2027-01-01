import { setupI18n as setupCoreI18n } from '@shell/i18n';
import type { LocaleSetupOptions } from '@shell/i18n';

import { globalConfig } from '@/config';
import { localStg } from '@/utils/storage';

import { localeMessages } from './langs';

export { $t } from '@shell/i18n';

/** Setup plugin i18n */
export async function setupI18n(options: LocaleSetupOptions<I18n.LangType> = {}) {
  await setupCoreI18n({
    defaultLocale: globalConfig.defaultLang,
    fallbackLocale: 'en-US',
    localeOptions: globalConfig.defaultLangOptions,
    messages: localeMessages,
    missingWarn: import.meta.env.DEV,
    storage: {
      getLocale: () => localStg.get('lang'),
      setLocale: lang => localStg.set('lang', lang)
    },
    ...options
  });
}
