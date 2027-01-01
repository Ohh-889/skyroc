'use client';

import { type AnimationController, type AutoAnimateOptions, autoAnimate } from '@formkit/auto-animate';
import type { VirtualItem, Virtualizer } from '@tanstack/react-virtual';
import { type RefObject, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FlattenedItem, TreeItemData } from './types';

// Same timing as the auto-animate defaults used by `TreeRoot`.
// 与 `TreeRoot` 所用 auto-animate 的默认时长和缓动一致。
const ROW_MOVE_TIMING: KeyframeAnimationOptions = { duration: 250, easing: 'ease-in-out' };
const ROW_ENTER_TIMING: KeyframeAnimationOptions = { duration: 375, easing: 'ease-in' };
const ROW_LEAVE_TIMING: KeyframeAnimationOptions = { duration: 250, easing: 'ease-out' };

/** Rows of a virtualized tree as of the last commit. / 虚拟树上一次提交时的行。 */
interface TreeRowSnapshot {
  /** Rendered row elements by item id */
  elements: Map<string, HTMLElement>;
  /** Items the rows were rendered from */
  items: FlattenedItem<TreeItemData>[];
  /** Measurements `starts` was read from */
  measurements: VirtualItem[];
  /**
   * Start of every row, including the ones not rendered. Copied because the virtualizer updates its measurements in
   * place.
   *
   * 每一行的起始位置，包括未渲染的行。虚拟器会原地更新测量数据，因此需要拷贝。
   */
  starts: Map<string, number>;
}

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

function canAnimateRows(element: HTMLElement) {
  return typeof element.animate === 'function' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Reads how far a running animation currently shifts a row. / 读取进行中的动画当前让行偏移了多少。 */
function getAnimatedOffset(element: HTMLElement) {
  return Number.parseFloat(getComputedStyle(element).translate?.split(' ')[1]) || 0;
}

/** Fades out a copy of a row that React has already removed. / 用副本淡出已被 React 移除的行。 */
function fadeOutRow(content: HTMLElement, element: HTMLElement, offset: number) {
  const ghost = element.cloneNode(true) as HTMLElement;

  // The copy is only visual: keep it away from assistive tech, focus and row lookups.
  // 副本仅用于视觉效果，不能被辅助技术、焦点和行查找命中。
  for (const name of ['role', 'tabindex', 'data-value', 'data-index']) {
    ghost.removeAttribute(name);
  }
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  ghost.style.pointerEvents = 'none';
  ghost.style.translate = `0 ${offset}px`;

  content.append(ghost);

  const animation = ghost.animate({ opacity: [1, 0] }, ROW_LEAVE_TIMING);

  animation.addEventListener('finish', () => ghost.remove());
  animation.addEventListener('cancel', () => ghost.remove());
}

/**
 * Animates the rows of a virtualized tree when nodes expand or collapse. Auto-animate cannot be used here: it would
 * also animate rows mounted by scrolling, and it overrides the `transform` that positions each row.
 *
 * 节点展开或收起时，为虚拟树的行添加动画。此处不能使用 auto-animate：滚动时挂载的行也会触发动画，且它会覆盖用于定位行的 `transform`。
 */
export function useTreeRowAnimation<T extends TreeItemData>(
  contentRef: RefObject<HTMLElement | null>,
  items: FlattenedItem<T>[],
  virtualizer: Virtualizer<HTMLDivElement, Element>
) {
  const snapshotRef = useRef<TreeRowSnapshot | null>(null);

  // No dependencies: scrolling also changes which rows are rendered.
  // 不设依赖：滚动同样会改变已渲染的行。
  useLayoutEffect(() => {
    const content = contentRef.current;

    if (!content || !canAnimateRows(content)) {
      snapshotRef.current = null;
      return;
    }

    const previous = snapshotRef.current;
    const measurements = virtualizer.measurementsCache;
    const starts =
      previous?.measurements === measurements
        ? previous.starts
        : new Map(measurements.map(row => [String(row.key), row.start]));
    const elements = new Map<string, HTMLElement>();

    for (const element of content.querySelectorAll<HTMLElement>(':scope > [data-index]')) {
      const item = items[Number(element.dataset.index)];
      if (item) elements.set(item._id, element);
    }

    snapshotRef.current = { elements, items, measurements, starts };

    if (!previous || previous.items === items) return;

    const previousStarts = previous.starts;
    const ids = new Set(items.map(item => item._id));

    // A new array holding the same nodes is not an expand or collapse.
    // 数组引用变化但节点相同时，不属于展开或收起。
    if (ids.size === previousStarts.size && items.every(item => previousStarts.has(item._id))) return;

    // Collapsing near the end shortens the content, so the browser may have moved the scroll position.
    // 在底部附近收起会缩短内容，浏览器可能已改变滚动位置。
    const scrollElement = virtualizer.scrollElement;
    const scrollShift = scrollElement ? scrollElement.scrollTop - (virtualizer.scrollOffset ?? 0) : 0;

    elements.forEach((element, id) => {
      const previousStart = previousStarts.get(id);

      if (previousStart === undefined) {
        element.animate({ opacity: [0, 1] }, ROW_ENTER_TIMING);
        return;
      }

      const start = measurements[Number(element.dataset.index)]?.start ?? previousStart;
      const offset = previousStart - start + scrollShift + getAnimatedOffset(element);

      if (Math.abs(offset) < 1) return;

      // `translate` adds to the inline `transform` instead of replacing it.
      // `translate` 会与行内 `transform` 叠加，而不是覆盖它。
      element.animate({ translate: [`0 ${offset}px`, '0 0'] }, ROW_MOVE_TIMING);
    });

    previous.elements.forEach((element, id) => {
      if (!ids.has(id)) fadeOutRow(content, element, scrollShift);
    });
  });
}
