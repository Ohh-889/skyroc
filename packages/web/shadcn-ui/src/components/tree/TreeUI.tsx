'use client';

import { cn } from '@skyroc/utils';
import type { ReactNode } from 'react';
import type { ClassValue, ThemeSize } from '../../types/shared';
import { Icon } from '../icon';
import { treeItemContentVariants, treeVariants } from './tree-variants';
import TreeItem from './TreeItem';
import TreeRoot from './TreeRoot';
import type { TreeItemData, TreeProps } from './types';

interface DefaultItemContentProps {
  /** Whether to show the arrow */
  hasChildren: boolean;
  /** Class of the arrow wrapper */
  indicatorClassName?: ClassValue;
  /** Whether the arrow points down */
  isExpanded: boolean;
  /** Whether to use the selected style */
  isSelected: boolean;
  /** Text of the node */
  label: ReactNode;
  /** Spacing of the row */
  size?: ThemeSize;
}

const DefaultItemContent = (props: DefaultItemContentProps) => {
  const { hasChildren, indicatorClassName, isExpanded, isSelected, label, size } = props;

  const { itemIndicator } = treeVariants();

  return (
    <div
      className={treeItemContentVariants({ size })}
      data-selected={isSelected ? '' : undefined}
    >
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
    </div>
  );
};

const TreeUI = <T extends TreeItemData = TreeItemData>(props: TreeProps<T>) => {
  const {
    className,
    classNames,
    disabledSelect,
    disabledToggle,
    indentSize,
    items,
    onSelect,
    onToggle,
    ref,
    renderItem,
    size,
    ...rest
  } = props;

  return (
    <TreeRoot
      className={className || classNames?.root}
      items={items}
      ref={ref}
      size={size}
      {...rest}
    >
      {({ expanded, flattenItems, modelValue, select, toggle }) =>
        flattenItems.map(item => (
          <TreeItem
            className={classNames?.item}
            disabled={item.data.disabled}
            disabledSelect={disabledSelect}
            disabledToggle={disabledToggle}
            indentSize={indentSize}
            key={item._id}
            level={item.level}
            value={item.value}
            onSelect={onSelect}
            onToggle={onToggle}
          >
            {({ hasChildren, isExpanded, isIndeterminate, isSelected }) =>
              renderItem ? (
                renderItem({
                  item,
                  isExpanded,
                  isSelected,
                  isIndeterminate,
                  hasChildren,
                  flattenItems,
                  modelValue,
                  expanded,
                  select,
                  toggle
                })
              ) : (
                <DefaultItemContent
                  hasChildren={hasChildren}
                  indicatorClassName={classNames?.itemIndicator}
                  isExpanded={isExpanded}
                  isSelected={isSelected}
                  label={'label' in item.data ? item.data.label : item.value}
                  size={size}
                />
              )
            }
          </TreeItem>
        ))
      }
    </TreeRoot>
  );
};

export default TreeUI;
