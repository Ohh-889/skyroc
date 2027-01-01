---
'@skyroc/web-ui': major
---

`ConfigProvider` now applies `theme` to the whole page, including portalled dialogs and popovers. To set only the default button color, use `button={{ color: 'primary' }}` instead of `theme.color`. Set `direction="rtl"` and `<html dir="rtl">` together so Radix controls and CSS follow the same direction. <!-- zh-CN: `ConfigProvider` 的 `theme` 现在作用于整个页面，包括挂载到页面外层的 Dialog 和 Popover。若只想设置按钮默认颜色，请将 `theme.color` 改为 `button={{ color: 'primary' }}`。从右到左布局需同时设置 `direction="rtl"` 和 `<html dir="rtl">`，让 Radix 控件与 CSS 方向一致。 -->
