import type { ExternalToast, ToastT } from 'sonner';
import { toast } from 'sonner';

/** Promise data configuration for message.promise() */
export interface MessagePromiseData<T = unknown> {
  /** Error state message or function that receives error */
  error?: React.ReactNode | ((error: unknown) => React.ReactNode);
  /** Callback when promise settles (success or error) */
  finally?: () => void | Promise<void>;
  /** Loading state message */
  loading?: React.ReactNode;
  /** Success state message or function that receives resolved data */
  success?: React.ReactNode | ((data: T) => React.ReactNode);
}

/** Message configuration options Lightweight global toast with icon and text only */
export interface MessageConfig {
  /** Custom class name */
  className?: string;
  /** Message content */
  content?: React.ReactNode;
  /** Auto close delay in milliseconds. Set to 0 to disable auto close. Default: 3000ms */
  duration?: number;
  /** Custom icon */
  icon?: React.ReactNode;
  /** Unique key for the message */
  key?: string | number;
  /** Callback when message closes */
  onClose?: () => void;
  /** Display position. Default: top-center */
  position?: ToastT['position'];
  /** Custom inline style */
  style?: React.CSSProperties;
}

export type MessageType = 'error' | 'info' | 'loading' | 'success' | 'warning';

/** Global configuration options */
export interface MessageGlobalConfig {
  /** Default auto close delay in milliseconds. Default: 3000ms */
  duration?: number;
  /** Max message count. Oldest message will be closed when exceeded */
  maxCount?: number;
  /** Default position */
  position?: ToastT['position'];
}

// Message style class - compact and sized by content within the viewport.
const messageClassName = '!py-2 !px-3 !min-h-0 !w-max !max-w-[min(28rem,calc(100vw-2rem))]';

// Keep content-sized messages aligned within Sonner's fixed-position container.
// 宽度随内容变化的 message 需要在 sonner 的固定定位容器内自行对齐。
const alignClassNames: Record<string, string> = {
  center: '!left-1/2 !right-auto [translate:-50%_0] max-[600px]:!left-[calc(50%_-_var(--mobile-offset-left))]',
  left: '!left-0 !right-auto',
  right: '!left-auto !right-0 max-[600px]:!right-[var(--mobile-offset-right)]'
};

/** Toaster that renders this form, see SonnerUI. */
/** 渲染该形态的 toaster，见 SonnerUI。 */
export const MESSAGE_TOASTER_ID = 'skyroc-message';

// Global config
let globalConfig: MessageGlobalConfig = {
  duration: 3000,
  position: 'top-center'
};

let idSeed = 0;

/** Sonner treats 0 as "not set", so map it to Infinity to keep the toast open. */
/** Sonner 会把 0 当作未设置，转换为 Infinity 才能常驻。 */
function resolveDuration(duration?: number) {
  return duration === 0 ? Infinity : duration;
}

// Active messages tracking
const activeMessages = new Set<string | number>();

/** Check if value is MessageConfig object */
function isMessageConfig(value: unknown): value is MessageConfig {
  return typeof value === 'object' && value !== null && 'content' in value;
}

/** Build the sonner options shared by regular and promise messages. */
/** 构建普通 message 与 promise message 共用的 sonner 配置。 */
function createToastOptions(config: Omit<MessageConfig, 'content'>) {
  const {
    className = '',
    duration = globalConfig.duration,
    icon,
    key,
    onClose,
    position = globalConfig.position,
    style
  } = config;

  const id = key ?? `message-${(idSeed += 1)}`;

  const [, align = 'center'] = position?.split('-') ?? [];

  const handleClose = () => {
    activeMessages.delete(id);
    onClose?.();
  };

  return {
    id,
    toasterId: MESSAGE_TOASTER_ID,
    closeButton: false,
    duration: resolveDuration(duration),
    icon,
    style,
    className: `${messageClassName} ${alignClassNames[align]} ${className}`.trim(),
    classNames: {
      title: '!font-normal'
    },
    position,
    onAutoClose: handleClose,
    onDismiss: handleClose
  } satisfies ExternalToast;
}

/** Dismiss specific message or all messages */
/** 关闭指定的 message，不传 id 时关闭全部 message */
function dismissMessage(id?: string | number) {
  // Without an id only this form is cleared; toast.dismiss() would also close the other forms.
  // 不传 id 时只清理当前形态；直接调用 toast.dismiss() 会把其他形态一起关掉。
  const ids = id ? [id] : [...activeMessages];

  ids.forEach(item => {
    // Promise toasts return a boxed id, which sonner cannot match when dismissing.
    // promise 返回的是包装对象形式的 id，sonner 关闭时匹配不到，需要还原为原始值。
    const rawId = item.valueOf() as string | number;

    activeMessages.delete(rawId);
    toast.dismiss(rawId);
  });

  return id;
}

/** Close the oldest message when a new one would exceed maxCount. */
/** 新增 message 会超出 maxCount 时，关闭最早的一条。 */
function closeOverflow(id: string | number) {
  const { maxCount } = globalConfig;

  // Reusing a key updates the toast in place, so it does not take another slot.
  // 复用 key 是原地更新，不占用新的名额。
  if (!maxCount || activeMessages.has(id) || activeMessages.size < maxCount) return;

  const [oldest] = activeMessages;

  if (oldest) dismissMessage(oldest);
}

/** Show message toast */
// eslint-disable-next-line max-params
function showMessage(
  type: MessageType | 'default',
  content: React.ReactNode | MessageConfig,
  duration?: number,
  onClose?: () => void
): string | number {
  // Support two calling methods:
  // 1. message.success('content', duration, onClose)
  // 2. message.success({ content: 'content', duration, onClose })
  const config: MessageConfig = isMessageConfig(content) ? content : { content, duration, onClose };

  const options = createToastOptions(config);

  closeOverflow(options.id);
  activeMessages.add(options.id);

  const show = type === 'default' ? toast : toast[type];

  return show(config.content, options);
}

/**
 * Message API
 *
 * Display lightweight global feedback messages without interrupting user operations.
 *
 * @example
 *   ```tsx
 *   // Basic usage
 *   message.success('Operation successful');
 *   message.error('Operation failed');
 *   message.warning('Warning message');
 *   message.info('Info message');
 *   message.loading('Loading...');
 *
 *   // Custom duration (ms)
 *   message.success('This message shows for 10s', 10000);
 *
 *   // Using config object
 *   message.success({
 *     content: 'Operation successful',
 *     duration: 5000,
 *     key: 'unique-key',
 *     onClose: () => console.log('closed')
 *   });
 *
 *   // Promise usage
 *   message.promise(fetchData(), {
 *     loading: 'Loading...',
 *     success: 'Data loaded',
 *     error: 'Failed to load'
 *   });
 *
 *   // Manual dismiss
 *   const id = message.loading('Loading...');
 *   // ... async operation
 *   message.dismiss(id);
 *
 *   // Global config
 *   message.config({ duration: 5000, maxCount: 3 });
 *   ```;
 */
export const message = {
  /** Show success message */
  success(content: React.ReactNode | MessageConfig, duration?: number, onClose?: () => void) {
    return showMessage('success', content, duration, onClose);
  },

  /** Show error message */
  error(content: React.ReactNode | MessageConfig, duration?: number, onClose?: () => void) {
    return showMessage('error', content, duration, onClose);
  },

  /** Show warning message */
  warning(content: React.ReactNode | MessageConfig, duration?: number, onClose?: () => void) {
    return showMessage('warning', content, duration, onClose);
  },

  /** Show info message */
  info(content: React.ReactNode | MessageConfig, duration?: number, onClose?: () => void) {
    return showMessage('info', content, duration, onClose);
  },

  /** Show loading message */
  loading(content: React.ReactNode | MessageConfig, duration?: number, onClose?: () => void) {
    return showMessage('loading', content, duration, onClose);
  },

  /** Show promise-based message with loading/success/error states */
  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    data: MessagePromiseData<T>,
    options: Omit<MessageConfig, 'content'> = {}
  ) {
    const toastOptions = createToastOptions(options);

    activeMessages.add(toastOptions.id);

    return toast.promise(promise, {
      loading: data.loading,
      success: data.success as string | React.ReactNode,
      error: data.error as string | React.ReactNode,
      finally: data.finally,
      ...toastOptions
    });
  },

  /** Open message with config */
  open(config: MessageConfig & { type?: MessageType }) {
    const { type = 'info', ...rest } = config;
    return showMessage(type, rest);
  },

  /** Dismiss specific message or all messages */
  dismiss: dismissMessage,

  /** Alias for dismiss */
  destroy: dismissMessage,

  /** Set global configuration */
  config(options: MessageGlobalConfig) {
    globalConfig = { ...globalConfig, ...options };
  }
};

export default message;
