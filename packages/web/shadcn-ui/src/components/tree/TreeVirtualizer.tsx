// oxlint-disable complexity
'use client';
/* eslint-disable react-hooks/incompatible-library */

import { cn } from '@skyroc/utils';
import {
  type Range,
  type VirtualItem,
  type Virtualizer,
  defaultRangeExtractor,
  useVirtualizer
} from '@tanstack/react-virtual';
import { useComposedRefs, useControllableState } from 'radix-ui/internal';
import type { CSSProperties, ComponentPropsWithRef, ReactNode, Ref } from 'react';
import { useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import type { ClassValue, StyledComponentProps } from '../../types/shared';
import { Icon } from '../icon';
import { TreeRootProvider } from './context';
import { useTreeRowAnimation, useTreeTabStop } from './hooks';
import { findParentPath, flattenChildren, flattenItems } from './shared';
import { treeVariants } from './tree-variants';
import TreeItem from './TreeItem';
import type {
  FlattenedItem,
  TreeClassNames,
  TreeItemData,
  TreeItemProps,
  TreeItemRenderProps,
  TreeRootProps,
  TreeRootRenderProps
} from './types';

export interface TreeVirtualizerProps<T extends TreeItemData = TreeItemData>
  extends
    StyledComponentProps<
      Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onScroll' | 'onSelect' | 'onToggle'>
    >,
    // The root is a `div`, so the `ul` attributes and `ref` of `TreeRoot` do not apply.
    // 根元素为 `div`，因此不沿用 `TreeRoot` 中 `ul` 的属性和 `ref`。
    Omit<TreeRootProps<T>, 'children' | Exclude<keyof ComponentPropsWithRef<'ul'>, 'defaultValue'>>,
    Pick<TreeItemProps, 'disabledSelect' | 'disabledToggle' | 'indentSize' | 'onSelect' | 'onToggle'> {
  /** Custom class names for component slots */
  classNames?: TreeClassNames & {
    virtualContainer?: string;
    virtualContent?: string;
  };
  /** Let rows take their natural height and measure it, using `itemSize` as the estimate */
  dynamic?: boolean;
  /** Height of the virtual container */
  height: number | string;
  /** Estimated item height for virtualization */
  itemSize?: number | ((index: number) => number);
  /** Callback when scroll offset changes */
  onScroll?: (offset: number) => void;
  /** Overscan count for rendering extra items */
  overscan?: number;
  /** Custom render function for each tree item */
  renderItem?: (props: TreeItemRenderProps & { item: FlattenedItem<T> } & TreeRootRenderProps<T>) => ReactNode;
  /** Reference to the virtualizer instance */
  virtualizerRef?: Ref<TreeVirtualizerRef<T> | null>;
  /** Width of the virtual container */
  width?: number | string;
}

export interface TreeVirtualizerRef<T extends TreeItemData = TreeItemData> {
  containerRef: HTMLDivElement | null;
  flattenItems: FlattenedItem<T>[];
  scrollToIndex: (index: number, options?: { align?: 'auto' | 'center' | 'end' | 'start' }) => void;
  scrollToValue: (value: string, options?: { align?: 'auto' | 'center' | 'end' | 'start' }) => void;
  virtualizer: Virtualizer<HTMLDivElement, Element>;
}

interface DefaultItemContentProps {
  /** Whether to show the arrow */
  hasChildren: boolean;
  /** Class of the arrow wrapper */
  indicatorClassName?: ClassValue;
  /** Whether the arrow points down */
  isExpanded: boolean;
  /** Text of the node */
  label: ReactNode;
}

const DefaultItemContent = (props: DefaultItemContentProps) => {
  const { hasChildren, indicatorClassName, isExpanded, label } = props;

  const { itemIndicator } = treeVariants();

  return (
    <>
      {hasChildren ? (
        <span
          className={cn(itemIndicator(), indicatorClassName)}
          data-expanded={isExpanded ? '' : undefined}
        >
          <Icon icon="lucide:chevron-right" />
        </span>
      ) : (
        <span className="w-[1em] shrink-0" />
      )}
      <span className="flex-1 truncate">{label}</span>
    </>
  );
};

const TreeVirtualizer = <T extends TreeItemData = TreeItemData>(props: TreeVirtualizerProps<T>) => {
  const {
    allowParentSelect,
    bottom,
    bubbleSelect,
    className,
    classNames,
    defaultExpanded = [],
    defaultValue,
    disabled,
    disabledSelect,
    disabledToggle,
    dynamic,
    expanded: controlledExpanded,
    // Virtual props
    height,
    indentSize,
    items,
    itemSize = 36,
    multiple,
    onExpandedChange,
    onScroll,
    // TreeItem props
    onSelect,
    onToggle,
    onValueChange,
    overscan = 5,
    propagateSelect,
    ref,
    renderItem,
    selectionBehavior = 'toggle',
    size,
    style,
    toggleBehavior = 'multiple',
    top,
    value: controlledValue,
    virtualizerRef,
    width,
    ...rest
  } = props;

  const { root, virtualContainer, virtualContent } = treeVariants({ size });

  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLUListElement>(null);
  const firstValue = useRef<string>('');

  const containerRef = useComposedRefs(rootRef, ref);

  const [modelValue, setModelValue] = useControllableState({
    caller: 'tree-virtualizer',
    defaultProp: defaultValue ?? (multiple ? [] : ''),
    onChange: onValueChange,
    prop: controlledValue
  });

  const [expanded, setExpanded] = useControllableState({
    caller: 'tree-virtualizer-expanded',
    defaultProp: defaultExpanded,
    onChange: onExpandedChange,
    prop: controlledExpanded
  });

  const selectedKeys = useMemo(() => {
    if (multiple && Array.isArray(modelValue)) {
      return modelValue;
    }
    return modelValue ? ([modelValue] as string[]) : [];
  }, [multiple, modelValue]);

  const expandedItems = useMemo(() => flattenItems(items, expanded), [items, expanded]);

  const [tabStopValue, setActiveValue] = useTreeTabStop(expandedItems, selectedKeys, disabled);

  const tabStopIndex = expandedItems.findIndex(item => item.value === tabStopValue);

  // eslint-disable-next-line complexity
  const handleSelect = useCallback(
    (value: string) => {
      if (disabled) {
        return;
      }

      const item = expandedItems.find(i => i.value === value);

      if (item?.hasChildren && !allowParentSelect) {
        return;
      }

      let newValue: string | string[];

      if (multiple && Array.isArray(modelValue)) {
        if (selectionBehavior === 'replace') {
          newValue = [value];
          firstValue.current = value;
        } else {
          const index = modelValue.findIndex(v => v === value);
          newValue = index !== -1 ? modelValue.filter(v => v !== value) : [...modelValue, value];
        }
      } else if (selectionBehavior === 'replace') {
        newValue = value;
      } else if (!Array.isArray(modelValue) && modelValue === value) {
        newValue = '';
      } else {
        newValue = value;
      }

      if (bubbleSelect && multiple && Array.isArray(newValue) && item) {
        const bubbleUp = (currentItem: FlattenedItem<TreeItemData>) => {
          if (!currentItem.parent) {
            return;
          }
          const parentItem = expandedItems.find(i => i.value === currentItem.parent?.value);
          if (!parentItem) {
            return;
          }
          const isAllSelected = parentItem.data.children?.every(child => (newValue as string[]).includes(child.value));
          if (isAllSelected) {
            newValue = [...new Set([...(newValue as string[]), parentItem.data.value])];
          } else {
            newValue = (newValue as string[]).filter(v => v !== parentItem.data.value);
          }
          bubbleUp(parentItem);
        };
        bubbleUp(item);
      }

      if (propagateSelect && multiple && Array.isArray(newValue) && item) {
        const children = flattenChildren(item.data.children);
        const isSelected = newValue.includes(value);
        // `newValue` already includes the click, so a parent found in it has just been selected.
        // `newValue` 已包含本次点击的结果，父节点在其中即表示刚被选中。
        if (isSelected) {
          newValue = [...new Set([...newValue, ...children.map(child => child.value)])];
        } else {
          newValue = newValue.filter(v => !children.some(child => child.value === v));
        }
      }

      setModelValue(newValue);
    },
    [
      disabled,
      expandedItems,
      allowParentSelect,
      multiple,
      modelValue,
      selectionBehavior,
      bubbleSelect,
      propagateSelect,
      setModelValue
    ]
  );

  const handleToggle = useCallback(
    (value: string) => {
      if (disabled) {
        return;
      }
      const item = expandedItems.find(i => i.value === value);
      if (!item?.data?.children) {
        return;
      }
      if (expanded.includes(value)) {
        setExpanded(expanded.filter(v => v !== value));
        return;
      }
      if (toggleBehavior === 'single') {
        const parentPath = findParentPath(value, items);
        setExpanded(parentPath ? [...parentPath, value] : [value]);
      } else {
        setExpanded([...expanded, value]);
      }
    },
    [disabled, expandedItems, expanded, toggleBehavior, items, setExpanded]
  );

  function getEstimateSize(index: number) {
    if (typeof itemSize === 'function') {
      return itemSize(index);
    }
    return itemSize;
  }

  // Must be stable: a new `getItemKey` makes the virtualizer recompute every row.
  // 必须保持引用稳定：`getItemKey` 变化会让虚拟器重新计算所有行。
  const getItemKey = useCallback((index: number) => expandedItems[index]._id, [expandedItems]);

  // Keep the tab stop rendered so the tree stays reachable and focus survives scrolling.
  // 始终渲染 Tab 停靠点，保证树可被聚焦，且滚动时不丢失焦点。
  function extractRange(range: Range) {
    const indexes = defaultRangeExtractor(range);

    if (tabStopIndex === -1 || indexes.includes(tabStopIndex)) return indexes;

    return tabStopIndex < indexes[0] ? [tabStopIndex, ...indexes] : [...indexes, tabStopIndex];
  }

  const virtualizer = useVirtualizer<HTMLDivElement, Element>({
    getScrollElement: () => rootRef.current,
    count: expandedItems.length,
    estimateSize: getEstimateSize,
    getItemKey,
    rangeExtractor: extractRange,
    overscan,
    onChange: instance => {
      onScroll?.(instance.scrollOffset ?? 0);
    }
  });

  useTreeRowAnimation(contentRef, expandedItems, virtualizer);

  const virtualItems = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();

  const scrollToIndex = useCallback(
    (index: number, options?: { align?: 'auto' | 'center' | 'end' | 'start' }) => {
      virtualizer.scrollToIndex(index, options);
    },
    [virtualizer]
  );

  const scrollToValue = useCallback(
    (value: string, options?: { align?: 'auto' | 'center' | 'end' | 'start' }) => {
      const index = expandedItems.findIndex(item => item.value === value);
      if (index !== -1) {
        virtualizer.scrollToIndex(index, options);
      }
    },
    [virtualizer, expandedItems]
  );

  useImperativeHandle(
    virtualizerRef,
    () => ({
      containerRef: rootRef.current,
      virtualizer,
      flattenItems: expandedItems,
      scrollToIndex,
      scrollToValue
    }),
    [virtualizer, expandedItems, scrollToIndex, scrollToValue]
  );

  const contextValue = useMemo(
    () => ({
      modelValue,
      expanded,
      selectedKeys,
      expandedItems,
      items,
      multiple,
      disabled,
      selectionBehavior,
      propagateSelect,
      bubbleSelect,
      allowParentSelect,
      tabStopValue,
      onActiveChange: setActiveValue,
      scrollToItem: scrollToValue,
      isVirtual: true,
      size,
      onSelect: handleSelect,
      onToggle: handleToggle
    }),
    [
      modelValue,
      selectedKeys,
      expanded,
      expandedItems,
      items,
      multiple,
      disabled,
      selectionBehavior,
      propagateSelect,
      bubbleSelect,
      allowParentSelect,
      tabStopValue,
      setActiveValue,
      scrollToValue,
      size,
      handleSelect,
      handleToggle
    ]
  );

  const containerStyle: CSSProperties = {
    height,
    width: width ?? '100%',
    overflow: 'auto',
    contain: 'strict',
    ...style
  };

  const contentStyle: CSSProperties = {
    height: totalSize,
    width: '100%',
    position: 'relative'
  };

  const renderProps: TreeRootRenderProps<T> = {
    flattenItems: expandedItems,
    modelValue,
    expanded,
    select: handleSelect,
    toggle: handleToggle
  };

  function renderRow(virtualItem: VirtualItem) {
    const item = expandedItems[virtualItem.index];

    const itemStyle: CSSProperties = {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: dynamic ? undefined : `${virtualItem.size}px`,
      transform: `translateY(${virtualItem.start}px)`
    };

    return (
      <TreeItem
        className={classNames?.item}
        data-index={virtualItem.index}
        disabled={item.data.disabled}
        disabledSelect={disabledSelect}
        disabledToggle={disabledToggle}
        indentSize={indentSize}
        key={item._id}
        level={item.level}
        ref={dynamic ? virtualizer.measureElement : undefined}
        style={itemStyle}
        value={item.value}
        onSelect={onSelect}
        onToggle={onToggle}
      >
        {({ hasChildren, isExpanded, isIndeterminate, isSelected }: TreeItemRenderProps) =>
          renderItem ? (
            renderItem({ item, isExpanded, isSelected, isIndeterminate, hasChildren, ...renderProps })
          ) : (
            <DefaultItemContent
              hasChildren={hasChildren}
              indicatorClassName={classNames?.itemIndicator}
              isExpanded={isExpanded}
              label={'label' in item.data ? item.data.label : item.value}
            />
          )
        }
      </TreeItem>
    );
  }

  return (
    <TreeRootProvider value={contextValue}>
      <div
        aria-disabled={disabled || undefined}
        aria-multiselectable={multiple || undefined}
        className={cn(root(), virtualContainer(), className, classNames?.virtualContainer)}
        data-disabled={disabled ? '' : undefined}
        ref={containerRef}
        role="tree"
        style={containerStyle}
        {...rest}
      >
        {top}

        <ul
          className={cn(virtualContent(), classNames?.root, classNames?.virtualContent)}
          ref={contentRef}
          style={contentStyle}
        >
          {virtualItems.map(renderRow)}
        </ul>

        {bottom}
      </div>
    </TreeRootProvider>
  );
};

export default TreeVirtualizer;
