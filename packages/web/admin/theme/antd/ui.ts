import type { ArgsProps as MessageArgsProps, MessageInstance, TypeOpen } from 'antd/es/message/interface';
import type { ModalFunc } from 'antd/es/modal/confirm';
import type { HookAPI as ModalHookAPI } from 'antd/es/modal/useModal';
import type { ArgsProps, NotificationInstance } from 'antd/es/notification/interface';

/**
 * Private UI instances initialized automatically by ContextHolder inside AntdProvider.
 *
 * 私有 UI 实例状态 —— 由 AntdProvider 内部的 ContextHolder 自动初始化
 */
const _ui = {
  message: null as MessageInstance | null,
  modal: null as ModalHookAPI | null,
  notification: null as NotificationInstance | null
};

/**
 * Initialize the Ant Design UI instances for internal use by AntdProvider.
 *
 * 初始化 Antd UI 组件实例（仅供 AntdProvider 内部使用）
 *
 * @internal
 */
export function initAntdUI(message: MessageInstance, modal: ModalHookAPI, notification: NotificationInstance) {
  _ui.message = message;
  _ui.modal = modal;
  _ui.notification = notification;
}

// ============================================================================
// Internal getters
// ============================================================================

function getMessage(): MessageInstance {
  if (!_ui.message) {
    console.error('message is not initialized, please wrap your app with AntdProvider first');
    throw new Error('message is not initialized');
  }
  return _ui.message;
}

function getModal(): ModalHookAPI {
  if (!_ui.modal) {
    console.error('modal is not initialized, please wrap your app with AntdProvider first');
    throw new Error('modal is not initialized');
  }
  return _ui.modal;
}

function getNotification(): NotificationInstance {
  if (!_ui.notification) {
    console.error('notification is not initialized, please wrap your app with AntdProvider first');
    throw new Error('notification is not initialized');
  }
  return _ui.notification;
}

// ============================================================================
// Notification
// ============================================================================

/**
 * Show a notification.
 *
 * 显示通知
 *
 * @param config - Notification options / 通知配置
 */
export function showNotification(config: ArgsProps) {
  return getNotification().open(config);
}

/**
 * Close one or all notifications.
 *
 * 销毁通知
 *
 * @param key - Key of the notification to close. Omit to close all notifications. / 通知的唯一标识，不传则销毁所有通知
 */
export function destroyNotification(key?: React.Key) {
  return getNotification().destroy(key);
}

/**
 * Show a success notification.
 *
 * 显示成功通知
 *
 * @param config - Notification options / 通知配置
 */
export function showSuccessNotification(config: ArgsProps) {
  return getNotification().success(config);
}

/**
 * Show an error notification.
 *
 * 显示错误通知
 *
 * @param config - Notification options / 通知配置
 */
export function showErrorNotification(config: ArgsProps) {
  return getNotification().error(config);
}

/**
 * Show an informational notification.
 *
 * 显示信息通知
 *
 * @param config - Notification options / 通知配置
 */
export function showInfoNotification(config: ArgsProps) {
  return getNotification().info(config);
}

/**
 * Show a warning notification.
 *
 * 显示警告通知
 *
 * @param config - Notification options / 通知配置
 */
export function showWarningNotification(config: ArgsProps) {
  return getNotification().warning(config);
}

// ============================================================================
// Message
// ============================================================================

/**
 * Show a message.
 *
 * 显示消息
 *
 * @param config - Message options / 消息配置
 * @returns A handle for closing the message / 用于关闭消息的句柄
 */
export function showMessage(config: MessageArgsProps) {
  return getMessage().open(config);
}

/**
 * Close one or all messages.
 *
 * 销毁消息
 *
 * @param key - Key of the message to close. Omit to close all messages. / 消息的唯一标识，不传则销毁所有消息
 */
export function destroyMessage(key?: React.Key) {
  return getMessage().destroy(key);
}

/**
 * Show a success message.
 *
 * 显示成功消息
 *
 * @param args - Message options / 消息配置参数
 * @returns A handle for closing the message / 用于关闭消息的句柄
 */
export const showSuccessMessage: TypeOpen = (...args) => {
  return getMessage().success(...args);
};

/**
 * Show an error message.
 *
 * 显示错误消息
 *
 * @param args - Message options / 消息配置参数
 * @returns A handle for closing the message / 用于关闭消息的句柄
 */
export const showErrorMessage: TypeOpen = (...args) => {
  return getMessage().error(...args);
};

/**
 * Show an informational message.
 *
 * 显示信息消息
 *
 * @param args - Message options / 消息配置参数
 * @returns A handle for closing the message / 用于关闭消息的句柄
 */
export const showInfoMessage: TypeOpen = (...args) => {
  return getMessage().info(...args);
};

/**
 * Show a warning message.
 *
 * 显示警告消息
 *
 * @param args - Message options / 消息配置参数
 * @returns A handle for closing the message / 用于关闭消息的句柄
 */
export const showWarningMessage: TypeOpen = (...args) => {
  return getMessage().warning(...args);
};

/**
 * Show a loading message.
 *
 * 显示加载消息
 *
 * @param args - Message options / 消息配置参数
 * @returns A handle for closing the message / 用于关闭消息的句柄
 */
export const showLoadingMessage: TypeOpen = (...args) => {
  return getMessage().loading(...args);
};

// ============================================================================
// Modal
// ============================================================================

/**
 * Show a modal.
 *
 * 显示模态框
 *
 * @param args - Modal options / 模态框配置参数
 * @returns A handle for updating or closing the modal / 用于更新或关闭模态框的句柄
 */
export const showModal: ModalFunc = (...args) => {
  return getModal().confirm(...args);
};

/**
 * Show a confirmation modal.
 *
 * 显示确认模态框
 *
 * @param args - Modal options / 模态框配置参数
 * @returns A handle for updating or closing the modal / 用于更新或关闭模态框的句柄
 */
export const showConfirmModal: ModalFunc = (...args) => {
  return getModal().confirm(...args);
};

/**
 * Show an informational modal.
 *
 * 显示信息模态框
 *
 * @param args - Modal options / 模态框配置参数
 * @returns A handle for updating or closing the modal / 用于更新或关闭模态框的句柄
 */
export const showInfoModal: ModalFunc = (...args) => {
  return getModal().info(...args);
};

/**
 * Show a success modal.
 *
 * 显示成功模态框
 *
 * @param args - Modal options / 模态框配置参数
 * @returns A handle for updating or closing the modal / 用于更新或关闭模态框的句柄
 */
export const showSuccessModal: ModalFunc = (...args) => {
  return getModal().success(...args);
};

/**
 * Show an error modal.
 *
 * 显示错误模态框
 *
 * @param args - Modal options / 模态框配置参数
 * @returns A handle for updating or closing the modal / 用于更新或关闭模态框的句柄
 */
export const showErrorModal: ModalFunc = (...args) => {
  return getModal().error(...args);
};

/**
 * Show a warning modal.
 *
 * 显示警告模态框
 *
 * @param args - Modal options / 模态框配置参数
 * @returns A handle for updating or closing the modal / 用于更新或关闭模态框的句柄
 */
export const showWarningModal: ModalFunc = (...args) => {
  return getModal().warning(...args);
};
