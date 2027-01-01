---
'@skyroc/web-ui': major
---

Form selections now preserve nesting. Read `getFieldsValue(['user.name'])` via `result.user.name` instead of `result['user.name']`. Passing `['age']` to `useWatch` or `useFieldState` returns an object. Pass `'age'` for an individual value or field state. Multi-field errors remain keyed by the full path. <!-- zh-CN: 表单按路径取值时保留嵌套结构。`getFieldsValue(['user.name'])` 的结果从 `result['user.name']` 改为 `result.user.name`。向 `useWatch` 或 `useFieldState` 传入 `['age']` 会返回对象，读取单个值或字段状态请传入 `'age'`。多字段错误仍按完整路径读取。 -->
