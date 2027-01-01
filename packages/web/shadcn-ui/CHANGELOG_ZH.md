# @skyroc/web-ui

## 1.0.0

### 主版本更新

- 6f23cd1: Web UI 1.0 要求 React 19、React DOM 19 和 Tailwind CSS 4。请同步升级 React 和 React DOM，使用 `@types/react` 的项目也需将其升至 19。组件现在直接通过 `ref` 属性接收引用。
- 6f23cd1: 将 `ToggleGroup.classNames` 的 `groupRoot` 改为 `root`，`toggle` 改为 `item`。`Button` 移除了 `as` 属性，改用 `asChild` 包裹目标元素，例如 `<Button asChild><a href="/docs">文档</a></Button>`。`Password` 的 `type` 改用 `visible` 或 `defaultVisible` 控制显隐。
- 6f23cd1: `ConfigProvider` 的 `theme` 现在作用于整个页面，包括挂载到页面外层的 Dialog 和 Popover。若只想设置按钮默认颜色，请将 `theme.color` 改为 `button={{ color: 'primary' }}`。从右到左布局需同时设置 `direction="rtl"` 和 `<html dir="rtl">`，让 Radix 控件与 CSS 方向一致。
- 6f23cd1: `ConfigProvider` 移除了 `menu` 和 `MenuConfig`，请改用对应菜单的配置和类型，例如 `menubar` 和 `MenubarConfig`。其他菜单可分别配置 `navigationMenu`、`dropdownMenu` 和 `contextMenu`。菜单项数据可使用 `MenubarOptionData`、`DropdownMenuOptionData` 或 `ContextMenuOptionData`。
- 6f23cd1: 表单按路径取值时保留嵌套结构。`getFieldsValue(['user.name'])` 的结果从 `result['user.name']` 改为 `result.user.name`。向 `useWatch` 或 `useFieldState` 传入 `['age']` 会返回对象，读取单个值或字段状态请传入 `'age'`。多字段错误仍按完整路径读取。
- 6f23cd1: `Skeleton` 默认显示占位块，`loading={false}` 时直接显示子内容。`TabsList` 默认显示指示器，传入 `enableIndicator={false}` 可关闭。Sonner 分别堆叠提示、消息和通知，使用 `<Sonner expand />` 可让提示和通知保持展开。
- 6f23cd1: 将 `Accordion` 的 `itemProps.value` 移至 `items[].value`，移除 `InputOTP` 的 `slotProps.index`。`Popover.title` 现在渲染可见标题，原生 HTML 提示请改用 `contentProps.title`。`Card` 会自动为 JSX 页脚包裹 `CardFooter`，请移除重复的外层组件，通过 `footerProps` 设置样式。
- 6f23cd1: 移除未生效的样式键，包括 `Alert` 的 `classNames.action` 和 `classNames.close`、`AlertDialog` 的 `classNames.closeIcon`、`Tree` 的 `classNames.itemChildren`。请分别在 `trailing` 自定义元素、`cancelButtonProps.className` 或 `renderItem` 中设置样式。`BreadcrumbEllipsis` 现在渲染为按钮，引用类型请改用 `HTMLButtonElement`。

### 次版本更新

- 6f23cd1: 新增 `Calendar`，支持单选、多选和日期范围选择。`Combobox` 可搜索分组选项，`InputGroup` 可组合输入框、标签、图标和操作按钮。新增 `Empty` 和 `Spinner`，用于空状态和加载反馈。
- 6f23cd1: 新增 `ChatMessage`、`Bubble`、`Attachment` 和 `Marker`，用于组合消息、气泡、附件和会话标记。`MessageScroller` 可跟随流式回复、在加载历史消息时保持阅读位置，并跳转到指定消息。`CodeBlock` 支持按需语法高亮、差异展示和复制。
- 6f23cd1: 可用 `useFormState(state => state.isSubmitting)` 显示提交进度。新增导出 `FormItem`、`FormLabel`、`FormDescription` 和 `FormMessage`，方便自定义字段布局。计算字段会向控件传递 ID 和无障碍属性。
- 6f23cd1: 虚拟化 `Tree` 支持键盘导航、焦点跟踪和展开动画。`Dialog` 可通过 `closeProps` 配置关闭按钮，`Tooltip` 和 `HoverCard` 可直接设置 `side`。`Popover` 新增可组合的页头、标题和描述。
- 6f23cd1: 可通过 `ConfigProvider` 的 `theme={{ color: 'blue', radius: 0.75 }}` 在运行时调整配色和圆角。`CheckboxGroup`、`RadioCardGroup` 和 `ToggleGroup` 等组合组件支持全局默认值，单个组件传入的属性优先。
- 6f23cd1: 新增 `@skyroc/web-ui/ai` 入口，提供与安装版本对应的 JSON 索引，包含组件 API、示例、设计令牌和使用指南。npm 包随附组件中英文文档、设计指南和双语变更日志。

### 补丁更新

- 6f23cd1: 清空受控 `Input` 时会通知调用方。`NumberInput` 可保留尚未输入完整的数字，并同步外部值变化。修复 `Select` 焦点异常、非受控 `Checkbox` 状态不同步和 `Slider` 无法处理表单空值的问题。
- 6f23cd1: 禁用的 `Button` 链接和 `NavigationMenu` 链接不再触发跳转。修复布局切换重复触发回调、弹层滚动和尺寸异常，以及 `Badge`、`Carousel`、`Switch` 和 `Textarea` 在从右到左布局中的定位问题。
- 6f23cd1: 构建工具在移除未使用的代码时会保留 CSS 导入。`@skyroc/web-ui/tailwind.css` 除 TypeScript 外也扫描编译后的 JavaScript，避免通过 npm 安装后缺少组件样式。

## 0.4.0

### 次版本更新

- 8bb1229: Alert 改用 `radix-ui/slot`，关闭按钮的位置可随文字方向自动调整，并新增中英文使用指南。

## 0.3.0

### 次版本更新

- 2f55311: Accordion 改用 Radix 子路径导入，并新增中英文使用指南。

## 0.2.2

### 补丁更新

- 更新依赖 [2146047]
  - @skyroc/form@0.1.0

## 0.2.1

### 补丁更新

- d5f4596: 支持自定义单选卡片内容。

## 0.2.0

### 次版本更新

- e3aeccc:
  - 支持按需引入 CSS，并可通过 `@skyroc/tailwind-plugin` 自定义预设主题色。
  - 提升了密码显隐按钮的可访问性。
  - 修正了消息提示的内容宽度和定位。
  - 导出了表单控件组件。
