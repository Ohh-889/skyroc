import type { SetupAppVersionNotificationOptions } from '@shell/runtime';

import { destroyNotification, globalConfig, showNotification } from '@/config';

import { $t } from '../locales';

const UPDATE_NOTIFICATION_KEY = 'update-notification';

export function createAdminAppVersionNotificationPluginOptions(): SetupAppVersionNotificationOptions {
  return {
    baseUrl: import.meta.env.VITE_BASE_URL || '/',
    currentBuildTime: BUILD_TIME,
    enabled: globalConfig.automaticallyDetectUpdate && import.meta.env.PROD,
    onError(error) {
      // oxlint-disable-next-line no-console
      console.error('Failed to get HTML build time:', error);
    },
    onUpdateAvailable({ markPromptClosed }) {
      const handleCancel = () => {
        destroyNotification(UPDATE_NOTIFICATION_KEY);
        markPromptClosed();
      };

      const handleOk = () => {
        // A full reload is required to load the new build; client-side navigation keeps running the old JS
        // 必须整页刷新才能加载新构建，路由内跳转仍会运行旧 JS
        window.location.reload();
      };

      showNotification({
        actions: (
          <div className="w-325px flex justify-end gap-3">
            <AButton
              key="cancel"
              onClick={handleCancel}
            >
              {$t('system.updateCancel')}
            </AButton>
            <AButton
              key="ok"
              type="primary"
              onClick={handleOk}
            >
              {$t('system.updateConfirm')}
            </AButton>
          </div>
        ),
        description: $t('system.updateContent'),
        key: UPDATE_NOTIFICATION_KEY,
        onClose: markPromptClosed,
        title: $t('system.updateTitle')
      });
    }
  };
}
