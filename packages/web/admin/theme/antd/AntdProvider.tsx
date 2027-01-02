import { App, ConfigProvider, Watermark } from 'antd';
import type { Locale } from 'antd/lib/locale';
import { useSetAtom } from 'jotai';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { themeUserNameAtom, useTheme } from '../hooks';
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
   * User name displayed in the watermark and saved to the global atom.
   *
   * 用户名（用于水印显示，自动写入全局 atom）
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

/**
 * Ant Design provider
 *
 * Antd 统一 Provider
 *
 * Combines ConfigProvider, App, Watermark, and ContextHolder and reads theme state from useTheme.
 *
 * 整合 ConfigProvider、App、Watermark 和 ContextHolder，通过 useTheme 获取主题状态。
 *
 * Shares userName via themeUserNameAtom so every useTheme caller receives the full watermarkContent.
 *
 * 通过 themeUserNameAtom 共享 userName，所有 useTheme 调用者都能获取完整的 watermarkContent。
 */
const AntdProvider = (props: AntdProviderProps) => {
  const { children, locale, userName } = props;

  // Store userName in the global atom for all useTheme callers.
  // 将 userName 写入全局 atom，供所有 useTheme 调用者读取
  const setUserName = useSetAtom(themeUserNameAtom);

  useEffect(() => {
    setUserName(userName);
  }, [userName, setUserName]);

  const { darkMode, settings, themeColors, watermark, watermarkContent } = useTheme();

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

        <Watermark
          className="shadow-initial h-full bg-opacity-100 text-opacity-100"
          content={watermarkContent}
          {...watermark.settings}
        >
          {children}
        </Watermark>
      </App>
    </ConfigProvider>
  );
};

export default AntdProvider;
