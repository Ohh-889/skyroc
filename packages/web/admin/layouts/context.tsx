import { createContext, useContext } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import { getDefaultMenuCategoryKey } from './setup';

export type AdminLayoutLogoComponent = ((style: CSSProperties) => ReactNode) | ReactNode;

export interface AdminLayoutLogoProps {
  /** Logo wrapper class supplied by each layout position. */
  className?: string;
  /** Brand mark rendered before the title. */
  logo?: ReactNode;
  /** Whether the title should be visible in the current layout position. */
  showTitle?: boolean;
  /** Logo wrapper style supplied by each layout position. */
  style?: CSSProperties;
  /** Brand title rendered by the default logo component. */
  title?: ReactNode;
  /** Route path used when clicking the logo. */
  to?: Router.RoutePath;
}

export interface AdminLayoutSlots {
  /** Main content area. Defaults to the TanStack Router Outlet. 主内容区域，默认使用 TanStack Router 的 Outlet。 */
  content?: ReactNode;
  /** Footer content. 页脚区域。 */
  footer?: ReactNode;
  /** Left header slot between search and fullscreen controls. 头部操作区左侧插槽，位于搜索和全屏按钮之间。 */
  headerLeftActions?: ReactNode;
  /** Middle header slot between the language and theme controls. 头部操作区中间插槽，位于语言切换和主题按钮之间。 */
  headerMiddleActions?: ReactNode;
  /** Right header slot after all built-in actions. 头部操作区右侧插槽，位于所有内置操作之后。 */
  headerRightActions?: ReactNode;
  /** Brand icon rendered by the default logo. 品牌图标，由默认 Logo 组件渲染。 */
  logo?: ReactNode;
  /** Custom logo node or render function that receives layout styles. 自定义完整 Logo 插槽，可直接传节点或通过布局样式渲染。 */
  logoComponent?: AdminLayoutLogoComponent;
  /** Brand title rendered by the default logo. 品牌标题，由默认 Logo 组件渲染。 */
  logoTitle?: ReactNode;
  /** Logo link destination. Defaults to the layout's defaultHome. 点击 Logo 时跳转的路径，默认使用布局配置的 defaultHome。 */
  logoTo?: Router.RoutePath;
}

export interface AdminLayoutContextValue extends AdminLayoutSlots {
  /** Menu category for this layout. 当前布局使用的菜单分类。 */
  categoryKey: string;
}

export interface AdminLayoutProviderProps extends AdminLayoutContextValue {
  /** Child elements of the layout. 布局子节点。 */
  children: ReactNode;
}

const AdminLayoutContext = createContext<AdminLayoutContextValue | null>(null);

export const AdminLayoutProvider = (props: AdminLayoutProviderProps) => {
  const {
    categoryKey,
    children,
    content,
    footer,
    headerLeftActions,
    headerMiddleActions,
    headerRightActions,
    logo,
    logoComponent,
    logoTitle,
    logoTo
  } = props;

  return (
    <AdminLayoutContext
      value={{
        categoryKey,
        content,
        footer,
        headerLeftActions,
        headerMiddleActions,
        headerRightActions,
        logo,
        logoComponent,
        logoTitle,
        logoTo
      }}
    >
      {children}
    </AdminLayoutContext>
  );
};

export function useAdminLayoutContext() {
  const context = useContext(AdminLayoutContext);

  if (context) {
    return context;
  }

  return {
    categoryKey: getDefaultMenuCategoryKey()
  };
}
