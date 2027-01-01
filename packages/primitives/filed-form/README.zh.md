# @skyroc/form

[English](./README.md) | 简体中文

React 的无样式表单状态库。它负责管理值、校验、动态列表和计算字段，并把它们注入你正在使用的输入组件。除了一个可选的 `<form>` 元素，它不渲染任何 UI。

## ✨ 特性

- 🎯 **完整的类型支持** - 基于 TypeScript，`user.email`、`list.0.id` 这类字段路径由表单值的类型推导而来
- 📦 **轻量级设计** - 核心功能精简，不绑定任何 UI 库
- 🔄 **响应式状态管理** - 高效的表单状态订阅和更新机制
- ✅ **强大的验证系统** - 支持同步/异步验证、内置规则和自定义验证器
- 🌍 **天生跨平台** - 核心逻辑不依赖 DOM，同一套 API 可用于 Web 和 React Native，见[跨平台](#跨平台)
- 🪝 **无限扩展的自定义 Hook** - 内置 Hook 所用的 `subscribeField` 订阅能力直接开放，可按业务场景任意封装，见[自定义 Hook](#自定义-hook)
- 🎨 **灵活的组件设计** - 支持多态渲染和无头（Headless）模式
- 📝 **动态数组字段** - 完整的数组字段管理（增删改查、排序等）
- 🔌 **Schema 验证支持** - 兼容 Zod、Yup、Valibot、ArkType 等支持 [Standard Schema](https://standardschema.dev) 的验证库
- ⚡ **性能优化** - 精确的字段订阅，编辑一个字段不会让其他字段重新渲染
- 🧮 **计算字段与副作用** - 根据其他字段自动计算值，或在字段变化时执行副作用
- 🔧 **中间件系统** - 支持扩展和自定义表单行为
- ↩️ **Undo/Redo** - 内置撤销/重做功能

## 安装

```bash
pnpm add @skyroc/form
```

需要 React 19 和 `react-dom`。

## 快速开始

```tsx
import { Field, Form, useFieldError, useForm, useFormState } from '@skyroc/form';

interface LoginValues {
  email: string;
  password: string;
}

const Login = () => {
  const [form] = useForm<LoginValues>();
  const emailErrors = useFieldError('email', { form });
  const submitting = useFormState(state => state.isSubmitting, { form });

  return (
    <Form
      form={form}
      initialValues={{ email: '', password: '' }}
      onFinish={async values => {
        await fetch('/api/login', { body: JSON.stringify(values), method: 'POST' });
      }}
    >
      <Field<LoginValues>
        name="email"
        rules={[{ required: true }, { message: '邮箱格式不正确', type: 'email' }]}
      >
        <input placeholder="邮箱" />
      </Field>
      {emailErrors.length > 0 && <p>{emailErrors[0]}</p>}

      <Field<LoginValues>
        name="password"
        rules={[{ minLength: 6, required: true }]}
      >
        <input type="password" />
      </Field>

      <button
        disabled={submitting}
        type="submit"
      >
        登录
      </button>
    </Form>
  );
};
```

`Field` 不渲染错误信息。用 `useFieldError` 读取，再按自己的方式展示。

## 组件

### Form

| 属性               | 默认值       | 说明                                                                            |
| ------------------ | ------------ | ------------------------------------------------------------------------------- |
| `form`             | -            | `useForm` 创建的实例，不传则内部自动创建                                        |
| `initialValues`    | -            | 初始值，也是重置后恢复的值                                                      |
| `onFinish`         | -            | 校验通过后调用，参数为表单值，可以是异步函数                                    |
| `onFinishFailed`   | -            | 校验失败后调用，参数为 `{ errorFields, errorMap, firstErrorName, values, ... }` |
| `onValuesChange`   | -            | `(changedValues, allValues) => void`                                            |
| `onFieldsChange`   | -            | `(changedFields, allFields) => void`，值或校验状态变化时调用                    |
| `schema`           | -            | Standard Schema 对象或校验函数，见 [Schema 校验](#schema-校验)                  |
| `validateTrigger`  | `'onChange'` | 触发字段校验的默认事件，可传数组                                                |
| `validateMessages` | -            | 覆盖默认的校验文案                                                              |
| `preserve`         | `true`       | 字段卸载后保留值，单个字段可以覆盖                                              |
| `clearOnDestroy`   | `false`      | 表单卸载时清空值                                                                |
| `component`        | `'form'`     | 渲染的元素或组件，`false` 表示不渲染外层元素                                    |

其余属性会传给渲染的元素。只有 `component` 为 `'form'` 时才会处理原生的 submit 和 reset 事件，其他情况需要自己调用 `form.submit()` 和 `form.resetFields()`。

`initialValues`、`schema` 和 `validateMessages` 只在首次渲染时读取。数据需要异步加载时，拿到后调用 `form.setFieldsValue(data)`。四个回调始终使用最新的版本。

### Field

`Field` 接收单个子元素，向它注入值、变更处理函数和 `disabled`。

| 属性                | 默认值       | 说明                                                                     |
| ------------------- | ------------ | ------------------------------------------------------------------------ |
| `name`              | 必填         | 字段路径，如 `user.email`                                                |
| `rules`             | -            | 校验规则，见[规则](#规则)                                                |
| `initialValue`      | -            | 表单没有为该字段提供初始值时使用                                         |
| `valuePropName`     | `'value'`    | 接收值的属性名，如 `checked`                                             |
| `trigger`           | `'onChange'` | 更新值的事件属性                                                         |
| `validateTrigger`   | 继承 `Form`  | 触发该字段校验的事件属性，可传数组。`false` 表示只在提交或手动调用时校验 |
| `getValueFromEvent` | -            | 从事件参数中取值                                                         |
| `getValueProps`     | -            | 把存储的值转换成传给子元素的**值**（不是 props 对象）                    |
| `normalize`         | -            | `(value, prevValue, allValues) => value`，写入前转换                     |
| `preserve`          | 继承 `Form`  | 字段卸载后保留值                                                         |

默认从 `event.target[valuePropName]` 取值，复选框取 `event.target.checked`；第一个参数不是事件对象时，直接把它当作值。

```tsx
import { Field, Form } from '@skyroc/form';

const Settings = () => (
  <Form>
    <Field
      name="agree"
      valuePropName="checked"
    >
      <input type="checkbox" />
    </Field>

    {/* 原生 number 输入框给出的是字符串，需要自己转换 */}
    <Field
      name="age"
      normalize={value => (value === '' ? undefined : Number(value))}
    >
      <input type="number" />
    </Field>
  </Form>
);
```

注意：

- 自己的 `onChange` 要写在**子元素**上，它会和字段的处理函数一起执行。写在 `Field` 上会替换掉字段的处理函数，值将不再更新。
- `rules` 只在字段挂载或 `name` 改变时读取。校验条件会变化时，用 `validator`，它能拿到当前的表单值。

### List

`List` 渲染数组字段。渲染函数会收到带稳定 key 的列表项和一组操作方法。

```tsx
import { Field, Form, List } from '@skyroc/form';

interface TeamValues {
  members: { name: string }[];
}

const Team = () => (
  <Form<TeamValues> initialValues={{ members: [{ name: '' }] }}>
    <List<TeamValues> name="members">
      {(fields, { insert, move, remove }) => (
        <>
          {fields.map((field, index) => (
            <div key={field.key}>
              <Field name={`${field.name}.name`}>
                <input />
              </Field>
              <button
                disabled={index === 0}
                type="button"
                onClick={() => move(index, index - 1)}
              >
                上移
              </button>
              <button
                type="button"
                onClick={() => remove(index)}
              >
                删除
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => insert(fields.length, { name: '' })}
          >
            添加
          </button>
        </>
      )}
    </List>
  </Form>
);
```

| 操作                   | 说明                               |
| ---------------------- | ---------------------------------- |
| `insert(index, item)`  | 插入一项，追加时传 `fields.length` |
| `remove(index)`        | 删除一项                           |
| `move(from, to)`       | 移动一项                           |
| `swap(i, j)`           | 交换两项                           |
| `replace(index, item)` | 替换一项                           |

- 操作方法接收的是数字**下标**，不是 `field.name`。
- 无效的下标会被忽略，`insert` 超过末尾时追加。
- 当前值不是数组时，这些操作不会生效，所以要给列表一个初始值，哪怕是 `[]`。
- 列表项移动时，错误、touched 等字段状态会跟着移动。
- `List` 也支持 `initialValue` 和 `preserve`。

### ComputedField

只读字段，值由其他字段计算得出。结果会写入表单，并随表单一起提交。

```tsx
import { ComputedField, Field, Form } from '@skyroc/form';

const Order = () => (
  <Form initialValues={{ price: 10, quantity: 1 }}>
    <Field name="price">
      <input type="number" />
    </Field>
    <Field name="quantity">
      <input type="number" />
    </Field>
    <ComputedField
      compute={get => Number(get('price')) * Number(get('quantity'))}
      deps={['price', 'quantity']}
      name="total"
    >
      <input />
    </ComputedField>
  </Form>
);
```

`deps` 按路径精确匹配。依赖 `items` 时，列表操作会触发重新计算，但编辑 `items.0.price` 不会。`ComputedField` 也支持 `rules`、`valuePropName` 和 `preserve`。

## 跨平台

状态、校验和订阅都不操作 DOM，`Field` 只向子元素注入 props，所以渲染什么组件由你决定。在 React Native 中：

- **容器**：`Form` 默认渲染 `<form>`，改用 `component={View}`，或用 `component={false}` 不渲染容器。
- **输入**：用 `trigger` 指定组件的变更回调，用 `validateTrigger` 指定触发校验的回调，如 `onChangeText`。
- **提交**：没有原生的提交事件，调用 `form.submit()`。
- **依赖**：`useSelector` 和 `useFieldState` 引用了 `react-dom`，因此仍需安装它。

```tsx
import { Field, Form, useForm } from '@skyroc/form';
import { Button, TextInput, View } from 'react-native';

const Login = () => {
  const [form] = useForm<{ email: string }>();

  return (
    <Form
      component={View}
      form={form}
      initialValues={{ email: '' }}
      validateTrigger="onChangeText"
      onFinish={values => console.log(values)}
    >
      <Field
        name="email"
        rules={[{ required: true, type: 'email' }]}
        trigger="onChangeText"
      >
        <TextInput />
      </Field>
      <Button
        title="登录"
        onPress={() => form.submit()}
      />
    </Form>
  );
};
```

## 校验

### 规则

```tsx
import type { Rule } from '@skyroc/form';

const usernameRules: Rule[] = [
  { required: true, whitespace: true },
  { maxLength: 20, minLength: 3, pattern: /^\w+$/ },
  { message: '名字长一些更容易被找到', minLength: 6, warningOnly: true }
];

const ageRules: Rule[] = [{ max: 120, min: 18, type: 'integer' }];

const confirmRules: Rule[] = [
  { validator: (_rule, value, values) => (value === values.password ? undefined : '两次密码不一致') }
];
```

规则的 `type` 默认为 `'string'`，它决定哪些约束生效：

| `type`                                              | 可用约束                                   |
| --------------------------------------------------- | ------------------------------------------ |
| `string`                                            | `minLength`、`maxLength`、`len`、`pattern` |
| `number`                                            | `min`、`max`、`len`（等于该值）            |
| `integer`                                           | `min`、`max`                               |
| `date`                                              | `min`、`max`                               |
| `enum`                                              | `enum`（允许的值列表）                     |
| `email`、`url`、`hex`、`float`、`boolean`、`regexp` | 只检查格式或类型                           |

不属于该类型的约束会被忽略：没有 `type: 'number'` 时 `{ min: 18 }` 不起作用，`{ type: 'email', minLength: 6 }` 也不会检查长度。需要同时检查时，拆成多条规则。

以下选项适用于所有类型：

| 选项              | 说明                                                                       |
| ----------------- | -------------------------------------------------------------------------- |
| `required`        | 不允许 `null`、`undefined`、`''` 和 `[]`                                   |
| `whitespace`      | 与 `required` 一起使用，同时不允许只含空白字符的字符串                     |
| `validator`       | `(rule, value, values) => string \| undefined`，可异步，返回的字符串即错误 |
| `message`         | 替换错误文案，包括 `validator` 返回的文案                                  |
| `warningOnly`     | 只产生警告，不阻止提交                                                     |
| `transform`       | 转换值，仅用于本次检查                                                     |
| `skipIfEmpty`     | 非必填的空值默认跳过该规则，包括 `validator`。设为 `false` 则照常检查      |
| `validateTrigger` | 只在指定事件时执行该规则，如 `'onBlur'`。提交时始终执行                    |
| `debounceMs`      | 校验前的延迟，默认 160 毫秒。多条规则取最小值                              |

要让 `onBlur` 规则在失焦时执行，`Field` 或 `Form` 的 `validateTrigger` 也必须包含该事件。

### 文案

```tsx
import { Form } from '@skyroc/form';

const Localized = () => (
  <Form
    validateMessages={{
      required: '请填写此项',
      string: { minLength: '至少输入 ${minLength} 个字符' }
    }}
  />
);
```

模板支持 `${min}`、`${max}`、`${minLength}`、`${maxLength}`、`${len}` 和 `${value}`。规则自身的 `message` 会原样显示，不替换占位符。

### Schema 校验

```tsx
import { Field, Form } from '@skyroc/form';
import { z } from 'zod';

const schema = z.object({
  username: z.string().min(3, '至少 3 个字符')
});

const Profile = () => (
  <Form
    initialValues={{ username: '' }}
    schema={schema}
    onFinish={values => console.log(values)}
  >
    <Field name="username">
      <input />
    </Field>
  </Form>
);
```

`schema` 也可以是异步函数：接收表单值，返回 `{ message, path }[]`，其中 `path` 是字符串数组。

- 使用 schema 后，字段事件**只执行 schema**，提交时才会同时执行 `rules` 和 schema。
- `onFinish` 收到的是表单值，不是 schema 的输出，因此 Zod 的 transform 和默认值不会生效。
- `validateField` 和 `validateFields` 只执行 schema，返回所请求的字段是否通过。

### 服务端错误

```tsx
import { Field, Form, useForm } from '@skyroc/form';

const SignUp = () => {
  const [form] = useForm<{ email: string }>();

  return (
    <Form
      form={form}
      onFinish={async values => {
        const response = await fetch('/api/signup', { body: JSON.stringify(values), method: 'POST' });

        if (response.status === 409) form.setFieldError('email', ['该邮箱已注册']);
      }}
    >
      <Field name="email">
        <input />
      </Field>
    </Form>
  );
};
```

错误会保留到该字段下一次校验。传 `[]` 可以清除，需要一次设置多个字段时用 `setFieldsError`。

## 提交

- `onFinish` 返回的 Promise 结束前，`isSubmitting` 一直为 `true`，期间的重复提交会被忽略。
- 禁用和隐藏的字段（`form.setDisabled`、`form.setHidden`）不会出现在 `onFinish` 的值里，但**仍会校验**，因此隐藏的必填字段会阻止提交。
- `onFinish` 抛出的错误不会被捕获，请在函数内部处理请求失败。
- 已卸载的字段不参与校验，即使 `preserve` 保留了它的值。
- 校验期间重置整个表单或卸载表单会取消本次提交，`onFinish` 和 `onFinishFailed` 都不会调用。

## Hooks

除 `useForm` 外，所有 Hook 都使用外层的 `Form`，或你传入的实例。在渲染 `Form` 的那个组件里调用时，必须传入实例。

| Hook                                    | 返回值                                                              |
| --------------------------------------- | ------------------------------------------------------------------- |
| `useForm<Values>()`                     | `[form]`，引用稳定的实例                                            |
| `useWatch(name, { form })`              | 字段的实时值，传字段名数组则返回值对象                              |
| `useWatch(form)` / `useWatch()`         | 全部值                                                              |
| `useFieldError(name, { form })`         | `string[]`，传字段名数组则返回错误对象                              |
| `useFieldState(name, { form })`         | `{ value, errors, warnings, touched, validating, validated, name }` |
| `useFormState(selector, { form })`      | 从表单状态中选取的值                                                |
| `useSelector(selector, { deps, form })` | 由字段派生的值                                                      |
| `useEffectField(deps, effect, form)`    | 无。依赖变化时执行 `effect(get, values)`，挂载时不执行              |
| `useArrayField(name, form)`             | `List` 的操作方法，用于在列表外部操作                               |
| `useUndoRedo(form)`                     | `{ undo, redo, canUndo, canRedo }`                                  |
| `useFieldContext()`                     | 外层 `Form` 的实例，不在 `Form` 内时为 `null`                       |

```tsx
import { Field, Form, useEffectField, useForm, useSelector, useWatch } from '@skyroc/form';

interface AddressValues {
  city: string;
  country: string;
}

const Address = () => {
  const [form] = useForm<AddressValues>();
  const country = useWatch('country', { form });
  const complete = useSelector(get => Boolean(get('country') && get('city')), { deps: ['country', 'city'], form });

  useEffectField(['country'], () => form.setFieldValue('city', ''), form);

  return (
    <Form form={form}>
      <Field name="country">
        <input />
      </Field>
      {country && (
        <Field name="city">
          <input />
        </Field>
      )}
      {complete && <p>地址已填写完整</p>}
    </Form>
  );
};
```

- **`useSelector`**：始终传 `deps`，否则单个字段变化时不会更新。需要响应嵌套路径时加 `includeChildren: true`；selector 每次返回新对象时传 `eq`。
- **`useFieldState`**：状态变化时重新渲染，值变化时不会。用 `mask: { value: true, errors: true }` 指定要关注的内容。
- **`useFormState`**：只在 `isSubmitting` 变化时收到通知，不要用它实时获取 `isDirty` 或 `isValid`。
- **字段名数组**：`useWatch` 返回嵌套的值（`{ user: { name } }`），`useFieldError` 以完整路径为 key（`{ 'user.name': [] }`）。

### 自定义 Hook

自定义 Hook 的核心是 `form.subscribeField`：它精确订阅字段变化，本身不触发重新渲染，由你决定何时更新界面。`useWatch`、`useFieldState`、`useSelector` 等内置 Hook 的字段订阅也基于它。配合实例的读写、校验和提交方法，联动、草稿、权限、埋点、分步表单等业务逻辑，都可以封装成自己的 Hook，在不同表单间复用，无需修改库本身。

```tsx
import type { FormInstance } from '@skyroc/form';
import { ChangeTag, useFieldContext } from '@skyroc/form';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

interface SignUpValues {
  email: string;
  password: string;
}

// 状态变化时重新渲染；在 Form 内部可以不传 form
export const useEmailTouched = (form?: FormInstance<SignUpValues>) => {
  const contextForm = useFieldContext<SignUpValues>();
  const target = form ?? contextForm;

  if (!target) throw new Error('请在 Form 内使用，或传入 form');

  const subscribe = useCallback(
    (notify: () => void) => target.subscribeField('email', notify, { mask: ChangeTag.Touched }),
    [target]
  );
  const getTouched = () => target.getFieldTouched('email');

  return useSyncExternalStore(subscribe, getTouched, getTouched);
};

// 只执行副作用，不重新渲染
export const useValuesChange = (form: FormInstance<SignUpValues>, onChange: (values: SignUpValues) => void) => {
  useEffect(
    () =>
      form.subscribeField(undefined, (_value, _name, values) => onChange(values), {
        includeChildren: true,
        mask: ChangeTag.Value
      }),
    [form, onChange]
  );
};
```

`subscribeField(name, callback, options)` 返回取消订阅函数：

- **`name`**：字段路径或路径数组。监听整个表单时传 `undefined`，并设置 `includeChildren: true`。
- **`callback`**：`(value, name, values, mask) => void`，同一轮同步代码中的多次变化会合并通知。监听整个表单时，从 `values` 取值。
- **`mask`**：关注的变化类型，默认全部。用 `|` 组合，如 `ChangeTag.Value | ChangeTag.Errors`。
- **`includeChildren`**：同时响应嵌套路径的变化。
- **`notifyCurrent`**：订阅后立即用当前值通知一次（异步）。

不需要直接订阅时，也可以组合内置 Hook：

```tsx
import type { FormInstance } from '@skyroc/form';
import { useFieldError, useFormState, useWatch } from '@skyroc/form';

interface SignUpValues {
  email: string;
  password: string;
}

// 把一个字段需要的状态和操作收拢到一起
export const useEmailField = (form: FormInstance<SignUpValues>) => {
  const value = useWatch('email', { form });
  const errors = useFieldError('email', { form });
  const submitting = useFormState(state => state.isSubmitting, { form });

  return {
    disabled: submitting,
    error: errors[0],
    setValue: (next: string) => form.setFieldValue('email', next),
    value
  };
};
```

`useFieldContext()` 返回外层 `Form` 的实例，不在 `Form` 内时返回 `null`。像 `useEmailTouched` 那样把 `form` 设为可选参数并以它兜底，用法就和内置 Hook 一致：在 `Form` 内部直接调用，在外部传入实例。需要拦截赋值、重置或校验时，用[中间件](#中间件)。

## 表单实例

| 分组 | 方法                                                                                                                |
| ---- | ------------------------------------------------------------------------------------------------------------------- |
| 值   | `getFieldValue`、`getFieldsValue`、`setFieldValue`、`setFieldsValue`、`arrayOp(name)`                               |
| 错误 | `getFieldError`、`getFieldsError`、`getFieldWarning`、`getFieldsWarning`、`setFieldError`、`setFieldsError`         |
| 状态 | `getField`、`getFields`、`getFormState`，以及 `getField(s)Touched`、`getField(s)Validated`、`getField(s)Validating` |
| 显示 | `setDisabled`、`isDisabled`、`setHidden`、`isHidden`                                                                |
| 操作 | `validateField`、`validateFields`、`resetFields`、`submit`、`use`                                                   |
| 订阅 | `subscribeField`，见[自定义 Hook](#自定义-hook)                                                                     |

`getFieldsValue(['info.age'])` 只返回指定字段，结构与表单值一样是嵌套的：`{ info: { age } }`。

`validateFields(names?, { dirty: true })` 只校验修改过的字段。`mode` 选项决定同一字段的规则如何执行：`parallelAll`（默认）收集全部错误，`parallelFirst` 只保留最先得到的错误，`serial` 按顺序执行并在第一个错误处停止。`resetFields(names?)` 重置指定字段，不传则重置整个表单。

`getFormState()` 返回一份快照，包含 `isDirty`、`isValid`、`isValidating`、`isSubmitting`、`isSubmitted`、`isSubmitSuccessful`、`submitCount`、`values`、`errors` 以及各字段的状态映射。

### 中间件

中间件可以拦截通过实例发起的赋值、重置、列表操作和校验。`submit()` 本身不经过中间件。

```tsx
import { Form, useForm } from '@skyroc/form';
import { useEffect } from 'react';

const Logged = () => {
  const [form] = useForm();

  useEffect(
    () =>
      form.use(({ getState }) => next => action => {
        const result = next(action);
        console.log(action.type, getState());
        return result;
      }),
    [form]
  );

  return <Form form={form} />;
};
```

务必返回 `next` 的结果，校验的 Promise 由它带回。`form.use` 返回移除该中间件的函数，上面的 effect 用它来清理。

## 许可证

MIT
