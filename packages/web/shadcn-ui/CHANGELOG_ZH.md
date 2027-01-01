# @skyroc/web-ui

## 1.0.0

Web UI 1.0 要求 React 19，新增 11 组组件，其中 6 组用于构建对话界面。从 0.4.0 升级时，请优先检查全局主题、表单取值和消息关闭行为。[6f23cd1](https://github.com/Ohh-889/skyroc/commit/6f23cd1fb51f347e48106881fcbd52e3b62ea96b)

### 从 0.4.0 升级

#### 依赖与全局配置

- **React 与 Tailwind CSS** — 将 `react` 和 `react-dom` 同时升级至 19，使用 `@types/react` 的项目也需将其升至 19。组件直接通过 `ref` 属性接收引用。包现在明确要求安装 Tailwind CSS 4。
- **主题作用范围** — `ConfigProvider.theme` 会影响整个页面，包括通过 Portal 渲染的对话框和浮层。只在最外层配置一次。若只想修改按钮默认颜色，请将 `theme.color` 改为 `button={{ color: 'primary' }}`。
- **从右到左布局** — 在 `ConfigProvider` 上设置 `direction="rtl"`，同时在 `<html>` 上设置 `dir="rtl"`。前者控制 Radix 交互方向，后者控制页面和浮层的 CSS 方向。
- **菜单配置** — 原来的 `menu` 和 `MenuConfig` 已移除。菜单栏改用 `menubar` 和 `MenubarConfig`，其他菜单分别使用 `navigationMenu`、`dropdownMenu` 和 `contextMenu`。菜单项数据可使用 `MenubarOptionData`、`DropdownMenuOptionData` 和 `ContextMenuOptionData`。

#### 属性与样式插槽迁移

- **Button** — 原来的 `as` 改为 `asChild`，将目标元素作为子节点传入，例如 `<Button asChild><a href="/docs">文档</a></Button>`。
- **ToggleGroup** — 将 `classNames` 中的 `groupRoot` 改为 `root`，`toggle` 改为 `item`。根节点和选项各自提供对应的 `ref` 类型。
- **Password** — 原来的 `type` 改为 `visible` 控制显隐，或用 `defaultVisible` 设置初始状态。禁用输入框时，显隐按钮也会禁用。
- **Accordion 与 InputOTP** — 将 `Accordion` 的 `itemProps.value` 移到 `items[].value`。`InputOTP` 自动为每一格分配下标，请移除 `slotProps.index`。
- **Popover 与 Card** — `Popover.title` 现在显示为可见标题，原生 HTML 提示请改用 `contentProps.title`。`Card` 会自动用 `CardFooter` 包裹 JSX 页脚，请移除重复的外层组件，改用 `footerProps` 设置样式。
- **移除无效插槽** — `Alert` 移除了 `classNames.action` 和 `classNames.close`，可在 `trailing` 中传入自定义元素。`AlertDialog` 移除了 `closeIcon`，取消按钮样式改用 `cancelButtonProps.className`。`Tree` 移除了 `itemChildren`，自定义行内容请用 `renderItem`。
- **BreadcrumbEllipsis** — 折叠菜单的触发器现在渲染为按钮，支持键盘操作。请将引用类型改为 `HTMLButtonElement`。

#### 取值与默认行为

- **表单嵌套取值** — 升级至 `@skyroc/form` 1.0 后，`getFieldsValue(['user.name'])` 和 `useWatch(['user.name'])` 会返回嵌套对象。将 `result['user.name']` 改为 `result.user.name`。多字段错误仍通过 `errors['user.name']` 读取。
- **单字段订阅** — 向 `useWatch` 或 `useFieldState` 传入 `['age']` 会返回对象。若要直接读取单个值或字段状态，请传入 `'age'`。
- **Skeleton 与 Tabs** — `Skeleton` 默认显示占位块，设置 `loading={false}` 后显示子内容。`TabsList` 默认显示指示器，设置 `enableIndicator={false}` 可关闭。
- **Sonner** — Toast、消息和通知分别堆叠。未传 ID 时，`message.dismiss()` 和 `notification.dismiss()` 只清除各自类别，`destroy()` 也遵循相同规则。要全部清除，请使用 `toast.dismiss()`。`<Sonner expand />` 可让 Toast 和通知保持展开。

### 新增组件

#### 对话与流式回复

- **ChatMessage** 负责消息左右布局、头像、页眉和页脚。可用 `ChatMessageGroup` 将相关消息放在同一组。
- **Bubble** 用于展示消息正文，支持多种外观、对齐方式、气泡分组和表情回应。可嵌入 `ChatMessage`，也可单独使用。
- **Attachment** 将文件信息、图标或图片预览与操作按钮组合在一起。通过 `state` 区分等待、上传中、处理中、失败和完成状态。
- **Marker** 用于会话状态、系统提示和带文字的分隔线，可标记日期或未读消息的起点。
- **MessageScroller** 在加载历史消息时保持阅读位置。打开 `autoScroll` 后，列表会跟随流式回复，用户向上翻阅时停止跟随。给每轮首条消息设置 `scrollAnchor` 可为回复预留空间。`useMessageScroller()` 提供 `scrollToMessage`、`scrollToStart` 和 `scrollToEnd`。
- **CodeBlock** 可展示代码、终端输出和差异，支持行号、指定行高亮与复制。设置 `language` 后按需加载 Shiki 和对应语言，加载期间先显示纯文本。

#### 输入与反馈

- **Calendar** 支持日期单选、多选和范围选择，月份可本地化，导航按钮适配从右到左布局。
- **Combobox** 支持边输入边筛选分组选项、禁用指定选项，并可通过 Portal 挂载下拉面板。
- **InputGroup** 在同一边框内组合输入框或文本域、标签、图标与操作按钮。附加内容可放在控件两侧或上下方，例如在文本域下方放置工具栏。
- **Empty** 可组合图标、标题、说明和操作按钮，用于空列表或搜索无结果等场景。
- **Spinner** 提供六档尺寸和供屏幕阅读器读取的加载提示。如果旁边已有状态文字，可设置 `aria-hidden` 避免重复播报。

### 现有组件增强

#### 主题与组件默认值

- **ConfigProvider** — 使用 `theme={{ color: 'blue', radius: 0.75 }}` 可在运行时覆盖配色与圆角变量，未设置的选项沿用构建时的值。若 Tailwind 插件自定义了 `darkSelector`，请在此处传入相同的选择器。
- **全局默认值** — `Menubar`、`NavigationMenu`、`Resizable`、`Skeleton` 和 `ToggleGroup` 接入全局配置。`CheckboxGroup`、`RadioCardGroup` 等分组和卡片控件也会继承默认值，单个组件显式传入的属性优先。

#### 组件组合与布局

- **Avatar** — 新增 `AvatarBadge` 展示状态，`AvatarGroup` 可统一设置组内头像尺寸。`AvatarGroupCount` 支持 `asChild`，可将剩余人数做成菜单或对话框的触发器。
- **ButtonGroup** — 新增 `ButtonGroupText` 放置文字、图标或表单标签，`ButtonGroupSeparator` 可在一组操作按钮之间加入分隔线。
- **List** — 新增 `ListHeader`、`ListFooter`、`ListMedia` 和 `ListActions`。`ListItem` 支持 `variant` 和 `asChild`，可以直接将链接作为整行。静态列表项默认不再显示可点击的手形光标。
- **ScrollArea** — 根节点和实际滚动区域可分别获取引用。控制滚动位置或监听滚动事件时，请使用 `viewportProps={{ ref, onScroll }}`。新增导出 `ScrollAreaCorner`。

#### 表单与控件

- **Form** — 表单内可用 `useFormState(state => state.isSubmitting)` 读取提交状态。在 `onFinish` 中返回或等待保存请求的 Promise，提交状态就会持续到保存结束。
- **字段布局** — 新增导出 `FormItem`、`FormLabel`、`FormDescription` 和 `FormMessage`。`FormComputedField` 会向控件透传 ID 和 `aria-*` 属性，确保计算字段也能关联标签和说明。
- **InputOTP** — `placeholder` 只传一个字符时会填满所有格子，传入多个字符时按位置逐格显示。分隔符支持文字，也可自定义每格的渲染内容。
- **Switch** — 通过 `shape="square"` 或 `shape="rounded"` 同时控制轨道和滑块的形状。

#### 对话框、浮层与通知

- **Dialog** — 使用 `showCloseButton={false}` 隐藏右上角关闭按钮。通过 `footerProps={{ showCloseButton: true, closeText: '关闭' }}` 在页脚加入关闭操作。原有的 `closeProps` 仍用于配置右上角按钮。
- **AlertDialog 与 Popover** — 新增 `AlertDialogMedia` 放置图标或图片。浮层内容可用 `PopoverHeader`、`PopoverTitle` 和 `PopoverDescription` 组合。
- **Tooltip 与 HoverCard** — 两个组件均可直接传入 `side` 控制弹出方向。`HoverCard` 的尺寸也会同步应用到内容和箭头。
- **通知** — 新增 `notification.loading` 显示进行中的操作。`notification.promise` 会随异步任务的成功或失败更新通知，各状态可分别设置标题与描述。

#### 树形导航与焦点

- **Tree** — 按 Tab 键时整棵树只获得一次焦点，虚拟行进出视口时会跟踪焦点。方向键可在可见节点间移动、展开或折叠分支，以及在父子节点间切换。`Home` 和 `End` 跳到首尾，`Enter` 和 `Space` 激活当前节点。
- **虚拟行** — 展开和折叠分支时，可见行会播放过渡动画。键盘导航会跳过禁用节点，保留节点内输入框的键盘操作，并在从右到左布局中对调左右键。

### 问题修复

- **Input 与 NumberInput** — 清空受控输入框时会通知调用方。`NumberInput` 允许暂时输入 `-` 或 `1.`，失焦时再应用范围限制。外部更新或清空值时会同步显示，小数步进也修复了浮点误差导致的多余尾数。
- **选择控件** — 修复 `Select` 焦点异常、非受控 `Checkbox` 状态不同步和嵌套 `RadioCard` 的选中边框错误。`Slider` 可以处理空表单值，并正确显示默认滑块。
- **菜单与分页** — 禁用的 `Button` 和 `NavigationMenu` 链接不再跳转，点击禁用的导航链接也不会关闭面板。`Pagination` 在总条数减少时会修正越界页码，点击事件被取消时也不会翻页。
- **面板与卡片** — 上下方向的抽屉将高度限制为 `calc(100dvh - 2rem)`，滚动条贴近面板边缘。`BottomSheet` 在内容滚动时保持拖动手柄可见。`Card` 正确响应 `scrollable`，标题为 `0` 时也会显示页头。
- **虚拟滚动** — `VirtualGrid` 向 `keyExtractor` 传入真实数据下标，避免不同单元格得到相同的键。`VirtualList` 修复行间距不一致的问题，虚拟滚动实例的引用也会保持更新。
- **布局与对齐** — `Layout` 每次切换仅触发一次展开状态回调。修正 `Tabs` 指示器位置、`Segment` 向标签触发器传递类型的行为，以及 `Resizable` 拖动手柄与分隔线的方向。
- **从右到左布局** — 修正角标位置、轮播导航方向、开关滑块移动方向和文本域字数提示位置。Embla 在首次渲染后才初始化时，轮播按钮也能更新可用状态。

### 分发与文档

- **样式** — 构建工具移除未使用的代码时会保留 CSS 导入。`@skyroc/web-ui/tailwind.css` 同时扫描 TypeScript 与编译后的 JavaScript，解决通过 npm 安装后部分组件样式缺失的问题。
- **组件指南** — 65 个组件目录均提供中英文指南。npm 包包含这两套指南、`DESIGN.md`、`AGENTS.md` 和中英文变更日志。README 补充了 npm 包接入和使用 shadcn CLI 添加组件源码的方式。
- **工具接入** — 通过 `@skyroc/web-ui/ai` 可读取与安装版本一致的 JSON 索引，包含组件 API、示例、设计令牌与指南。`@skyroc/web-ui/package.json` 也可直接读取包元数据。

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
