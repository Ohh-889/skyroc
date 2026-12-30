'use client';

import type { ComponentRef, RefAttributes } from 'react';
import type { Content } from 'vaul';
import { Drawer, Root as _Root } from 'vaul';
import { DialogFooter, DialogHeader } from '../dialog';
import BottomSheetClose from './BottomSheetClose';
import BottomSheetContent from './BottomSheetContent';
import BottomSheetDescription from './BottomSheetDescription';
import BottomSheetTitle from './BottomSheetTitle';
import type { BottomSheetProps } from './types';

const BottomSheetUI = (props: BottomSheetProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const {
    children,
    classNames,
    closeProps,
    contentProps,
    description,
    descriptionProps,
    footer,
    footerProps,
    headerProps,
    ref,
    shouldScaleBackground = true,
    showClose,
    size,
    title,
    titleProps,
    trigger
  } = props;

  return (
    <_Root
      shouldScaleBackground={shouldScaleBackground}
      {...props}
    >
      <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>

      <BottomSheetContent
        classNames={classNames}
        ref={ref}
        size={size}
        // 没有描述时去掉 aria-describedby，避免指向不存在的元素
        {...(description ? null : { 'aria-describedby': undefined })}
        {...contentProps}
      >
        <DialogHeader
          className={classNames?.header}
          size={size}
          {...headerProps}
        >
          <BottomSheetTitle
            className={classNames?.title}
            size={size}
            {...titleProps}
          >
            {title}
          </BottomSheetTitle>

          {description ? (
            <BottomSheetDescription
              className={classNames?.description}
              size={size}
              {...descriptionProps}
            >
              {description}
            </BottomSheetDescription>
          ) : null}
        </DialogHeader>

        {showClose ? (
          <BottomSheetClose
            className={classNames?.close}
            size={size}
            {...closeProps}
          />
        ) : null}

        {children}

        {footer ? (
          <DialogFooter
            className={classNames?.footer || 'flex-col-reverse!'}
            size={size}
            {...footerProps}
          >
            {footer}
          </DialogFooter>
        ) : null}
      </BottomSheetContent>
    </_Root>
  );
};

BottomSheetUI.displayName = 'BottomSheetUI';

export default BottomSheetUI;
