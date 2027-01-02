import { useNow } from '@skyroc/hooks/web';
import { formatDateTime } from '@skyroc/utils';
import { App, ConfigProvider, Watermark } from 'antd';
import type { Locale } from 'antd/lib/locale';
import type { ReactNode } from 'react';
import { useTheme } from '../hooks';
import { getAntdTheme } from './shared';
import { initAntdUI } from './ui';

interface AntdProviderProps {
  /**
   * Content rendered inside the watermark.
   *
   * 水印区域内渲染的内容
   */
  children: ReactNode;

  /**
   * Locale settings for Ant Design.
   *
   * Antd 国际化 locale 对象
   */
  locale?: Locale;

  /**
   * User name displayed in the watermark.
   *
   * 用于水印显示的用户名
   */
  userName?: string;
}

/**
 * ContextHolder initializes the message, modal, and notification APIs via App.useApp() automatically.
 *
 * ContextHolder 通过 App.useApp() 自动初始化消息、模态框和通知实例，无需手动调用初始化函数。
 */
function ContextHolder() {
  const { message, modal, notification } = App.useApp();

  initAntdUI(message, modal, notification);
  return null;
}

interface AppWatermarkProps {
  /**
   * Content covered by the watermark.
   *
   * 水印覆盖的内容
   */
  children: ReactNode;

  /**
   * User name appended to the watermark text when enabled in the theme settings.
   *
   * 主题设置中开启后，拼接到水印文案后的用户名
   */
  userName?: string;
}

/**
 * Keeps the watermark clock in its own component so each tick re-renders only the watermark, not AntdProvider.
 *
 * 将水印计时隔离在独立组件中，每次更新时间只重新渲染水印，不影响 AntdProvider。
 */
const AppWatermark = (props: AppWatermarkProps) => {
  const { children, userName } = props;

  const { watermark } = useTheme();

  const { now } = useNow({ immediate: watermark.visible && watermark.enableTime, interval: 1000 });

  function getContent() {
    if (!watermark.visible) return '';

    const parts = [watermark.text];

    if (watermark.enableUserName && userName) {
      parts.push(userName);
    }

    if (watermark.enableTime) {
      parts.push(formatDateTime(now, watermark.timeFormat));
    }

    return parts.join(' - ');
  }

  const watermarkContent = getContent();

  return (
    <Watermark
      className="shadow-initial h-full bg-opacity-100 text-opacity-100"
      content={watermarkContent}
      {...watermark.settings}
    >
      {children}
    </Watermark>
  );
};

/**
 * Ant Design provider
 *
 * Antd 统一 Provider
 *
 * Combines ConfigProvider, App, AppWatermark, and ContextHolder and reads theme state from useTheme.
 *
 * 整合 ConfigProvider、App、AppWatermark 和 ContextHolder，通过 useTheme 获取主题状态。
 */
const AntdProvider = (props: AntdProviderProps) => {
  const { children, locale, userName } = props;

  const { darkMode, settings, themeColors } = useTheme();

  const antdTheme = getAntdTheme(themeColors, darkMode, settings);

  return (
    <ConfigProvider
      button={{
        classNames: {
          icon: 'align-1px  text-icon'
        }
      }}
      card={{
        styles: {
          body: { flex: 1, overflow: 'hidden', padding: '12px 16px ' }
        }
      }}
      locale={locale}
      segmented={{
        classNames: {
          item: 'flex-1',
          root: 'w-full [&_.ant-segmented-item-selected]:font-600'
        }
      }}
      modal={{
        centered: true,
        mask: { enabled: true, blur: true },
        classNames: {
          body: 'text-secondary',
          footer: 'mt-0 py-13px px-22px',
          header: 'px-22px',
          container:
            '[&_.ant-modal-confirm-btns]:(mt-0 py-13px border-t-1px border-border-secondary mt-22px px-22px) [&_.ant-modal-confirm-body]:px-22px pt-22px px-0 pb-0'
        }
      }}
      drawer={{
        closable: {
          placement: 'end'
        }
      }}
      form={{
        classNames: {
          label: 'font-600 text-13px'
        }
      }}
      theme={antdTheme}
    >
      <App style={{ height: '100%' }}>
        <ContextHolder />

        <AppWatermark userName={userName}>{children}</AppWatermark>
      </App>
    </ConfigProvider>
  );
};

export default AntdProvider;
