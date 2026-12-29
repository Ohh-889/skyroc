'use client';

import React from 'react';
import { ListItemUI } from './ListItemUI';
import { ListRoot } from './ListRoot';
import type { ListItemVariant, ListProps } from './types';

// Bordered or filled items already look separate, so no divider is added between them.
// 带边框或背景的列表项本身已有区分，不再自动添加分隔线。
function hasOwnBoundary(variant?: ListItemVariant) {
  return variant === 'muted' || variant === 'outline';
}

export const ListUI = React.forwardRef<HTMLUListElement, ListProps>((props, ref) => {
  const {
    children: _children,
    className,
    classNames,
    contentProps,
    descriptionProps,
    items,
    leading,
    size,
    titleProps,
    trailing,
    variant,
    ...rest
  } = props;

  const length = items.length;

  return (
    <ListRoot
      className={className || classNames?.root}
      ref={ref}
      size={size}
      {...rest}
    >
      {items.map((item, index) => (
        <ListItemUI
          classNames={classNames}
          contentProps={contentProps}
          descriptionProps={descriptionProps}
          divider={index !== length - 1 && !hasOwnBoundary(item.variant ?? variant)}
          key={String(index)}
          leading={leading}
          size={size}
          titleProps={titleProps}
          trailing={trailing}
          variant={variant}
          {...item}
        />
      ))}
    </ListRoot>
  );
});

ListUI.displayName = 'ListUI';
