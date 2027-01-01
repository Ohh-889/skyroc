// oxlint-disable import/no-unassigned-import
import { ButtonIcon } from '@shell/ui/antd';
import { Badge, Dropdown } from 'antd';
import { clsx } from 'clsx';
import { memo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import NotificationPanel from './NotificationPanel';
import './notification.css';
import { useNotificationContext } from './useNotificationContext';

export interface NotificationButtonProps {
  /** Extra class name applied to the icon button. */
  className?: string;
  /** Jump handler of the notification center entry. The panel footer is hidden when the host does not pass it. */
  onViewAll?: () => void;
  /** Inline style forwarded to the icon button. */
  style?: CSSProperties;
}

const NotificationButtonBase = (props: NotificationButtonProps) => {
  const { className, onViewAll, style } = props;

  const { t } = useTranslation();
  const { markAllAsRead, notifications, openNotification, unreadCount } = useNotificationContext();
  const [open, setOpen] = useState(false);

  const hasUnread = unreadCount > 0;
  const displayCount = unreadCount > 99 ? '99+' : unreadCount;
  const hoverAnimation = hasUnread ? 'swing' : 'scale';

  function handleOpenChange(visible: boolean) {
    setOpen(visible);
  }

  function handleNotificationClick(id: string) {
    const hasLink = notifications.some(item => item.id === id && item.link);

    // 要跳走了就收起面板，没有 link 的留着，方便接着看下一条
    // Close the panel before navigating. Keep it open for items without a link so the user can continue reading.
    if (hasLink) setOpen(false);

    openNotification(id);
  }

  function handleMarkAllRead() {
    markAllAsRead();
  }

  function handleViewAll() {
    setOpen(false);
    onViewAll?.();
  }

  return (
    <Dropdown
      open={open}
      placement="bottomRight"
      popupRender={() => (
        <NotificationPanel
          notifications={notifications}
          unreadCount={unreadCount}
          onItemClick={handleNotificationClick}
          onMarkAllRead={handleMarkAllRead}
          onViewAll={onViewAll && handleViewAll}
        />
      )}
      trigger={['click']}
      onOpenChange={handleOpenChange}
    >
      <Badge
        count={displayCount}
        offset={[-4, 4]}
        overflowCount={99}
        size="small"
        styles={{
          indicator: {
            boxShadow: hasUnread ? '0 0 0 1px var(--ant-color-bg-container)' : undefined
          }
        }}
      >
        <ButtonIcon
          className={clsx(hasUnread ? 'admin-notification-button-unread' : '', className)}
          hoverAnimation={hoverAnimation}
          icon="carbon:notification"
          style={style}
          tooltipContent={t('notification.title')}
        />
      </Badge>
    </Dropdown>
  );
};

const NotificationButton = memo(NotificationButtonBase);

export default NotificationButton;
