import type { NotificationStore } from './notification-store';

/**
 * 通知的视觉分类。
 *
 * Visual category of a notification.
 */
export type NotificationType = 'error' | 'info' | 'message' | 'success' | 'warning';

/**
 * 通知在面板中展示的优先级。
 *
 * Display priority in the notification panel.
 */
export type NotificationPriority = 'high' | 'low' | 'normal' | 'urgent';

/**
 * 由通知 Provider 管理的通知项。
 *
 * Notification managed by the provider.
 */
export interface NotificationItem {
  /**
   * 在通知面板中展示的主要内容。
   *
   * Main content shown in the panel.
   */
  content: string;
  /**
   * 浏览器原生通知使用的图标地址。
   *
   * Icon URL for the native browser notification.
   */
  icon?: string;
  /**
   * 通知的稳定唯一标识。
   *
   * Stable, unique notification ID.
   */
  id: string;
  /**
   * 点击通知后跳转的目标地址，面板和浏览器通知都适用。
   *
   * Destination URL opened when the user clicks the notification in the panel or the browser.
   */
  link?: string;
  /**
   * 由调用方自定义的扩展元数据。
   *
   * Additional metadata supplied by the caller.
   */
  meta?: Record<string, unknown>;
  /**
   * 优先级，只影响面板里的排序。不传按 normal 算。
   *
   * Priority, used only to sort the panel. Defaults to normal.
   */
  priority?: NotificationPriority;
  /**
   * 当前通知是否已读。
   *
   * Whether the user has read this notification.
   */
  read: boolean;
  /**
   * 是否同时创建浏览器原生通知。
   *
   * Whether to also show a native browser notification.
   */
  showBrowserNotification?: boolean;
  /**
   * 是否静默：不响提示音，也不弹浏览器通知。
   *
   * Whether to skip both the sound and the browser notification.
   */
  silent?: boolean;
  /**
   * 通知创建时间，使用毫秒时间戳。
   *
   * Creation timestamp in milliseconds.
   */
  timestamp: number;
  /**
   * 通知标题。
   *
   * Notification title.
   */
  title: string;
  /**
   * 用于确定图标和颜色的视觉分类。
   *
   * Visual category that determines the icon and color.
   */
  type: NotificationType;
}

/**
 * 通知运行时配置。
 *
 * Runtime notification settings.
 */
export interface NotificationConfig {
  /**
   * 是否启用浏览器原生通知。
   *
   * Whether native browser notifications are enabled.
   */
  browserNotificationEnabled: boolean;
  /**
   * 是否启用免打扰模式。
   *
   * Whether Do Not Disturb is enabled.
   */
  doNotDisturb: boolean;
  /**
   * 免打扰模式使用的本地时间范围，不传则全天免打扰。
   *
   * Local time range for Do Not Disturb. Applies all day when omitted.
   */
  doNotDisturbTime?: {
    /**
     * 结束时间，格式为 HH:mm。
     *
     * End time in HH:mm format.
     */
    end: string;
    /**
     * 开始时间，格式为 HH:mm。
     *
     * Start time in HH:mm format.
     */
    start: string;
  };
  /**
   * 最多保留的通知数量。
   *
   * Maximum number of notifications to retain.
   */
  maxNotifications: number;
  /**
   * 是否启用通知音效。
   *
   * Whether notification sounds are enabled.
   */
  soundEnabled: boolean;
}

/**
 * 创建新通知时使用的输入类型。
 *
 * Input for creating a notification.
 */
export type AddNotificationInput = Omit<NotificationItem, 'id' | 'read' | 'timestamp'> &
  Partial<Pick<NotificationItem, 'id' | 'read' | 'timestamp'>>;

/**
 * 各类快捷通知创建函数共用的可选参数。
 *
 * Optional parameters shared by the notification shortcuts.
 */
export type NotificationShortcutOptions = Partial<
  Omit<NotificationItem, 'content' | 'id' | 'read' | 'timestamp' | 'title' | 'type'>
> &
  Partial<Pick<NotificationItem, 'id' | 'read' | 'timestamp'>>;

/**
 * 通知仓库的构造选项，全是宿主应用要注入的东西：音效地址和各种失败回调。
 *
 * Store constructor options supplied by the host, including the sound URL and error callbacks.
 */
export interface NotificationStoreOptions {
  /**
   * 初始配置，会与包内默认配置合并。仅构造时生效，之后改配置走 updateConfig。
   *
   * Initial settings merged with the defaults at construction. Use updateConfig for later changes.
   */
  defaultConfig?: Partial<NotificationConfig>;
  /**
   * 浏览器通知无法显示时触发的回调。
   *
   * Called when the browser cannot display a notification.
   */
  onBrowserNotificationError?: (error: unknown) => void;
  /**
   * 当前浏览器不支持 Notification API 时触发的回调。
   *
   * Called when the browser lacks support for the Notification API.
   */
  onBrowserNotificationUnsupported?: () => void;
  /**
   * 点击带链接的通知时触发的回调，面板和浏览器通知都适用。不传则整页跳转。
   *
   * Called when the user clicks a notification with a link in the panel or the browser. Falls back to a full page load.
   */
  onNavigate?: (link: string, notification: NotificationItem) => void;
  /**
   * 通知音效无法播放时触发的回调。
   *
   * Called when the notification sound fails to play.
   */
  onPlaySoundError?: (error: unknown) => void;
  /**
   * 请求浏览器通知权限失败时触发的回调。
   *
   * Called when the browser notification permission request fails.
   */
  onRequestPermissionError?: (error: unknown) => void;
  /**
   * 宿主应用提供的可选通知音效地址。
   *
   * Optional notification sound URL supplied by the host.
   */
  soundUrl?: string;
}

/**
 * 通知状态 Hook 使用的配置项。
 *
 * Options for the notification hook.
 */
export interface UseNotificationOptions extends NotificationStoreOptions {
  /**
   * 复用外部已有的通知仓库，不传则 Hook 自己建一个。
   *
   * 需要在 React 树之外投递通知（WebSocket、SSE 这类连接回调）时传：宿主自己持有单例，推送 那一侧直接调 store.add，不用再绕 Context 拿 addNotification。
   *
   * Reuse an existing store or let the hook create one. For WebSocket or SSE handlers outside React, share a
   * single store and call store.add directly without accessing addNotification through context.
   */
  store?: NotificationStore;
}

/**
 * UseSyncExternalStore 读到的快照，写操作时整体重建一次，读的时候直接返回缓存。
 *
 * Snapshot read by useSyncExternalStore. Writes rebuild it and reads return the cached object.
 */
export interface NotificationSnapshot {
  /**
   * 当前生效的运行时配置。
   *
   * Current runtime settings.
   */
  config: NotificationConfig;
  /**
   * 按优先级排好序的通知列表。
   *
   * Notifications sorted by priority.
   */
  notifications: NotificationItem[];
  /**
   * 浏览器原生通知的授权状态。
   *
   * Browser notification permission status.
   */
  permission: NotificationPermission;
  /**
   * 未读通知数量。
   *
   * Number of unread notifications.
   */
  unreadCount: number;
}
