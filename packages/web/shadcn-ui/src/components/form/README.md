# Form

English | [简体中文](./README_zh.md)

Type-safe form state, validation and field layout. Built on `@skyroc/form`, and styled with `tailwind-variants`.

- **`Form`**: holds the values and handles submission.
- **`FormField`**: connects a control to a value, and shows its label, description and error message.
- **`FormComputedField`**: a read-only field calculated from other fields.
- **`FormList`**: a field that holds an array.
- **`useForm`**: creates a form instance, to read and change the form from code.

For a caption outside a form, use [`Label`](../label).

## Usage

Pass the control as the child of `FormField`. `name` is the path of the value, such as `email` or `address.city`.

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
      label="Email"
      name="email"
      rules={[{ required: true }, { type: 'email' }]}
    >
      <Input type="email" />
    </FormField>
    <FormField<LoginValues>
      description="At least 8 characters"
      label="Password"
      name="password"
      rules={[{ required: true }, { minLength: 8 }]}
    >
      <Input type="password" />
    </FormField>
    <Button type="submit">Sign in</Button>
  </Form>
);
```

### Other controls

By default the control receives `value` and reports changes through `onChange`. Set `valuePropName` and `trigger` for controls that use other names.

| Control              | `valuePropName` | `trigger`         |
| -------------------- | --------------- | ----------------- |
| `Input`, `Textarea`  | -               | -                 |
| `Select`             | -               | `onValueChange`   |
| `Switch`, `Checkbox` | `checked`       | `onCheckedChange` |

```tsx
<FormField
  label="Role"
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
  <Checkbox>I agree to the terms</Checkbox>
</FormField>
```

An input returns a string. Use `getValueFromEvent` to convert it.

```tsx
<FormField
  getValueFromEvent={event => Number(event.target.value)}
  label="Age"
  name="age"
  rules={[{ min: 18, type: 'number' }]}
>
  <Input type="number" />
</FormField>
```

### Validation

Fields are validated when they change, and all of them on submit. Set `validateTrigger` on `Form` or on a field to use another event, such as `onBlur`.

A `validator` returns a message when the value is not valid. It can be async, and receives all values as the third argument.

```tsx
<FormField
  label="Confirm password"
  name="confirm"
  rules={[
    { required: true },
    { validator: (_rule, value, values) => (value === values.password ? null : 'Passwords do not match') }
  ]}
>
  <Input type="password" />
</FormField>
```

Set `message` on a rule to change its text, or `validateMessages` on `Form` to change or translate the text of all rules.

```tsx
<Form validateMessages={{ required: 'Required', string: { minLength: 'At least ${minLength} characters' } }}>...</Form>
```

A schema from Zod, Valibot or another [Standard Schema](https://standardschema.dev/) library can replace the rules.

```tsx
const schema = z.object({ email: z.string().email() });

<Form
  schema={schema}
  onFinish={save}
>
  ...
</Form>;
```

### Form instance

```tsx
const [form] = useForm<ProfileValues>();

<Form form={form}>...</Form>;

form.setFieldsValue({ name: 'Ada' });
form.getFieldValue('name');
form.resetFields();
form.submit();
```

### Watching values

These hooks render the component again when a value changes. Inside `Form` they find the form themselves; elsewhere, pass `{ form }`.

```tsx
const country = useWatch('country', { form });

const total = useSelector(get => get('price') * get('quantity'), { deps: ['price', 'quantity'], form });
```

### Computed fields

`deps` lists the fields that `compute` reads.

```tsx
<FormComputedField
  compute={get => get('price') * get('quantity')}
  deps={['price', 'quantity']}
  label="Total"
  name="total"
>
  <Input />
</FormComputedField>
```

### Lists

`FormList` passes the items and the functions that change them. Use `field.key` as the key, and `field.name` as the start of the field names.

```tsx
<FormList name="users">
  {(fields, { insert, remove }) => (
    <>
      {fields.map((field, index) => (
        <div key={field.key}>
          <FormField
            label="Name"
            name={`${field.name}.name`}
          >
            <Input />
          </FormField>
          <Button
            type="button"
            onClick={() => remove(index)}
          >
            Remove
          </Button>
        </div>
      ))}
      <Button
        type="button"
        onClick={() => insert(fields.length, {})}
      >
        Add user
      </Button>
    </>
  )}
</FormList>
```

## API

### Form

Also accepts the attributes of the element it renders. `ref` points to that element.

| Prop               | Type                                                       | Default      | Description                                              |
| ------------------ | ---------------------------------------------------------- | ------------ | -------------------------------------------------------- |
| `form`             | `FormInstance<Values>`                                     | -            | Instance created with `useForm`                          |
| `initialValues`    | `DeepPartial<Values>`                                      | -            | Initial values, also used when resetting                 |
| `schema`           | `FormSchema<Values>`                                       | -            | Validation schema                                        |
| `validateTrigger`  | `string \| string[]`                                       | `'onChange'` | Events that validate a field                             |
| `validateMessages` | `ValidateMessages`                                         | -            | Error messages by rule                                   |
| `preserve`         | `boolean`                                                  | `true`       | Default of `preserve` for the fields                     |
| `clearOnDestroy`   | `boolean`                                                  | `false`      | Clear the values when the form unmounts                  |
| `component`        | `ElementType \| false`                                     | `'form'`     | Element to render, or `false` for none                   |
| `onFinish`         | `(values: Values) => void`                                 | -            | Called on submit when all fields are valid               |
| `onFinishFailed`   | `(errorInfo: ValidateErrorEntity<Values>) => void`         | -            | Called on submit when a field is not valid               |
| `onValuesChange`   | `(changedValues: Partial<Values>, values: Values) => void` | -            | Called when a value changes                              |
| `onFieldsChange`   | `(changedFields: Meta[], allFields: Meta[]) => void`       | -            | Called when the state of a field changes, such as errors |

### FormField

Other props are passed to the control.

| Prop                | Type                                                     | Default      | Description                                          |
| ------------------- | -------------------------------------------------------- | ------------ | ---------------------------------------------------- |
| `name`              | `AllPathsKeys<Values>`                                   | Required     | Path of the value                                    |
| `children`          | `ReactElement`                                           | -            | The control, a single element                        |
| `label`             | `ReactNode`                                              | -            | Label                                                |
| `description`       | `string`                                                 | -            | Text below the control                               |
| `rules`             | `Rule[]`                                                 | -            | Validation rules                                     |
| `initialValue`      | `any`                                                    | -            | Used when `initialValues` has no value for the field |
| `valuePropName`     | `string`                                                 | `'value'`    | Prop that receives the value                         |
| `trigger`           | `string`                                                 | `'onChange'` | Prop that reports changes                            |
| `validateTrigger`   | `string \| string[] \| false`                            | -            | Overrides `validateTrigger` of the form              |
| `getValueFromEvent` | `(...args: any[]) => any`                                | -            | Get the value from the arguments of `trigger`        |
| `getValueProps`     | `(value: any) => any`                                    | -            | Convert the value before it is passed to the control |
| `normalize`         | `(value: any, prevValue: any, allValues: Values) => any` | -            | Change the value before it is stored                 |
| `preserve`          | `boolean`                                                | `true`       | Keep the value when the field unmounts               |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`          | `'md'`       | Size of the label and spacing, not of the control    |
| `className`         | `ClassValue`                                             | -            | Class of the container                               |
| `classNames`        | `FormClassNames`                                         | -            | Classes of `label`, `description` and `message`      |

### FormComputedField

Also accepts `label`, `description`, `rules`, `valuePropName`, `preserve`, `size`, `className` and `classNames`, as `FormField` does.

| Prop      | Type                                               | Default  | Description                   |
| --------- | -------------------------------------------------- | -------- | ----------------------------- |
| `name`    | `AllPathsKeys<Values>`                             | Required | Path of the value             |
| `deps`    | `AllPathsKeys<Values>[]`                           | Required | Fields that trigger `compute` |
| `compute` | `(get: (name: string) => any, all: Values) => any` | Required | Returns the value             |

### FormList

| Prop           | Type                                | Default  | Description                                                                          |
| -------------- | ----------------------------------- | -------- | ------------------------------------------------------------------------------------ |
| `name`         | `ArrayKeys<Values>`                 | Required | Path of the array                                                                    |
| `children`     | `(fields, operations) => ReactNode` | Required | `operations` has `insert`, `remove`, `move`, `swap` and `replace`, which use indexes |
| `initialValue` | `any[]`                             | -        | Used when `initialValues` has no value for the list                                  |
| `preserve`     | `boolean`                           | `true`   | Keep the value when the list unmounts                                                |

### Layout parts

`FormItem`, `FormLabel`, `FormDescription` and `FormMessage` are the parts of `FormField`. With `FormControl`, which connects a control without any layout, they build a custom field.

### Rule

| Field                               | Type                                                 | Description                                                                                                    |
| ----------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `required`                          | `boolean`                                            | The value must not be empty                                                                                    |
| `whitespace`                        | `boolean`                                            | With `required`, reject text that has only spaces                                                              |
| `type`                              | `RuleType`                                           | `string` (default), `number`, `integer`, `float`, `boolean`, `date`, `email`, `url`, `hex`, `enum` or `regexp` |
| `minLength`, `maxLength`, `pattern` | `number`, `RegExp`                                   | For `string`                                                                                                   |
| `min`, `max`                        | `number \| Date \| string`                           | For `number`, `integer` and `date`                                                                             |
| `len`                               | `number`                                             | Exact length of a `string`, or exact `number`                                                                  |
| `enum`                              | `any[]`                                              | Allowed values for `enum`                                                                                      |
| `validator`                         | `(rule, value, values) => string \| null \| Promise` | Custom check that returns the error message                                                                    |
| `transform`                         | `(value: any) => any`                                | Convert the value before checking it                                                                           |
| `message`                           | `string`                                             | Error message                                                                                                  |
| `warningOnly`                       | `boolean`                                            | Record a warning that does not block submission                                                                |
| `debounceMs`                        | `number`                                             | Delay before validating, 160 by default                                                                        |
| `validateTrigger`                   | `string \| string[]`                                 | Only run the rule for these events                                                                             |

### FormInstance

| Method                                                   | Description                                        |
| -------------------------------------------------------- | -------------------------------------------------- |
| `getFieldValue(name)`, `getFieldsValue(names?)`          | Read values                                        |
| `setFieldValue(name, value)`, `setFieldsValue(values)`   | Change values                                      |
| `resetFields(names?)`                                    | Reset to the initial values                        |
| `validateField(name)`, `validateFields(names?)`          | Validate; resolves to whether the values are valid |
| `submit()`                                               | Validate, then call `onFinish` or `onFinishFailed` |
| `getFieldError(name)`, `getFieldsError(names?)`          | Read errors                                        |
| `getFieldWarning(name)`, `getFieldsWarning(names?)`      | Read warnings                                      |
| `getField(name)`, `getFields(names?)`, `getFormState()`  | Read the full state                                |
| `setDisabled(name, disabled)`, `setHidden(name, hidden)` | Disable or hide a field                            |
| `use(middleware)`                                        | Intercept the changes made to the form             |

### Hooks

| Hook                                 | Description                                                |
| ------------------------------------ | ---------------------------------------------------------- |
| `useForm()`                          | Returns `[form]`                                           |
| `useWatch(name, { form })`           | Values of one field, several, or all of them               |
| `useSelector(selector, options)`     | A value calculated from the form                           |
| `useFormState(selector, options)`    | Form-level state, such as `isSubmitting`                   |
| `useFieldState(name, options)`       | State of a field: errors, warnings, touched and validating |
| `useFieldError(name, options)`       | Error messages of a field                                  |
| `useEffectField(deps, effect, form)` | Runs `effect` when one of the fields changes               |
| `useArrayField(name, form)`          | The operations of `FormList`, outside of it                |
| `useUndoRedo(form)`                  | Returns `undo`, `redo`, `canUndo` and `canRedo`            |

## Accessibility

- `FormField` sets `id`, `aria-invalid` and `aria-describedby` on the control. A custom control must pass them on to its focusable element.
- The label is only connected to the control when `valuePropName` is `value`. For `Switch`, set an `aria-label`. For `Checkbox`, put the text in its `children`.
- Required fields have no mark. Add one to `label` yourself.

## Notes

- Pass the control as a child, not through `component`. `component` replaces the part that connects the field, so `component={Input}` shows an input that never reaches the form.
- Props set on the control itself override those from the field. Do not set `value`, `defaultValue`, `checked` or `id` on it.
- `rules` are read once, when the field mounts, so later changes are ignored. For a condition, use a `validator`, which receives the current values.
- `validateTrigger={false}` does not turn validation off; the trigger of the form is used. To validate only on submit, set an event that the control does not have, such as `validateTrigger="onSubmit"`.
- Warnings from `warningOnly` rules are not shown. Read them with `useFieldState`.
- `FormField` has an `error` prop in its types, but it is not shown. Use a `validator` for custom errors.
- Buttons inside a form submit it. Set `type="button"` on the others.
- `ConfigProvider` can set `className`, `classNames` and `size` for `FormField` and `FormComputedField` through `formField`.
