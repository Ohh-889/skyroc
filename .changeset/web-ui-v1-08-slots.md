---
'@skyroc/web-ui': major
---

Remove unused `classNames` keys `action` and `close` on `Alert`, `closeIcon` on `AlertDialog` and `itemChildren` on `Tree`. Style a custom `trailing` element, the cancel button via `cancelButtonProps.className`, or a tree row via `renderItem`. `BreadcrumbEllipsis` now renders a button, so use an `HTMLButtonElement` ref. <!-- zh-CN: 移除未生效的样式键，包括 `Alert` 的 `classNames.action` 和 `classNames.close`、`AlertDialog` 的 `classNames.closeIcon`、`Tree` 的 `classNames.itemChildren`。请分别在 `trailing` 自定义元素、`cancelButtonProps.className` 或 `renderItem` 中设置样式。`BreadcrumbEllipsis` 现在渲染为按钮，引用类型请改用 `HTMLButtonElement`。 -->
