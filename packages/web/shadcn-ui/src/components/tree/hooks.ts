'use client';

import { type AnimationController, type AutoAnimateOptions, autoAnimate } from '@formkit/auto-animate';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FlattenedItem, TreeItemData } from './types';

export function useAutoAnimate(
  options?: AutoAnimateOptions
): [element: (node?: HTMLElement) => void, setEnabled: (enabled?: boolean) => void] {
  const controller = useRef<AnimationController | null>(null);

  const memoizedOptions = useMemo(() => options, []);

  const element = useCallback(
    (node?: HTMLElement) => {
      if (node instanceof HTMLElement) {
        controller.current = autoAnimate(node, memoizedOptions);
      }
    },
    [memoizedOptions]
  );

  const setEnabled = useCallback(
    (enabled?: boolean) => {
      if (controller.current) {
        enabled ? controller.current.enable() : controller.current.disable();
      }
    },
    [controller]
  );

  useEffect(() => {
    return () => {
      controller.current?.destroy?.();
    };
  }, []);

  return [element, setEnabled];
}

/**
 * Picks the only node that `Tab` can reach: the last focused one, then the first selected one, then the first enabled
 * one.
 *
 * 计算唯一可用 `Tab` 聚焦的节点：优先上次聚焦的节点，其次首个选中节点，最后是首个可用节点。
 */
export function useTreeTabStop<T extends TreeItemData>(
  expandedItems: FlattenedItem<T>[],
  selectedKeys: string[],
  disabled?: boolean
): [tabStopValue: string | undefined, setActiveValue: (value: string) => void] {
  const [activeValue, setActiveValue] = useState<string>();

  const enabledItems = disabled ? [] : expandedItems.filter(item => !item.data.disabled);

  const tabStop =
    enabledItems.find(item => item.value === activeValue) ??
    enabledItems.find(item => selectedKeys.includes(item.value)) ??
    enabledItems[0];

  return [tabStop?.value, setActiveValue];
}
