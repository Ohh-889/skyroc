'use client';

import { cn } from '@skyroc/utils';
import { isValidElement } from 'react';
import type { ReactNode } from 'react';
import { Divider } from '../divider';
import { listVariants } from './list-variants';
import { ListContent } from './ListContent';
import { ListDescription } from './ListDescription';
import { ListItem } from './ListItem';
import { ListTitle } from './ListTitle';
import type { ListItemUIProps } from './types';

function getDividerNode(divider?: ReactNode) {
  if (!divider) return null;

  // Only `<li>` is valid inside `<ul>`; the presentation role keeps it out of the item count.
  // `<ul>` 内只能放 `<li>`；presentation 角色避免它被计入列表项数量。
  return (
    <li
      className="list-none"
      data-slot="list-divider"
      role="presentation"
    >
      {isValidElement(divider) ? divider : <Divider />}
    </li>
  );
}

export const ListItemUI = (props: ListItemUIProps) => {
  const {
    className,
    classNames,
    content,
    contentProps,
    description,
    descriptionProps,
    divider,
    leading,
    size,
    title,
    titleProps,
    trailing,
    ...rest
  } = props;

  const { item } = listVariants({ size });

  return (
    <>
      <ListItem
        className={cn(item(), className, classNames?.item)}
        size={size}
        {...rest}
      >
        {leading}

        <ListContent
          className={classNames?.content}
          size={size}
          {...contentProps}
        >
          {title ? (
            <ListTitle
              className={classNames?.title}
              size={size}
              {...titleProps}
            >
              {title}
            </ListTitle>
          ) : null}

          {description ? (
            <ListDescription
              className={classNames?.description}
              size={size}
              {...descriptionProps}
            >
              {description}
            </ListDescription>
          ) : null}

          {content}
        </ListContent>

        {trailing}
      </ListItem>

      {getDividerNode(divider)}
    </>
  );
};
