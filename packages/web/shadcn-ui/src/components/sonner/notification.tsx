import type { ReactNode } from 'react';
import type { Action, ExternalToast, ToastT } from 'sonner';
import { toast } from 'sonner';

export type NotificationType = 'error' | 'info' | 'loading' | 'success' | 'warning';

/** Notification configuration options Toast notification with title, description, icon, and optional buttons */
export interface NotificationConfig {
  /** Primary action button config */
  action?: ActionConfig | ReactNode;
  /** Cancel button config */
  cancel?: ActionConfig | ReactNode;
  /** Custom class name */
  className?: string;
  /** Whether to show close button */
  closeButton?: boolean;
  /** Notification description/content */
  description?: ReactNode;
  /** Auto close delay in milliseconds. Set to 0 to disable auto close. Default: 4500ms */
  duration?: number;
  /** Custom icon */
  icon?: ReactNode;
  /** Unique key for the notification */
  key?: string | number;
  /** Callback when notification closes */
  onClose?: () => void;
  /** Display position. Default: top-right */
  position?: ToastT['position'];
  /** Custom inline style */
  style?: React.CSSProperties;
  /** Notification title */
  title?: ReactNode;
  /** Notification type */
  type?: NotificationType;
}

/** Content of one promise state */
/** Promise 某一状态下的内容 */
export type NotificationPromiseContent = Pick<NotificationConfig, 'description' | 'title'>;

/** Promise data configuration for notification.promise() */
/** Notification.promise() 的状态内容配置 */
export interface NotificationPromiseData<T = unknown> {
  /** Error state content or function that receives the error */
  /** 失败状态的内容，或接收错误的函数 */
  error?: NotificationPromiseContent | ((error: unknown) => NotificationPromiseContent);
  /** Callback when promise settles (success or error) */
  /** Promise 结束（成功或失败）后的回调 */
  finally?: () => void | Promise<void>;
  /** Loading state content */
  /** 加载状态的内容 */
  loading: NotificationPromiseContent;
  /** Success state content or function that receives the resolved data */
  /** 成功状态的内容，或接收结果数据的函数 */
  success?: NotificationPromiseContent | ((data: T) => NotificationPromiseContent);
}

/** Action button configuration */
export interface ActionConfig {
  /** Button label */
  label: ReactNode;
  /** Click callback */
  onClick: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  /** Button style */
  style?: React.CSSProperties;
}

/** Global configuration options */
export interface NotificationGlobalConfig {
  /** Whether to show close button by default. Default: false */
  closeButton?: boolean;
  /** Default auto close delay in milliseconds. Default: 4500ms */
  duration?: number;
  /** Max notification count. Oldest notification will be closed when exceeded */
  maxCount?: number;
  /** Default position */
  position?: ToastT['position'];
}

// Notification style class - wider and more prominent
// Use flex-wrap to let buttons flow to new line, content takes full width
// First button (cancel or action) gets ms-auto to push it to the end, action gets ms-2 when after cancel
const notificationClassName = `
  !px-6 !py-5 !items-start
  !flex-wrap
  [&>[data-content]]:!w-[calc(100%-32px)]
  has-[[data-close-button]]:[&>[data-content]]:!w-[calc(100%-48px)]
  [&>[data-button]]:!mt-1
  [&>[data-cancel]]:!ms-auto
  [&>[data-cancel]+[data-action]]:!ms-2
  [&:not(:has([data-cancel]))>[data-action]]:!ms-auto
`
  .replace(/\s+/g, ' ')
  .trim();

/** Toaster that renders this form, see SonnerUI. */
/** 渲染该形态的 toaster，见 SonnerUI。 */
export const NOTIFICATION_TOASTER_ID = 'skyroc-notification';

// Global config
let globalConfig: NotificationGlobalConfig = {
  duration: 4500,
  maxCount: undefined,
  closeButton: true,
  position: 'top-right'
};

let idSeed = 0;

/** Sonner treats 0 as "not set", so map it to Infinity to keep the toast open. */
/** Sonner 会把 0 当作未设置，转换为 Infinity 才能常驻。 */
function resolveDuration(duration?: number) {
  return duration === 0 ? Infinity : duration;
}

// Active notifications tracking
const activeNotifications = new Set<string | number>();

/** Convert ActionConfig to sonner Action */
function convertAction(action: ActionConfig | ReactNode | undefined): Action | ReactNode | undefined {
  if (!action) return undefined;

  if (typeof action === 'object' && 'label' in action && 'onClick' in action) {
    const actionConfig = action as ActionConfig;
    return {
      label: actionConfig.label,
      onClick: actionConfig.onClick,
      actionButtonStyle: actionConfig.style
    };
  }

  return action as ReactNode;
}

/** Build the sonner options shared by regular and promise notifications. */
/** 构建普通通知与 promise 通知共用的 sonner 配置。 */
function createToastOptions(config: NotificationConfig) {
  const {
    action,
    cancel,
    className = '',
    closeButton = globalConfig.closeButton,
    duration = globalConfig.duration,
    key,
    onClose,
    position = globalConfig.position,
    title: _title,
    type: _type,
    ...rest
  } = config;

  const id = key ?? `notification-${(idSeed += 1)}`;

  const handleClose = () => {
    activeNotifications.delete(id);
    onClose?.();
  };

  return {
    id,
    toasterId: NOTIFICATION_TOASTER_ID,
    duration: resolveDuration(duration),
    className: `${notificationClassName} ${className}`.trim(),
    action: convertAction(action),
    cancel: convertAction(cancel),
    closeButton,
    position,
    classNames: {
      title: '!text-base',
      description: '!mt-1.5',
      icon: '!mt-1'
    },
    onAutoClose: handleClose,
    onDismiss: handleClose,
    ...rest
  } satisfies ExternalToast;
}

/** Convert one promise state to the extended result sonner expects. */
/** 将 promise 某一状态的内容转换为 sonner 的扩展结果。 */
function convertPromiseContent<T>(content?: NotificationPromiseContent | ((value: T) => NotificationPromiseContent)) {
  if (!content) return undefined;

  return (value: T) => {
    const { description, title } = typeof content === 'function' ? content(value) : content;

    return { description, message: title };
  };
}

/** Dismiss specific notification or all notifications */
/** 关闭指定的 notification，不传 id 时关闭全部 notification */
function dismissNotification(id?: string | number) {
  // Without an id only this form is cleared; toast.dismiss() would also close the other forms.
  // 不传 id 时只清理当前形态；直接调用 toast.dismiss() 会把其他形态一起关掉。
  const ids = id ? [id] : [...activeNotifications];

  ids.forEach(item => {
    // Promise toasts return a boxed id, which sonner cannot match when dismissing.
    // promise 返回的是包装对象形式的 id，sonner 关闭时匹配不到，需要还原为原始值。
    const rawId = item.valueOf() as string | number;

    activeNotifications.delete(rawId);
    toast.dismiss(rawId);
  });

  return id;
}

/** Close the oldest notification when a new one would exceed maxCount. */
/** 新增 notification 会超出 maxCount 时，关闭最早的一条。 */
function closeOverflow(id: string | number) {
  const { maxCount } = globalConfig;

  // Reusing a key updates the toast in place, so it does not take another slot.
  // 复用 key 是原地更新，不占用新的名额。
  if (!maxCount || activeNotifications.has(id) || activeNotifications.size < maxCount) return;

  const [oldest] = activeNotifications;

  if (oldest) dismissNotification(oldest);
}

/** Show notification toast */
function showNotification(type: NotificationType | 'default', config: NotificationConfig): string | number {
  const options = createToastOptions(config);

  closeOverflow(options.id);
  activeNotifications.add(options.id);

  const show = type === 'default' ? toast : toast[type];

  return show(config.title, options);
}

/**
 * Notification API
 *
 * Display rich notification toasts with title, description, and optional actions.
 *
 * @example
 *   ```tsx
 *   // Basic usage
 *   notification.success({
 *     title: 'Operation successful',
 *     description: 'Your changes have been saved'
 *   });
 *
 *   // With action buttons
 *   notification.info({
 *     title: 'New message',
 *     description: 'You have a new message',
 *     action: {
 *       label: 'View',
 *       onClick: () => console.log('View')
 *     },
 *     cancel: {
 *       label: 'Ignore',
 *       onClick: () => console.log('Ignore')
 *     }
 *   });
 *
 *   // Custom duration (ms)
 *   notification.warning({
 *     title: 'Warning',
 *     description: 'This notification shows for 10s',
 *     duration: 10000
 *   });
 *
 *   // Promise usage
 *   notification.promise(exportFile(), {
 *     loading: { title: 'Exporting', description: 'This may take a while' },
 *     success: { title: 'Export finished' },
 *     error: { title: 'Export failed' }
 *   });
 *
 *   // Manual dismiss
 *   const id = notification.info({ title: 'Notification' });
 *   notification.dismiss(id);
 *
 *   // With close button
 *   notification.info({
 *     title: 'Notification',
 *     description: 'Click the close button to dismiss',
 *     closeButton: true
 *   });
 *
 *   // Global config
 *   notification.config({ duration: 5000, maxCount: 3 });
 *   ```;
 */
export const notification = {
  /** Show success notification */
  success(config: NotificationConfig) {
    return showNotification('success', config);
  },

  /** Show error notification */
  error(config: NotificationConfig) {
    return showNotification('error', config);
  },

  /** Show warning notification */
  warning(config: NotificationConfig) {
    return showNotification('warning', config);
  },

  /** Show info notification */
  info(config: NotificationConfig) {
    return showNotification('info', config);
  },

  /** Show loading notification. It stays open until dismissed or updated through the same key */
  /** 展示加载通知。会一直保留，直到手动关闭或通过相同 key 更新 */
  loading(config: NotificationConfig) {
    return showNotification('loading', config);
  },

  /** Show promise-based notification with loading/success/error states */
  /** 展示跟随 promise 状态变化的通知 */
  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    data: NotificationPromiseData<T>,
    options: Omit<NotificationConfig, 'description' | 'title' | 'type'> = {}
  ) {
    const toastOptions = createToastOptions(options);

    activeNotifications.add(toastOptions.id);

    return toast.promise(promise, {
      ...toastOptions,
      description: data.loading.description,
      error: convertPromiseContent(data.error),
      finally: data.finally,
      loading: data.loading.title,
      success: convertPromiseContent(data.success)
    });
  },

  /** Open notification with config */
  open(config: NotificationConfig & { type?: NotificationType }) {
    const { type = 'info', ...rest } = config;
    return showNotification(type, rest);
  },

  /** Dismiss specific notification or all notifications */
  dismiss: dismissNotification,

  /** Alias for dismiss */
  destroy: dismissNotification,

  /** Set global configuration */
  config(options: NotificationGlobalConfig) {
    globalConfig = { ...globalConfig, ...options };
  }
};

export default notification;
