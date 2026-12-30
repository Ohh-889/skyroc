'use client';

import { type ThemeOptions, generateCSSVars } from '@skyroc/tailwind-plugin';
import { DirectionProvider } from 'radix-ui/direction';
import { useMemo } from 'react';
import { ConfigContext } from './context';
import type { ComponentConfig, ConfigProviderProps } from './types';

const COMPONENT_KEYS = [
  'accordion',
  'alert',
  'alertDialog',
  'aspectRatio',
  'attachment',
  'avatar',
  'badge',
  'breadcrumb',
  'bottomSheet',
  'bubble',
  'button',
  'calendar',
  'card',
  'carousel',
  'chatMessage',
  'checkbox',
  'codeBlock',
  'collapsible',
  'combobox',
  'command',
  'contextMenu',
  'dialog',
  'divider',
  'drawer',
  'dropdownMenu',
  'empty',
  'formField',
  'hoverCard',
  'icon',
  'input',
  'inputGroup',
  'inputOtp',
  'keyboardKey',
  'label',
  'layout',
  'list',
  'marker',
  'menubar',
  'messageScroller',
  'navigationMenu',
  'numberInput',
  'pagination',
  'popover',
  'password',
  'progress',
  'radio',
  'resizable',
  'scrollArea',
  'segment',
  'select',
  'skeleton',
  'slider',
  'spinner',
  'sonner',
  'switch',
  'tabs',
  'tag',
  'textarea',
  'toggle',
  'toggleGroup',
  'tooltip',
  'tree'
] satisfies (keyof ComponentConfig)[];

/** Whether the user set the theme option that owns this variable. */
/** 用户是否设置了该变量所属的主题选项 */
function isThemed(name: string, theme: ThemeOptions) {
  if (name === '--radius') return typeof theme.radius === 'number';
  if (name.startsWith('--sidebar-')) return Boolean(theme.sidebar);
  if (/^--(?:carbon|info|success|warning)\b/.test(name)) return Boolean(theme.feedbackColor);

  return Boolean(theme.color);
}

/**
 * Generate the CSS that overrides the theme built by the Tailwind plugin. Only the options that are set are written, so
 * `theme={{ radius: 1 }}` keeps the colors chosen at build time.
 *
 * 生成覆盖 Tailwind 插件构建时主题的 CSS。只写入已设置的选项，例如 `theme={{ radius: 1 }}` 不会改变构建时选定的配色。
 */
function createThemeCSS(theme: ThemeOptions) {
  const rules = generateCSSVars({ ...theme, color: theme.color || 'default' }) as Record<
    string,
    Record<string, string>
  >;

  return (
    Object.entries(rules)
      .map(([selector, vars]) => {
        const declarations = Object.entries(vars)
          .filter(([name]) => isThemed(name, theme))
          .map(([name, value]) => `${name}:${value};`)
          .join('');

        return declarations ? `${selector}{${declarations}}` : '';
      })
      .join('')
      // Custom values are written as is, so keep them from closing the style tag.
      // 自定义值会原样写入，需防止其提前闭合 style 标签
      .replaceAll('<', '\\3c ')
  );
}

const ConfigProvider = (props: ConfigProviderProps) => {
  const { children, direction = 'ltr', size = 'md', theme, ...rest } = props;

  const componentConfig = useMemo(() => {
    return Object.fromEntries(
      COMPONENT_KEYS.map(key => [
        key,
        {
          dir: direction,
          size,
          ...rest[key]
        }
      ])
    );
  }, [direction, size, rest]);

  const themeCSS = useMemo(() => (theme ? createThemeCSS(theme) : ''), [theme]);

  // DirectionProvider 让所有 Radix 原语（含未单独接收 dir 的子菜单、滚动条、滑块等）跟随方向；
  // 逻辑方向类名（ms- / ps- / start- / rtl:）则依赖 DOM 上的 dir，需由应用设置在 <html> 上
  return (
    <DirectionProvider dir={direction}>
      {/* Written to `:root` so that portalled content such as dialogs and popovers is themed too. */}
      {/* 写在 `:root` 上，使 Dialog、Popover 等挂载到 body 的弹层也能应用主题 */}
      {themeCSS ? (
        <style
          dangerouslySetInnerHTML={{ __html: themeCSS }}
          data-slot="config-provider-theme"
        />
      ) : null}

      <ConfigContext.Provider value={componentConfig}>{children}</ConfigContext.Provider>
    </DirectionProvider>
  );
};

export default ConfigProvider;
