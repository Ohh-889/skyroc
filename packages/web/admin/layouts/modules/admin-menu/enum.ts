/**
 * Horizontal menu modes control which menu levels appear.
 *
 * 水平菜单模式枚举
 *
 * 用于控制水平菜单的显示内容
 */
export enum HorizontalMenuMode {
  /**
   * Show items at every level.
   *
   * 全部菜单模式
   *
   * 显示所有层级的菜单项
   */
  All = 'all',

  /**
   * Show only children of the active top-level item.
   *
   * 子级菜单模式
   *
   * 仅显示当前激活一级菜单下的子菜单
   */
  Child = 'child',

  /**
   * Show only top-level items.
   *
   * 一级菜单模式
   *
   * 仅显示一级菜单项
   */
  FirstLevel = 'first-level'
}

export enum FirstLevelMenuMode {
  /**
   * Show only top-level items.
   *
   * 一级菜单模式
   *
   * 仅显示一级菜单项
   */
  All = 'all',
  /**
   * Show only top-level items.
   *
   * 一级菜单模式
   *
   * 仅显示一级菜单项
   */
  /**
   * Show only children of the active top-level item.
   *
   * 子级菜单模式
   *
   * 仅显示当前激活一级菜单下的子菜单
   */
  SecondLevel = 'second-level'
}
