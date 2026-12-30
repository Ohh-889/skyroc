// oxlint-disable complexity
'use client';

import { cn } from '@skyroc/utils';
import { useMemo } from 'react';
import type { FocusEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { useTreeRootContext } from './context';
import { flattenChildren, handleAndDispatchCustomEvent, recurseCheckChildren } from './shared';
import { getIndentStyle } from './tree-variants';
import type { TreeItemProps, TreeItemRenderProps, TreeSelectEvent, TreeToggleEvent } from './types';

const TREE_SELECT = 'tree.select';
const TREE_TOGGLE = 'tree.toggle';

const TreeItem = (props: TreeItemProps) => {
  const {
    children,
    className,
    disabled: itemDisabled,
    disabledSelect,
    disabledToggle,
    indentSize,
    level,
    onFocus,
    onKeyDown,
    onSelect,
    onToggle,
    style,
    value,
    ...rest
  } = props;

  const {
    bubbleSelect,
    disabled: rootDisabled,
    expanded,
    expandedItems,
    modelValue,
    onActiveChange,
    onSelect: contextOnSelect,
    onToggle: contextOnToggle,
    propagateSelect,
    scrollToItem,
    selectedKeys,
    tabStopValue
  } = useTreeRootContext('TreeItem');

  const currentItem = useMemo(() => expandedItems.find(item => item.value === value), [expandedItems, value]);

  const disabled = rootDisabled || itemDisabled;

  const hasChildren = Boolean(currentItem?.hasChildren);

  const isExpanded = expanded.includes(value);

  const isSelected = selectedKeys.includes(value);

  const hasSelectedChildren = recurseCheckChildren(selectedKeys, currentItem?.data?.children);

  const isIndeterminate = useMemo(() => {
    if (!currentItem || !hasChildren || !Array.isArray(modelValue)) {
      return undefined;
    }
    const childItems = flattenChildren(currentItem.data.children);
    if (bubbleSelect) {
      const someSelected = childItems.some(child => selectedKeys.includes(child.value));
      const allSelected = childItems.every(child => selectedKeys.includes(child.value));
      return someSelected && !allSelected;
    } else if (propagateSelect && isSelected) {
      return !childItems.every(child => selectedKeys.includes(child.value));
    }
    return undefined;
  }, [currentItem, hasChildren, modelValue, bubbleSelect, propagateSelect, isSelected, selectedKeys]);

  const handleSelect = (event: TreeSelectEvent) => {
    onSelect?.(event);
    if (!event.defaultPrevented) {
      contextOnSelect(value);
    }
  };

  const handleToggle = (event: TreeToggleEvent) => {
    onToggle?.(event);

    if (!event.defaultPrevented) {
      contextOnToggle(value);
    }
  };

  function handleToggleCustomEvent(event?: KeyboardEvent | MouseEvent) {
    if (disabledToggle || !event) return;

    const eventDetail = {
      originalEvent: event,
      value,
      isExpanded,
      isSelected
    };
    handleAndDispatchCustomEvent(TREE_TOGGLE, handleToggle, eventDetail);
  }

  function handleSelectCustomEvent(event?: KeyboardEvent | MouseEvent) {
    if (disabledSelect || !event) return;

    const eventDetail = {
      originalEvent: event,
      value,
      isExpanded,
      isSelected
    };
    handleAndDispatchCustomEvent(TREE_SELECT, handleSelect, eventDetail);
  }

  const handleClick = (event: React.MouseEvent<HTMLLIElement>) => {
    if (disabled) {
      return;
    }
    event.stopPropagation();

    handleSelectCustomEvent(event.nativeEvent);

    handleToggleCustomEvent(event.nativeEvent);
  };

  function handleFocus(event: FocusEvent<HTMLLIElement>) {
    onFocus?.(event);

    if (event.target === event.currentTarget) {
      onActiveChange(value);
    }
  }

  function focusItem(element: HTMLLIElement, targetValue?: string) {
    if (!targetValue) return;

    // Look up the tree before committing, which may unmount this row.
    // 提交可能卸载当前行，因此要先取到树容器。
    const tree = element.closest('[role="tree"]');

    // Commit first: a virtualized tree only renders the target row once it becomes the tab stop.
    // 先同步提交：虚拟树要等目标行成为 Tab 停靠点后才会渲染它。
    flushSync(() => onActiveChange(targetValue));

    tree?.querySelector<HTMLElement>(`[role="treeitem"][data-value="${CSS.escape(targetValue)}"]`)?.focus();

    // Rows measured while scrolling can push the target out of view; the virtualizer corrects for that.
    // 滚动过程中测量的行可能把目标行挤出可视区，由虚拟器负责校正。
    scrollToItem?.(targetValue);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLLIElement>) {
    onKeyDown?.(event);

    const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;

    // Keys pressed in a control inside the node belong to that control.
    // 节点内部控件上的按键由控件自己处理。
    if (event.defaultPrevented || event.target !== event.currentTarget || disabled || hasModifier) return;

    const element = event.currentTarget;
    const isRtl = getComputedStyle(element).direction === 'rtl';
    const expandKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const collapseKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    const enabledItems = expandedItems.filter(item => !item.data.disabled);
    const index = enabledItems.findIndex(item => item.value === value);

    switch (event.key) {
      case 'ArrowDown':
        focusItem(element, enabledItems[index + 1]?.value);
        break;
      case 'ArrowUp':
        focusItem(element, enabledItems[index - 1]?.value);
        break;
      case 'Home':
        focusItem(element, enabledItems[0]?.value);
        break;
      case 'End':
        focusItem(element, enabledItems.at(-1)?.value);
        break;
      case expandKey:
        if (hasChildren && !isExpanded) {
          handleToggleCustomEvent(event.nativeEvent);
        } else {
          focusItem(element, enabledItems.find(item => item.parent?.value === value)?.value);
        }
        break;
      case collapseKey:
        if (hasChildren && isExpanded) {
          handleToggleCustomEvent(event.nativeEvent);
        } else {
          focusItem(element, enabledItems.find(item => item.value === currentItem?.parent?.value)?.value);
        }
        break;
      case 'Enter':
      case ' ':
        handleSelectCustomEvent(event.nativeEvent);
        handleToggleCustomEvent(event.nativeEvent);
        break;
      default:
        return;
    }

    event.preventDefault();
  }

  const renderProps: TreeItemRenderProps = { isExpanded, isSelected, isIndeterminate, hasChildren };

  const indentStyle = getIndentStyle(level, indentSize);

  return (
    <li
      aria-disabled={disabled || undefined}
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-level={level}
      aria-selected={isSelected}
      className={cn(className)}
      data-contains-selected={hasSelectedChildren ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-expanded={isExpanded ? '' : undefined}
      data-indent={level}
      data-selected={isSelected ? '' : undefined}
      data-value={value}
      role="treeitem"
      style={{ ...indentStyle, ...style }}
      tabIndex={!disabled && value === tabStopValue ? 0 : -1}
      onClick={handleClick}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {typeof children === 'function' ? children(renderProps) : children}
    </li>
  );
};

export default TreeItem;
