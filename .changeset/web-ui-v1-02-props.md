---
'@skyroc/web-ui': major
---

In `ToggleGroup.classNames`, rename `groupRoot` to `root` and `toggle` to `item`. Replace the `as` prop on `Button` with `asChild` and wrap the target element, for example `<Button asChild><a href="/docs">Docs</a></Button>`. Use `visible` or `defaultVisible` in place of `Password.type`. <!-- zh-CN: 将 `ToggleGroup.classNames` 的 `groupRoot` 改为 `root`，`toggle` 改为 `item`。`Button` 移除了 `as` 属性，改用 `asChild` 包裹目标元素，例如 `<Button asChild><a href="/docs">文档</a></Button>`。`Password` 的 `type` 改用 `visible` 或 `defaultVisible` 控制显隐。 -->
