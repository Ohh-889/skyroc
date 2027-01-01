import { addAPIProvider } from '@iconify/react';
import { setupAppVersionNotification } from '@shell/runtime';
import { extend } from 'dayjs';
import localeData from 'dayjs/plugin/localeData';
import NProgress from 'nprogress';

import { createAdminAppVersionNotificationPluginOptions } from './app';

export * from './app';

export function setupAdminPlugins() {
  extend(localeData);

  NProgress.configure({ easing: 'ease', parent: '.root', speed: 500 });

  // Use the self-hosted Iconify API when configured
  // 配置了自建 Iconify API 时使用它
  if (import.meta.env.VITE_ICONIFY_URL) {
    addAPIProvider('', { resources: [import.meta.env.VITE_ICONIFY_URL] });
  }

  setupAppVersionNotification(createAdminAppVersionNotificationPluginOptions());
}
