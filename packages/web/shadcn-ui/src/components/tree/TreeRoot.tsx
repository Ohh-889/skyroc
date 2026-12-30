// oxlint-disable complexity
'use client';

import { cn } from '@skyroc/utils';
import { useComposedRefs, useControllableState } from 'radix-ui/internal';
import { useCallback, useMemo, useRef } from 'react';
import { TreeRootProvider } from './context';
import { useAutoAnimate, useTreeTabStop } from './hooks';
import { findParentPath, flattenChildren, flattenItems } from './shared';
import { treeVariants } from './tree-variants';
import type { FlattenedItem, TreeItemData, TreeRootProps } from './types';

const TreeRoot = <T extends TreeItemData = TreeItemData>(props: TreeRootProps<T>) => {
  const {
    allowParentSelect,
    bottom,
    bubbleSelect,
    children,
    className,
    defaultExpanded = [],
    defaultValue,
    disabled,
    expanded: controlledExpanded,
    items,
    multiple,
    onExpandedChange,
    onValueChange,
    propagateSelect,
    ref,
    selectionBehavior = 'toggle',
    size,
    toggleBehavior = 'multiple',
    top,
    value: controlledValue,
    ...rest
  } = props;

  const [animateRef] = useAutoAnimate();

  const firstValue = useRef<string>('');

  const interRef = useComposedRefs(animateRef, ref);

  const [modelValue, setModelValue] = useControllableState({
    caller: 'tree-root',
    defaultProp: defaultValue ?? (multiple ? [] : ''),
    onChange: onValueChange,
    prop: controlledValue
  });

  const [expanded, setExpanded] = useControllableState({
    caller: 'tree-root-expanded',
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

  const expandedItems = flattenItems(items, expanded);

  const [tabStopValue, setActiveValue] = useTreeTabStop(expandedItems, selectedKeys, disabled);

  const { root } = treeVariants({ size });

  // eslint-disable-next-line complexity
  const onSelect = useCallback(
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
        const childItems = flattenChildren(item.data.children);
        const isSelected = newValue.includes(value);
        // `newValue` already includes the click, so a parent found in it has just been selected.
        // `newValue` 已包含本次点击的结果，父节点在其中即表示刚被选中。
        if (isSelected) {
          newValue = [...new Set([...newValue, ...childItems.map(child => child.value)])];
        } else {
          newValue = newValue.filter(v => !childItems.some(child => child.value === v));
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

  const onToggle = useCallback(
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
      isVirtual: false,
      size,
      onSelect,
      onToggle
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
      size,
      onSelect,
      onToggle
    ]
  );

  return (
    <TreeRootProvider value={contextValue}>
      <ul
        aria-disabled={disabled || undefined}
        aria-multiselectable={multiple || undefined}
        className={cn(root(), className)}
        data-disabled={disabled ? '' : undefined}
        ref={interRef}
        role="tree"
        {...rest}
      >
        {top}

        {
          // eslint-disable-next-line react-hooks/refs
          children({
            flattenItems: expandedItems,
            modelValue,
            expanded,
            select: onSelect,
            toggle: onToggle
          })
        }

        {bottom}
      </ul>
    </TreeRootProvider>
  );
};

export default TreeRoot;
