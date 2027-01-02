import { useSettingsTheme } from '@shell/theme';
import { transformColorWithOpacity } from '@skyroc/color';
import { ScrollArea } from '@skyroc/web-ui';
import { clsx } from 'clsx';
import { cloneElement, memo } from 'react';

import { LAYOUT_MODE_TOP_HYBRID_SIDEBAR_FIRST } from '../../../constant';
import MenuToggler from '../../../state/menus/MenuToggler';
import { useAdminMenus } from '../../../state/menus/use-admin-menus';
import { useAdminState } from '../../../state/use-admin-state';

import { FirstLevelMenuMode } from '../enum';

interface FirstLevelMenuProps {
  /** Slot above the top-level menu. 首级菜单顶部插槽。 */
  children?: React.ReactNode;
  /** Whether to use inverted menu colors. 是否使用反色菜单样式。 */
  inverted?: boolean;
  /** Display mode for the top-level menu. 首级菜单展示模式。 */
  mode?: FirstLevelMenuMode;
  /** Called when the selected menu has children. 选择带子级菜单时的回调。 */
  onSelect?: () => void;
}

interface MixMenuItemProps {
  /** Active menu item */
  active: boolean;
  inverted?: boolean;
  /** Menu item label */
  menu: Menu.CommonMenu;
  /** Menu mode. 菜单模式 */
  mode: FirstLevelMenuMode;
  onClick?: () => void;
  /** Menu selection handler. 选择菜单回调 */
  onSelectMenu: (key: string) => void;
}

const MixMenuItem = (props: MixMenuItemProps) => {
  const {
    active,
    inverted,
    menu: { children, extra, icon, key, label },
    onClick,
    onSelectMenu
  } = props;

  const { darkMode, themeColor } = useSettingsTheme();

  const { siderCollapse } = useAdminState();

  const { routerPushByKey } = useAdminMenus();

  const selectedBgColor = getSelectedBgColor();

  function getSelectedBgColor() {
    const light = transformColorWithOpacity(themeColor, 0.1, '#ffffff');
    const dark = transformColorWithOpacity(themeColor, 0.3, '#000000');

    return darkMode ? dark : light;
  }

  function handleSelectMixMenu() {
    onSelectMenu(key);

    if (children?.length) {
      if (onClick) onClick();
    } else {
      routerPushByKey(key);
    }
  }

  return (
    <div
      style={{ backgroundColor: active ? selectedBgColor : '' }}
      className={clsx(
        'mx-4px mb-6px flex-col-center cursor-pointer rounded-8px bg-transparent px-4px py-8px transition-300 hover:bg-[rgb(0,0,0,0.08)]',
        { 'selected-mix-menu text-primary': active },
        { 'text-white:65 hover:text-white': inverted },
        { 'bg-primary! text-white!': active && inverted }
      )}
      onClick={handleSelectMixMenu}
    >
      <div className={clsx('flex-center gap-4px')}>
        {icon && cloneElement(icon, { className: siderCollapse ? 'text-icon-small' : 'text-icon-large' } as any)}

        {!siderCollapse ? Boolean(extra) && extra : null}
      </div>

      <p
        className={clsx(
          'w-full ellipsis-text text-center text-12px transition-height-300',
          siderCollapse ? 'h-0 pt-0' : 'h-24px pt-4px'
        )}
      >
        {label}
      </p>
    </div>
  );
};

const FirstLevelMenu = memo((props: FirstLevelMenuProps) => {
  const { children, inverted, mode = FirstLevelMenuMode.All, onSelect } = props;

  const {
    layout,
    sider: { autoSelectFirstMenu, mixCollapsedWidth, mixWidth }
  } = useSettingsTheme();

  const { siderCollapse } = useAdminState();

  const {
    activeFirstLevelMenuKey,
    activeSecondLevelMenuKey,
    changeActiveFirstLevelMenuKey,
    changeActiveSecondLevelMenuKey,
    getFirstPageKey,
    menus: allMenus,
    routerPushByKey,
    secondLevelMenus
  } = useAdminMenus();

  const isFirst = mode === FirstLevelMenuMode.All;

  const menus = isFirst ? allMenus : secondLevelMenus;

  const activeKey = isFirst ? activeFirstLevelMenuKey : activeSecondLevelMenuKey;

  // Choose the active menu resolver for this mode. 根据模式选择对应的激活菜单函数
  const handleSelectMenu = isFirst ? changeActiveFirstLevelMenuKey : changeActiveSecondLevelMenuKey;

  // The theme drawer offers this setting only in hybrid modes, so vertical-mix ignores it.
  // 主题抽屉只在混合布局中提供该设置，因此 vertical-mix 不受影响。
  const autoSelect = autoSelectFirstMenu && layout.mode === LAYOUT_MODE_TOP_HYBRID_SIDEBAR_FIRST;

  function handleOpenSubmenu(key: string) {
    const firstPageKey = autoSelect ? getFirstPageKey(key) : undefined;

    if (firstPageKey) {
      routerPushByKey(firstPageKey);
    } else {
      onSelect?.();
    }
  }

  const firstLevelMenuStyle = {
    width: `${siderCollapse ? mixCollapsedWidth : mixWidth}px`
  };

  return (
    <div className="h-full flex-col-stretch flex-1-hidden">
      {children}
      <ScrollArea className="flex-1">
        <div
          className="h-full"
          style={firstLevelMenuStyle}
        >
          {menus
            .filter(item => item.type !== 'divider')
            .map(item => (
              <MixMenuItem
                active={item.key === activeKey}
                inverted={inverted}
                key={item.key}
                menu={item}
                mode={mode}
                onClick={() => handleOpenSubmenu(item.key)}
                onSelectMenu={handleSelectMenu}
              />
            ))}
        </div>
      </ScrollArea>
      <MenuToggler
        arrowIcon
        className={clsx({ 'text-white:88 !hover:text-white': inverted })}
      />
    </div>
  );
});

export default FirstLevelMenu;
