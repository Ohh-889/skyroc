// @unocss-include
import { toggleCssDarkMode } from '@shell/theme';
import { clsx } from 'clsx';
import { useLayoutEffect } from 'react';

import SystemLogo from '@/components/SystemLogo';
import { globalConfig } from '@/config';

const LOADING_DOT_CLASSES = [
  'left-0 top-0',
  'left-0 bottom-0 animate-delay-500',
  'right-0 top-0 animate-delay-1000',
  'right-0 bottom-0 animate-delay-1500'
];

const GlobalLoading = () => {
  const { t } = useTranslation();

  const { defaultDarkMode } = globalConfig;

  // Apply dark mode before the first paint to avoid a light flash
  // 在首次绘制前应用暗色模式，避免闪白
  useLayoutEffect(() => {
    if (defaultDarkMode) {
      toggleCssDarkMode(true);
    }
  }, [defaultDarkMode]);

  return (
    <div className="fixed-center flex-col bg-layout">
      <SystemLogo className="size-128px text-primary" />
      <div className="my-4xl size-4xl">
        <div className="relative h-full animate-spin">
          {LOADING_DOT_CLASSES.map(item => {
            return (
              <div
                className={clsx('absolute size-md animate-pulse rounded-lg bg-primary', item)}
                key={item}
              />
            );
          })}
        </div>
      </div>
      <h2 className="text-2xl text-primary font-medium">{t('system.title')}</h2>
    </div>
  );
};

export default GlobalLoading;
