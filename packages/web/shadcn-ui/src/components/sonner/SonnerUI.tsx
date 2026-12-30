'use client';

import { cn } from '@skyroc/utils';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import type { ToastClassnames, ToasterProps } from 'sonner';
import { Toaster as Sonner, toast, useSonner } from 'sonner';
import { MESSAGE_TOASTER_ID } from './message';
import { NOTIFICATION_TOASTER_ID } from './notification';

const css = {
  '--border-radius': 'calc(var(--radius) - 2px)',
  '--error-text': 'hsl(var(--destructive))',
  '--info-text': 'hsl(var(--info))',
  '--normal-bg': 'hsl(var(--background))',
  '--normal-border': 'hsl(var(--border))',
  '--normal-text': 'hsl(var(--foreground))',
  '--success-text': 'hsl(var(--success))',
  '--warning-text': 'hsl(var(--warning))',
  pointerEvents: 'auto'
};

const toastVariants =
  '!border-border !bg-card !text-card-foreground !shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1),_0_2px_4px_-2px_rgb(0_0_0_/_0.1)] group  !opacity-100';

const actionButton =
  '!inline-flex !h-[26px] justify-center  px-2  gap-1 leading-5  whitespace-nowrap   focus-visible:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 !bg-primary !text-primary-foreground ';

const cancelButton =
  '!inline-flex !h-[26px] justify-center px-2  gap-1 leading-5  whitespace-nowrap   focus-visible:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 !border !border-border !bg-background !text-foreground active:shadow-[0_4px_6px_-1px_rgb(0_0_0_/_0.1),_0_2px_4px_-2px_rgb(0_0_0_/_0.1)]';

const description = 'text-sm !text-muted-foreground';

// Add !mt-0.5 to fix icon vertical alignment with title text
const icon =
  'group-data-[type=success]:text-success group-data-[type=info]:text-info group-data-[type=warning]:text-warning group-data-[type=error]:text-destructive';

const title = 'text-sm font-medium';

// Collapsed stack look shared by toast and notification: rounder card, deeper layers, softer motion.
// toast 与 notification 共用的折叠外观：更大的圆角、更明显的层次、更柔和的动画。
const stackVariants = [
  '!rounded-2xl',
  // Sonner shrinks each layer by 5%; use 10% and anchor to the peeking edge so the layers stay evenly spaced.
  // sonner 每层只缩小 5%，这里改为 10%，并以露出的一侧为缩放原点，保证层间距均匀。
  // Sonner negates --scale before applying it, hence the -1.
  // sonner 使用 --scale 时会取反，所以这里是减 1。
  'data-[y-position=bottom]:!origin-top data-[y-position=top]:!origin-bottom',
  'data-[front=false]:data-[expanded=false]:![--scale:calc(var(--toasts-before)*0.1-1)]',
  // Leave swiping untouched so the card keeps following the pointer.
  // 滑动时不覆盖 transition，保证卡片跟手。
  'motion-safe:data-[swiping=false]:![transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_400ms,height_400ms,box-shadow_200ms]'
].join(' ');

const closeButton =
  '!size-7 !rounded-md !border-0 !bg-transparent !text-muted-foreground !transform-none !left-auto !right-3 rtl:!right-auto rtl:!left-3 hover:!bg-accent hover:!text-foreground focus-visible:!shadow-none focus-visible:!outline-2 focus-visible:!outline-primary [&>svg]:!size-4';

const toastClassNames: ToastClassnames = {
  closeButton: cn(closeButton, '!top-1/2 !-translate-y-1/2'),
  toast: cn(toastVariants, stackVariants, 'has-[[data-close-button]]:!pe-12')
};

const notificationClassNames: ToastClassnames = {
  closeButton: cn(closeButton, '!top-3'),
  toast: cn(toastVariants, stackVariants)
};

const messageClassNames: ToastClassnames = {
  toast: toastVariants
};

/** Merge the built-in class names of one form with the user's overrides. */
/** 合并某一形态的内置 class 与用户传入的 class。 */
function mergeClassNames(base: ToastClassnames, custom?: ToastClassnames): ToastClassnames {
  return {
    ...custom,
    actionButton: cn(actionButton, custom?.actionButton),
    cancelButton: cn(cancelButton, custom?.cancelButton),
    closeButton: cn(base.closeButton, custom?.closeButton),
    description: cn(description, custom?.description),
    icon: cn(icon, custom?.icon),
    title: cn(title, custom?.title),
    toast: cn(base.toast, custom?.toast)
  };
}

// Sonner unmounts a toast 200ms after closing it; wait a little longer before resetting.
// sonner 关闭 toast 200ms 后才卸载，重置前多等一会儿，避免打断退场动画。
const RESET_DELAY = 300;

/** Whether any toast of the given toaster is still active. */
/** 指定 toaster 是否仍有未关闭的 toast。 */
function hasActiveToast(toasterId?: string) {
  return toast.getToasts().some(item => ('toasterId' in item ? item.toasterId : undefined) === toasterId);
}

/**
 * One toaster per form, reset whenever it runs empty.
 *
 * Every sonner toaster also records the toasts of the other toasters and never drops them, so closing the last hovered
 * toast leaves it expanded and pauses the timer of the next one. Remounting clears that state.
 *
 * 每种形态一个 toaster，清空后重置。sonner 的每个 toaster 都会记录其他 toaster 的 toast 且不会移除， 导致悬停时关闭最后一条后仍停留在展开状态，下一条的计时也被暂停。重新挂载可清掉这些状态。
 */
const ToasterLayer = (props: ToasterProps) => {
  const { id } = props;

  const [resetKey, setResetKey] = useState(0);

  const { toasts } = useSonner();

  const isEmpty = !toasts.some(item => (id ? item.toasterId === id : !item.toasterId));

  useEffect(() => {
    if (isEmpty) return undefined;

    // Runs when the layer turns empty: the cleanup of the non-empty state.
    // 由非空变为空时，通过清理函数触发重置。
    return () => {
      setTimeout(() => {
        // A toast may have arrived meanwhile; remounting now would drop it.
        // 期间可能又来了新的 toast，此时重新挂载会把它丢掉。
        if (hasActiveToast(id)) return;

        // Flush synchronously so the new toaster subscribes before any other toast is published.
        // 同步提交，确保新的 toaster 在下一条 toast 发布前完成订阅。
        flushSync(() => setResetKey(key => key + 1));
      }, RESET_DELAY);
    };
  }, [id, isEmpty]);

  return (
    <Sonner
      key={resetKey}
      {...props}
    />
  );
};

const SonnerUI = (props: ToasterProps) => {
  const { theme = 'system' } = useTheme();

  const {
    closeButton: showCloseButton = true,
    expand = false,
    id,
    position,
    style = css as CSSProperties,
    toastOptions,
    ...rest
  } = props;

  const shared = { theme: theme as ToasterProps['theme'], ...rest };

  const toaster = (
    <ToasterLayer
      {...shared}
      closeButton={showCloseButton}
      expand={expand}
      id={id}
      position={position}
      style={style}
      toastOptions={{ ...toastOptions, classNames: mergeClassNames(toastClassNames, toastOptions?.classNames) }}
    />
  );

  // An explicit id means the caller manages its own toaster, so message and notification stay with the global one.
  // 显式传入 id 说明是调用方自管的 toaster，message 与 notification 仍归全局容器。
  if (id) return toaster;

  // Sonner shares expand, hover and front-card height per toaster, so each form needs its own.
  // sonner 的 expand、悬停状态和首卡高度都是 toaster 级共享的，所以每种形态各用一个。
  return (
    <>
      {toaster}

      <ToasterLayer
        {...shared}
        expand={expand}
        id={NOTIFICATION_TOASTER_ID}
        position="top-right"
        style={{ '--width': '400px', ...style } as CSSProperties}
        toastOptions={{
          ...toastOptions,
          classNames: mergeClassNames(notificationClassNames, toastOptions?.classNames)
        }}
      />

      {/* Messages are sized by content, so stacking them would look ragged. */}
      {/* message 宽度随内容变化，折叠会参差不齐，因此始终展开。 */}
      <ToasterLayer
        {...shared}
        expand
        id={MESSAGE_TOASTER_ID}
        position="top-center"
        style={style}
        toastOptions={{ ...toastOptions, classNames: mergeClassNames(messageClassNames, toastOptions?.classNames) }}
      />
    </>
  );
};

export default SonnerUI;
