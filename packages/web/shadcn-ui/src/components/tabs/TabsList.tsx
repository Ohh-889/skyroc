/* eslint-disable react-hooks/exhaustive-deps */
'use client';
import { cn } from '@skyroc/utils';
import { useComposedRefs } from 'radix-ui/internal';
import { List } from 'radix-ui/tabs';
import type { CSSProperties, ComponentRef, RefAttributes } from 'react';
import { useEffect, useRef, useState } from 'react';
import { tabsVariants } from './tabs-variants';
import type { IndicatorStyle, TabsListProps } from './types';

const TabsList = (props: TabsListProps & RefAttributes<ComponentRef<typeof List>>) => {
  const {
    children,
    className,
    classNames,
    dir,
    enableIndicator = true,
    orientation = 'horizontal',
    ref,
    shape,
    size,
    type = 'pill',
    value,
    ...rest
  } = props;

  const tabsListRef = useRef<HTMLDivElement>(null);

  const [indicatorStyle, setIndicatorStyle] = useState<IndicatorStyle>({
    position: null,
    size: null
  });

  const mergedRef = useComposedRefs(ref, tabsListRef);

  const { indicator, indicatorRoot, list } = tabsVariants({ orientation, size, shape, type });

  const mergedCls = cn(list(), className);

  const mergedRootCls = cn(indicatorRoot(), classNames?.indicatorRoot);

  const mergedIndicatorCls = cn(indicator(), classNames?.indicator);

  function updateIndicatorStyle() {
    const activeTab = tabsListRef.current?.querySelector<HTMLButtonElement>('[role="tab"][data-state="active"]');

    if (!activeTab) return;

    const isHorizontal = orientation === 'horizontal';
    const nextPosition = isHorizontal ? activeTab.offsetLeft : activeTab.offsetTop;
    const nextSize = isHorizontal ? activeTab.offsetWidth : activeTab.offsetHeight;

    setIndicatorStyle(prev =>
      prev.position === nextPosition && prev.size === nextSize ? prev : { position: nextPosition, size: nextSize }
    );
  }

  // Indicator measurement is intentionally tied to active value and direction changes.
  useEffect(() => {
    updateIndicatorStyle();
  }, [value, dir]);

  // Follow changes that do not go through props: uncontrolled selection, added or removed tabs, and size changes.
  // 跟随不经过 props 的变化：非受控模式下的切换、标签的增减以及尺寸变化。
  useEffect(() => {
    const tabsList = tabsListRef.current;

    if (!enableIndicator || !tabsList) return undefined;

    const resizeObserver = new ResizeObserver(updateIndicatorStyle);

    function observeSizes() {
      resizeObserver.disconnect();
      tabsList?.querySelectorAll('[role="tab"]').forEach(tab => resizeObserver.observe(tab));
    }

    const mutationObserver = new MutationObserver(records => {
      if (records.some(record => record.type === 'childList')) observeSizes();

      updateIndicatorStyle();
    });

    updateIndicatorStyle();
    observeSizes();
    mutationObserver.observe(tabsList, {
      attributeFilter: ['data-state'],
      childList: true,
      subtree: true
    });

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [enableIndicator, orientation]);

  return (
    <List
      className={mergedCls}
      data-slot="tabs-list"
      data-variant={type}
      dir={dir}
      {...rest}
      ref={mergedRef}
    >
      {children}

      {enableIndicator ? (
        <div
          className={mergedRootCls}
          data-slot="tabs-indicator-root"
          style={
            {
              '--skyroc-tabs-indicator-position': `${indicatorStyle.position}px`,
              '--skyroc-tabs-indicator-size': `${indicatorStyle.size}px`
            } as CSSProperties
          }
        >
          <div
            className={mergedIndicatorCls}
            data-slot="tabs-indicator"
          />
        </div>
      ) : null}
    </List>
  );
};

TabsList.displayName = 'TabsList';

export default TabsList;
