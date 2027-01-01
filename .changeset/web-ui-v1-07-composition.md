---
'@skyroc/web-ui': major
---

Move `Accordion.itemProps.value` to `items[].value` and remove `index` from `InputOTP.slotProps`. `Popover.title` now renders a visible heading. Use `contentProps.title` for the HTML attribute. `Card` now wraps JSX footers in `CardFooter`, so remove the extra wrapper and style it through `footerProps`. <!-- zh-CN: 将 `Accordion` 的 `itemProps.value` 移至 `items[].value`，移除 `InputOTP` 的 `slotProps.index`。`Popover.title` 现在渲染可见标题，原生 HTML 提示请改用 `contentProps.title`。`Card` 会自动为 JSX 页脚包裹 `CardFooter`，请移除重复的外层组件，通过 `footerProps` 设置样式。 -->
