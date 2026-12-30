'use client';

import { cn } from '@skyroc/utils';
import { CircleAlert, CircleCheck, CircleX, Info } from 'lucide-react';
import type { Content } from 'radix-ui/alert-dialog';
import { AlertDialog as AlertDialogRoot, Portal, Trigger } from 'radix-ui/alert-dialog';
import { Slot } from 'radix-ui/slot';
import type { ComponentRef, RefAttributes } from 'react';
import { isValidElement } from 'react';
import AlertDialogAction from './AlertDialogAction';
import AlertDialogCancel from './AlertDialogCancel';
import AlertDialogContent from './AlertDialogContent';
import AlertDialogDescription from './AlertDialogDescription';
import AlertDialogFooter from './AlertDialogFooter';
import AlertDialogHeader from './AlertDialogHeader';
import AlertDialogMedia from './AlertDialogMedia';
import AlertDialogOverlay from './AlertDialogOverlay';
import AlertDialogTitle from './AlertDialogTitle';
import type { AlertDialogProps, AlertType } from './types';

const iconRecord: Record<AlertType, React.ReactNode> = {
  destructive: <CircleX className="text-destructive" />,
  info: <Info className="text-info" />,
  success: <CircleCheck className="text-success" />,
  warning: <CircleAlert className="text-warning" />
};

/** 显式传入的 icon 优先，否则按 type 取内置图标 */
const getTitleIcon = (icon: React.ReactNode, type?: AlertType, className?: string) => {
  if (icon) return <Slot className={className}>{isValidElement(icon) ? icon : <span>{icon}</span>}</Slot>;

  if (!type) return null;

  return <Slot className={className}>{iconRecord[type]}</Slot>;
};

function getHeaderClasses(props: AlertDialogProps) {
  const { classNames, icon, media, size = 'md', type } = props;
  const stackedIcon = size === 'md' && Boolean(type) && !icon && !media;

  return {
    header: cn(stackedIcon && 'sm:text-center', classNames?.header),
    title: cn(stackedIcon && 'flex-col gap-y-3 [&>svg]:size-9', classNames?.title)
  };
}

const AlertDialogUI = (props: AlertDialogProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const {
    cancelButtonProps,
    cancelText = 'Cancel',
    children,
    className,
    classNames,
    container,
    contentProps,
    defaultOpen,
    description,
    descriptionProps,
    disabledPortal,
    footer,
    footerProps,
    forceMount,
    forceMountOverlay,
    forceMountPortal,
    headerProps,
    icon,
    media,
    mediaProps,
    okButtonProps,
    okText = 'OK',
    onCancel,
    onOk,
    onOpenChange,
    open,
    overlayProps,
    ref,
    showCancel = true,
    size,
    title,
    titleProps,
    trigger,
    type,
    ...rest
  } = props;

  const headerClasses = getHeaderClasses(props);

  const overlayNode = (
    <AlertDialogOverlay
      className={classNames?.overlay}
      forceMount={forceMountOverlay}
      {...overlayProps}
    />
  );

  const contentNode = (
    <AlertDialogContent
      {...rest}
      className={className || classNames?.content}
      forceMount={forceMount}
      ref={ref}
      size={size}
      {...contentProps}
    >
      <AlertDialogHeader
        className={headerClasses.header}
        size={size}
        {...headerProps}
      >
        {media ? (
          <AlertDialogMedia
            className={classNames?.media}
            size={size}
            {...mediaProps}
          >
            {media}
          </AlertDialogMedia>
        ) : null}

        <AlertDialogTitle
          className={headerClasses.title}
          size={size}
          {...titleProps}
        >
          {getTitleIcon(icon, type, cn(classNames?.icon))}
          {title}
        </AlertDialogTitle>

        <AlertDialogDescription
          className={classNames?.description}
          size={size}
          {...descriptionProps}
        >
          {description}
        </AlertDialogDescription>
      </AlertDialogHeader>

      {children}

      {footer !== null && footer !== false && (
        <AlertDialogFooter
          className={classNames?.footer}
          size={size}
          {...footerProps}
        >
          {footer || (
            <>
              {showCancel ? (
                <AlertDialogCancel
                  onClick={onCancel}
                  {...cancelButtonProps}
                >
                  {cancelText}
                </AlertDialogCancel>
              ) : null}

              <AlertDialogAction
                onClick={onOk}
                {...okButtonProps}
              >
                {okText}
              </AlertDialogAction>
            </>
          )}
        </AlertDialogFooter>
      )}
    </AlertDialogContent>
  );

  return (
    <AlertDialogRoot
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
    >
      <Trigger asChild>{trigger}</Trigger>

      {disabledPortal ? (
        <>
          {overlayNode}
          {contentNode}
        </>
      ) : (
        <Portal
          container={container}
          forceMount={forceMountPortal || forceMount}
        >
          {/* 不要用 Fragment 包裹：Portal 按直接子元素处理退场动画 */}
          {overlayNode}
          {contentNode}
        </Portal>
      )}
    </AlertDialogRoot>
  );
};

AlertDialogUI.displayName = 'AlertDialogUI';

export default AlertDialogUI;
