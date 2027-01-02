import { createElement } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import type { AdminLayoutLogoComponent } from '../../context';
import AdminLogo from '../AdminLogo';

interface LayoutLogoProps {
  /** Brand icon rendered by the default logo. 品牌图标，由默认 Logo 组件渲染。 */
  logo?: ReactNode;
  /** Custom slot for the entire logo. 自定义完整 Logo 插槽。 */
  logoComponent?: AdminLayoutLogoComponent;
  /** Whether to show the default logo title. 是否展示默认 Logo 标题。 */
  showTitle?: boolean;
  /** Logo styles supplied by the current layout slot. 当前布局位置传入的 Logo 样式。 */
  style?: CSSProperties;
  /** Default logo title. 默认 Logo 标题内容。 */
  title?: ReactNode;
  /** Default destination when the logo is clicked. 默认 Logo 点击跳转路径。 */
  to?: Router.RoutePath;
}

export function renderLogoComponent(logoComponent: AdminLayoutLogoComponent, style: CSSProperties): ReactNode {
  if (typeof logoComponent === 'function') {
    return logoComponent(style);
  }

  return logoComponent;
}

const LayoutLogo = (props: LayoutLogoProps) => {
  const { logo, logoComponent, showTitle = true, style = {}, title, to } = props;

  if (logoComponent) {
    return renderLogoComponent(logoComponent, style);
  }

  if (!logo && !title) return null;

  return createElement(AdminLogo, { logo, showTitle, style, title, to });
};

export default LayoutLogo;
