---
'@skyroc/web-ui': patch
---

Clearing a controlled `Input` now notifies its owner. `NumberInput` preserves unfinished numeric input and responds to external value changes. Fixed focus handling in `Select`, state updates in uncontrolled `Checkbox` and empty form values in `Slider`. <!-- zh-CN: 清空受控 `Input` 时会通知调用方。`NumberInput` 可保留尚未输入完整的数字，并同步外部值变化。修复 `Select` 焦点异常、非受控 `Checkbox` 状态不同步和 `Slider` 无法处理表单空值的问题。 -->
