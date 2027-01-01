# @skyroc/form

## 1.0.0

### Major Changes

- 0d68da8: Form 1.0 开放字段订阅和服务端错误回填，支持跟踪异步提交进度，并修复嵌套字段、动态列表和并发校验中的状态同步问题。

  **从 0.1.0 升级**

  - 请将 `react` 和 `react-dom` 同步升级至 `^19.0.0`。React Native 项目仍需安装 `react-dom`。
  - `getFieldsValue(['user.name'])` 和 `useWatch(['user.name'])` 按路径返回嵌套对象。请把 `result['user.name']` 改为 `result.user.name`。`useFieldError(['user.name'])` 的错误对象仍使用 `errors['user.name']` 读取。
  - 向 `useWatch` 或 `useFieldState` 传入单元素数组也会返回对象。只取单个值或字段状态时，将 `['age']` 改为 `'age'`。
  - `Field`、`ComputedField` 和 `List` 继承表单的 `preserve` 设置，默认保留值。若表单设置了 `preserve={false}`，需要跨步骤保留的字段请单独设置 `preserve`。
  - 列表操作会忽略负数、非整数和无效的行下标。删除末项请将 `remove(-1)` 改为 `remove(fields.length - 1)`。追加请用 `insert(fields.length, item)`，超出末尾的整数插入位置也会追加。

  **新增能力**

  - 使用 `useFormState(state => state.isSubmitting, { form })` 跟踪提交进度。`onFinish` 应返回或等待保存请求的 Promise。校验和异步保存期间会忽略重复提交，请求失败后可以再次提交。当前这个 Hook 仅在 `isSubmitting` 变化时收到通知。
  - 使用 `form.setFieldError('email', ['该邮箱已注册'])` 回填单个字段的错误，或用 `form.setFieldsError` 批量设置。未列出的字段不受影响，传入 `[]` 清除指定字段的错误。该字段下次校验时会更新错误。
  - 使用 `form.subscribeField` 监听一个或多个字段，通过 `ChangeTag.Value | ChangeTag.Errors` 等组合筛选变化。设置 `includeChildren: true` 可监听子路径。订阅返回取消函数，便于封装自定义 Hook。
  - `form.use(middleware)` 现在返回移除中间件的函数。可在 `useEffect` 清理时调用，避免重复注册。中间件需返回 `next(action)` 的结果，确保校验调用方收到完整结果。

  **校验与重置**

  - 修复防抖校验与提交重叠时提交一直等待、异步校验阻塞其他字段通知，以及校验器抛错后状态未释放的问题。`validateTrigger={false}` 现在能关闭字段事件校验，仍可手动校验或提交。
  - 配置 Schema 时，`validateField` 和 `validateFields` 返回是否通过校验的布尔值。指定字段时只更新对应错误，重新校验通过后清除旧错误。已卸载字段不再执行自身规则，保留的值仍可能参与整表 Schema 校验。
  - 重置字段后，较早发起的异步校验不会把旧错误写回该字段。在校验阶段重置整个表单或卸载表单会跳过本次提交的成功和失败回调。已发出的保存请求仍由业务代码负责取消。

  **动态列表、字段联动与类型**

  - 移动或交换列表行时，错误、警告、交互状态、显隐、禁用状态和校验规则随行移动。嵌套列表、计算字段和订阅会跟随新路径，旧位置的异步校验结果不会写入其他行。
  - 列表值发生变化时会更新 `dirty` 和 `touched`，触发 `onValuesChange` 和 `onFieldsChange`。修复 Strict Mode 下撤销记录重复、无效操作进入历史以及撤销追加时删除错误行的问题。
  - 更新父路径时会通知受影响的子字段。`setFieldsValue` 将字符串和类实例作为完整值处理，提交时保留类实例和数组中的 `undefined` 项。
  - `ComputedField` 在显隐切换时及时刷新，重置时重新计算并向控件透传 `id` 和 `aria-*` 属性。修复 React Compiler 下整表监听读取旧值和回调引用首次渲染状态的问题。
  - 表单值类型优先从 `form` 实例推断，部分 `initialValues` 不再缩小提交值类型。`ref` 根据 `component` 实际渲染的元素或组件推断。中英文文档补充了 React Native 和自定义 Hook 示例。

## 0.1.0

### Minor Changes

- 2146047: 1. 更新依赖 2.ComputedField 组件值的更改使用useState 精准触发 不在依靠强制刷新组件变更值 使得子组件在使用react compiler的时候也能正常工作
