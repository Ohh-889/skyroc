# Form 表单

[English](./README.md) | 简体中文

类型安全的表单状态、校验与字段布局。基于 `@skyroc/form` 封装，使用 `tailwind-variants` 管理样式。

- **`Form`**：保存表单值并处理提交。
- **`FormField`**：将控件与值关联，并显示标签、描述和错误信息。
- **`FormComputedField`**：由其他字段计算得出的只读字段。
- **`FormList`**：值为数组的字段。
- **`useForm`**：创建表单实例，用于在代码中读写表单。

需要在表单之外使用文字标签时，请使用 [`Label`](../label)。

## 使用

将控件作为 `FormField` 的子元素传入。`name` 是值的路径，如 `email`、`address.city`。

```tsx
import { Button, Form, FormField, Input } from '@skyroc/web-ui';

interface LoginValues {
  email: string;
  password: string;
}

const Demo = () => (
  <Form<LoginValues>
    className="flex max-w-sm flex-col gap-4"
    initialValues={{ email: '', password: '' }}
    onFinish={values => console.log(values)}
  >
    <FormField<LoginValues>
      label="邮箱"
      name="email"
      rules={[{ required: true }, { type: 'email' }]}
    >
      <Input type="email" />
    </FormField>
    <FormField<LoginValues>
      description="至少 8 个字符"
      label="密码"
      name="password"
      rules={[{ required: true }, { minLength: 8 }]}
    >
      <Input type="password" />
    </FormField>
    <Button type="submit">登录</Button>
  </Form>
);
```

### 其他控件

控件默认通过 `value` 接收值，通过 `onChange` 通知变化。使用其他属性名的控件需要设置 `valuePropName` 和 `trigger`。

| 控件                 | `valuePropName` | `trigger`         |
| -------------------- | --------------- | ----------------- |
| `Input`、`Textarea`  | -               | -                 |
| `Select`             | -               | `onValueChange`   |
| `Switch`、`Checkbox` | `checked`       | `onCheckedChange` |

```tsx
<FormField
  label="角色"
  name="role"
  trigger="onValueChange"
>
  <Select items={roles} />
</FormField>

<FormField
  name="agree"
  trigger="onCheckedChange"
  valuePropName="checked"
>
  <Checkbox>我同意服务条款</Checkbox>
</FormField>
```

输入框返回的是字符串，可用 `getValueFromEvent` 转换。

```tsx
<FormField
  getValueFromEvent={event => Number(event.target.value)}
  label="年龄"
  name="age"
  rules={[{ min: 18, type: 'number' }]}
>
  <Input type="number" />
</FormField>
```

### 校验

字段在变化时校验，提交时校验全部字段。可在 `Form` 或字段上设置 `validateTrigger` 改用其他事件，如 `onBlur`。

`validator` 在值不合法时返回错误信息，支持异步，第三个参数为全部表单值。

```tsx
<FormField
  label="确认密码"
  name="confirm"
  rules={[
    { required: true },
    { validator: (_rule, value, values) => (value === values.password ? null : '两次输入的密码不一致') }
  ]}
>
  <Input type="password" />
</FormField>
```

用规则的 `message` 修改单条文案，或用 `Form` 的 `validateMessages` 统一修改或翻译所有规则的文案。

```tsx
<Form validateMessages={{ required: '必填项', string: { minLength: '至少 ${minLength} 个字符' } }}>...</Form>
```

也可以用 Zod、Valibot 等支持 [Standard Schema](https://standardschema.dev/) 的库定义 schema，代替规则。

```tsx
const schema = z.object({ email: z.string().email() });

<Form
  schema={schema}
  onFinish={save}
>
  ...
</Form>;
```

### 表单实例

```tsx
const [form] = useForm<ProfileValues>();

<Form form={form}>...</Form>;

form.setFieldsValue({ name: 'Ada' });
form.getFieldValue('name');
form.resetFields();
form.submit();
```

### 监听值

以下 hook 会在值变化时重新渲染组件。在 `Form` 内部会自动找到表单，在外部请传入 `{ form }`。

```tsx
const country = useWatch('country', { form });

const total = useSelector(get => get('price') * get('quantity'), { deps: ['price', 'quantity'], form });
```

### 计算字段

`deps` 列出 `compute` 读取的字段。

```tsx
<FormComputedField
  compute={get => get('price') * get('quantity')}
  deps={['price', 'quantity']}
  label="总价"
  name="total"
>
  <Input />
</FormComputedField>
```

### 列表

`FormList` 会传入列表项和操作方法。用 `field.key` 作为 key，用 `field.name` 作为字段名的前缀。

```tsx
<FormList name="users">
  {(fields, { insert, remove }) => (
    <>
      {fields.map((field, index) => (
        <div key={field.key}>
          <FormField
            label="姓名"
            name={`${field.name}.name`}
          >
            <Input />
          </FormField>
          <Button
            type="button"
            onClick={() => remove(index)}
          >
            删除
          </Button>
        </div>
      ))}
      <Button
        type="button"
        onClick={() => insert(fields.length, {})}
      >
        添加用户
      </Button>
    </>
  )}
</FormList>
```

## API

### Form

同时支持所渲染元素的属性，`ref` 指向该元素。

| 属性               | 类型                                                       | 默认值       | 说明                               |
| ------------------ | ---------------------------------------------------------- | ------------ | ---------------------------------- |
| `form`             | `FormInstance<Values>`                                     | -            | 由 `useForm` 创建的实例            |
| `initialValues`    | `DeepPartial<Values>`                                      | -            | 初始值，重置时也会使用             |
| `schema`           | `FormSchema<Values>`                                       | -            | 校验 schema                        |
| `validateTrigger`  | `string \| string[]`                                       | `'onChange'` | 触发字段校验的事件                 |
| `validateMessages` | `ValidateMessages`                                         | -            | 各规则的错误文案                   |
| `preserve`         | `boolean`                                                  | `true`       | 各字段 `preserve` 的默认值         |
| `clearOnDestroy`   | `boolean`                                                  | `false`      | 表单卸载时清空值                   |
| `component`        | `ElementType \| false`                                     | `'form'`     | 渲染的元素，`false` 表示不渲染外层 |
| `onFinish`         | `(values: Values) => void`                                 | -            | 提交且全部字段合法时触发           |
| `onFinishFailed`   | `(errorInfo: ValidateErrorEntity<Values>) => void`         | -            | 提交但有字段不合法时触发           |
| `onValuesChange`   | `(changedValues: Partial<Values>, values: Values) => void` | -            | 值变化时触发                       |
| `onFieldsChange`   | `(changedFields: Meta[], allFields: Meta[]) => void`       | -            | 字段状态（如错误）变化时触发       |

### FormField

其他属性会传给控件。

| 属性                | 类型                                                     | 默认值       | 说明                                       |
| ------------------- | -------------------------------------------------------- | ------------ | ------------------------------------------ |
| `name`              | `AllPathsKeys<Values>`                                   | 必填         | 值的路径                                   |
| `children`          | `ReactElement`                                           | -            | 控件，只能是单个元素                       |
| `label`             | `ReactNode`                                              | -            | 标签                                       |
| `description`       | `string`                                                 | -            | 控件下方的文字                             |
| `rules`             | `Rule[]`                                                 | -            | 校验规则                                   |
| `initialValue`      | `any`                                                    | -            | `initialValues` 中没有该字段的值时使用     |
| `valuePropName`     | `string`                                                 | `'value'`    | 接收值的属性名                             |
| `trigger`           | `string`                                                 | `'onChange'` | 通知变化的属性名                           |
| `validateTrigger`   | `string \| string[] \| false`                            | -            | 覆盖表单的 `validateTrigger`               |
| `getValueFromEvent` | `(...args: any[]) => any`                                | -            | 从 `trigger` 的参数中取值                  |
| `getValueProps`     | `(value: any) => any`                                    | -            | 将值传给控件前进行转换                     |
| `normalize`         | `(value: any, prevValue: any, allValues: Values) => any` | -            | 保存前调整值                               |
| `preserve`          | `boolean`                                                | `true`       | 字段卸载后保留值                           |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`          | `'md'`       | 标签与间距的尺寸，不影响控件               |
| `className`         | `ClassValue`                                             | -            | 容器 class                                 |
| `classNames`        | `FormClassNames`                                         | -            | `label`、`description`、`message` 的 class |

### FormComputedField

同时支持 `label`、`description`、`rules`、`valuePropName`、`preserve`、`size`、`className` 和 `classNames`，与 `FormField` 相同。

| 属性      | 类型                                               | 默认值 | 说明                  |
| --------- | -------------------------------------------------- | ------ | --------------------- |
| `name`    | `AllPathsKeys<Values>`                             | 必填   | 值的路径              |
| `deps`    | `AllPathsKeys<Values>[]`                           | 必填   | 触发 `compute` 的字段 |
| `compute` | `(get: (name: string) => any, all: Values) => any` | 必填   | 返回计算结果          |

### FormList

| 属性           | 类型                                | 默认值 | 说明                                                                          |
| -------------- | ----------------------------------- | ------ | ----------------------------------------------------------------------------- |
| `name`         | `ArrayKeys<Values>`                 | 必填   | 数组的路径                                                                    |
| `children`     | `(fields, operations) => ReactNode` | 必填   | `operations` 包含 `insert`、`remove`、`move`、`swap` 和 `replace`，均使用索引 |
| `initialValue` | `any[]`                             | -      | `initialValues` 中没有该列表的值时使用                                        |
| `preserve`     | `boolean`                           | `true` | 列表卸载后保留值                                                              |

### 布局部件

`FormItem`、`FormLabel`、`FormDescription`、`FormMessage` 是 `FormField` 的组成部分。配合只关联控件、不含布局的 `FormControl`，可以搭建自定义字段。

### Rule

| 字段                                | 类型                                                 | 说明                                                                                                         |
| ----------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `required`                          | `boolean`                                            | 值不能为空                                                                                                   |
| `whitespace`                        | `boolean`                                            | 与 `required` 配合，不允许只含空格                                                                           |
| `type`                              | `RuleType`                                           | `string`（默认）、`number`、`integer`、`float`、`boolean`、`date`、`email`、`url`、`hex`、`enum` 或 `regexp` |
| `minLength`、`maxLength`、`pattern` | `number`、`RegExp`                                   | 用于 `string`                                                                                                |
| `min`、`max`                        | `number \| Date \| string`                           | 用于 `number`、`integer` 和 `date`                                                                           |
| `len`                               | `number`                                             | `string` 的精确长度，或 `number` 的精确值                                                                    |
| `enum`                              | `any[]`                                              | `enum` 类型允许的值                                                                                          |
| `validator`                         | `(rule, value, values) => string \| null \| Promise` | 自定义校验，返回错误信息                                                                                     |
| `transform`                         | `(value: any) => any`                                | 校验前转换值                                                                                                 |
| `message`                           | `string`                                             | 错误文案                                                                                                     |
| `warningOnly`                       | `boolean`                                            | 只记录警告，不阻止提交                                                                                       |
| `debounceMs`                        | `number`                                             | 校验前的延迟，默认 160                                                                                       |
| `validateTrigger`                   | `string \| string[]`                                 | 只在这些事件中执行该规则                                                                                     |

### FormInstance

| 方法                                                     | 说明                                      |
| -------------------------------------------------------- | ----------------------------------------- |
| `getFieldValue(name)`、`getFieldsValue(names?)`          | 读取值                                    |
| `setFieldValue(name, value)`、`setFieldsValue(values)`   | 修改值                                    |
| `resetFields(names?)`                                    | 重置为初始值                              |
| `validateField(name)`、`validateFields(names?)`          | 校验，返回的 Promise 结果表示是否合法     |
| `submit()`                                               | 校验后调用 `onFinish` 或 `onFinishFailed` |
| `getFieldError(name)`、`getFieldsError(names?)`          | 读取错误                                  |
| `getFieldWarning(name)`、`getFieldsWarning(names?)`      | 读取警告                                  |
| `getField(name)`、`getFields(names?)`、`getFormState()`  | 读取完整状态                              |
| `setDisabled(name, disabled)`、`setHidden(name, hidden)` | 禁用或隐藏字段                            |
| `use(middleware)`                                        | 拦截对表单的修改                          |

### Hooks

| Hook                                 | 说明                                           |
| ------------------------------------ | ---------------------------------------------- |
| `useForm()`                          | 返回 `[form]`                                  |
| `useWatch(name, { form })`           | 单个、多个或全部字段的值                       |
| `useSelector(selector, options)`     | 由表单计算得出的值                             |
| `useFormState(selector, options)`    | 表单级状态，如 `isSubmitting`                  |
| `useFieldState(name, options)`       | 字段状态：错误、警告、是否操作过、是否正在校验 |
| `useFieldError(name, options)`       | 字段的错误信息                                 |
| `useEffectField(deps, effect, form)` | 任一字段变化时执行 `effect`                    |
| `useArrayField(name, form)`          | 在 `FormList` 之外使用其操作方法               |
| `useUndoRedo(form)`                  | 返回 `undo`、`redo`、`canUndo` 和 `canRedo`    |

## 无障碍

- `FormField` 会为控件设置 `id`、`aria-invalid` 和 `aria-describedby`，自定义控件须将它们传给可聚焦的元素。
- 只有 `valuePropName` 为 `value` 时，标签才会与控件关联。`Switch` 请设置 `aria-label`，`Checkbox` 请将文字放在 `children` 中。
- 必填字段没有标记，请自行添加到 `label` 中。

## 注意事项

- 请将控件作为子元素传入，而不是通过 `component`。`component` 会替换负责关联字段的部分，因此 `component={Input}` 渲染出的输入框不会与表单同步。
- 控件自身的属性会覆盖字段传入的属性，不要在控件上设置 `value`、`defaultValue`、`checked` 或 `id`。
- `rules` 只在字段挂载时读取一次，之后的变化会被忽略。需要按条件校验时，请使用能接收当前值的 `validator`。
- `validateTrigger={false}` 不会关闭校验，而是使用表单的触发事件。只需在提交时校验的话，请设置控件不具备的事件，如 `validateTrigger="onSubmit"`。
- `warningOnly` 规则产生的警告不会显示，请用 `useFieldState` 读取。
- `FormField` 的类型中有 `error` 属性，但不会显示。自定义错误请使用 `validator`。
- 表单内的按钮默认会触发提交，其他用途的按钮请设置 `type="button"`。
- `ConfigProvider` 的 `formField` 可统一设置 `FormField` 和 `FormComputedField` 的 `className`、`classNames` 和 `size`。
