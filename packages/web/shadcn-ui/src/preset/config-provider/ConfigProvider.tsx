'use client';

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
  'messageScroller',
  'numberInput',
  'pagination',
  'popover',
  'password',
  'progress',
  'radio',
  'scrollArea',
  'segment',
  'select',
  'slider',
  'spinner',
  'sonner',
  'switch',
  'tabs',
  'tag',
  'textarea',
  'toggle',
  'tooltip',
  'tree'
] satisfies (keyof ComponentConfig)[];

const ConfigProvider = (props: ConfigProviderProps) => {
  const { children, direction = 'ltr', size = 'md', theme = { color: 'default' }, ...rest } = props;

  const componentConfig = useMemo(() => {
    return Object.fromEntries(
      COMPONENT_KEYS.map(key => [
        key,
        {
          color: theme.color,
          dir: direction,
          size,
          ...rest[key]
        }
      ])
    );
  }, [direction, size, rest, theme.color]);

  // DirectionProvider 让所有 Radix 原语（含未单独接收 dir 的子菜单、滚动条、滑块等）跟随方向；
  // 逻辑方向类名（ms- / ps- / start- / rtl:）则依赖 DOM 上的 dir，需由应用设置在 <html> 上
  return (
    <DirectionProvider dir={direction}>
      <ConfigContext.Provider value={componentConfig}>{children}</ConfigContext.Provider>
    </DirectionProvider>
  );
};

export default ConfigProvider;
