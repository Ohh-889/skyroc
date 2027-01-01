# @skyroc/form

## 1.0.0

### 主版本更新

- 0d68da8: Form 1.0 支持订阅单个字段、在对应输入框旁显示服务端错误，并跟踪从校验到保存的提交状态。本次还修复了嵌套字段、动态列表和并发校验中读取旧值、错误提示错位的问题。

#### 从 0.1.0 升级

- **React 19**。将 `react` 和 `react-dom` 同步升级至 `^19.0.0`。React Native 项目仍需安装 `react-dom`。
- **嵌套字段取值**。`getFieldsValue(['user.name'])` 和 `useWatch(['user.name'])` 现在返回嵌套对象。请将 `result['user.name']` 改为 `result.user.name`。使用 `useFieldError(['user.name'])` 时，仍通过 `errors['user.name']` 读取错误。
- **单字段读取**。向 `useWatch` 或 `useFieldState` 传入数组时，即使只有一个字段也会返回对象。要直接获取单个值或字段状态，请将 `['age']` 改为 `'age'`。
- **卸载后保留值**。`Field`、`ComputedField` 和 `List` 继承表单的 `preserve` 设置，默认值为 `true`。如果表单设置了 `preserve={false}`，请为需要跨步骤保留值的字段单独设置 `preserve`。
- **列表下标**。列表操作会忽略负数、非整数和无效的行下标。删除末行请将 `remove(-1)` 改为 `remove(fields.length - 1)`。追加请用 `insert(fields.length, item)`，插入位置为超出末尾的整数时也会追加。

#### 新增能力

- **提交状态**。使用 `useFormState(state => state.isSubmitting, { form })` 跟踪提交进度。在 `onFinish` 中返回或等待保存请求的 Promise，表单就会在校验和保存期间忽略重复提交。请求失败后可以重试。这个 Hook 目前仅在 `isSubmitting` 变化时收到通知。
- **服务端错误回填**。使用 `form.setFieldError('email', ['该邮箱已注册'])` 设置单个字段的错误，或用 `form.setFieldsError` 批量设置。未列出的字段不受影响。传入 `[]` 可清除指定字段的错误，下次校验该字段时会更新错误。
- **字段订阅**。使用 `form.subscribeField` 监听一个或多个字段。可组合 `ChangeTag.Value | ChangeTag.Errors` 等标记筛选事件，设置 `includeChildren: true` 可监听子路径。调用返回的函数即可取消订阅。
- **中间件清理**。`form.use(middleware)` 返回移除中间件的函数，可将它作为 `useEffect` 的清理函数，避免重复注册。中间件需要返回 `next(action)` 的结果，确保调用方收到校验结果。

#### 校验与重置

- 修复了防抖校验期间提交一直等待、异步校验阻塞其他字段通知，以及校验器抛错后校验状态未释放的问题。`validateTrigger={false}` 可关闭字段事件触发的校验，仍可手动校验或提交。
- 配置 Schema 后，`validateField` 和 `validateFields` 返回表示校验是否通过的布尔值。指定字段时只更新对应错误，校验通过后清除旧错误。已卸载字段不再执行自身规则，保留的值仍可能参与整表 Schema 校验。
- 重置字段后，较早发起的异步校验不会写回旧错误。在校验阶段重置整个表单或卸载表单，会跳过本次提交的成功和失败回调。已发出的保存请求仍需由业务代码取消。

#### 动态列表、字段联动与类型

- 移动或交换列表行时，错误、警告、交互状态、显隐、禁用状态和校验规则随行移动。嵌套列表、计算字段和订阅会跟随新路径，旧位置的异步校验结果不会写入其他行。
- 列表值变化时会更新 `dirty` 和 `touched`，并触发 `onValuesChange` 和 `onFieldsChange`。修复了 Strict Mode 下撤销记录重复、无效操作进入历史以及撤销追加时误删其他行的问题。
- 更新父路径时会通知受影响的子字段。`setFieldsValue` 将字符串和类实例作为完整值处理，提交时保留类实例和数组中的 `undefined` 项。
- `ComputedField` 在显隐切换时及时刷新，重置时重新计算，并向控件透传 `id` 和 `aria-*` 属性。修复了 React Compiler 下整表监听读到旧值，以及回调始终读取首次渲染状态的问题。
- TypeScript 优先从 `form` 实例推断表单值类型，部分 `initialValues` 不再缩小提交值类型。`ref` 类型跟随 `component` 实际渲染的元素或组件。中英文文档均补充了 React Native 和自定义 Hook 示例。

## 0.1.0

### 次版本更新

- 2146047: 更新依赖。`ComputedField` 改用 `useState` 更新字段值，无需强制刷新组件，使用 React Compiler 编译的子组件也能收到最新值。
