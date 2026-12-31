# Forms

`Form` stores the values, `FormField` binds one control and renders its label, description and error. It is Skyroc's own form library, **not** react-hook-form: there is no `control`, `render` or `FormProvider`.

## Basic form

```tsx
import { Button, Checkbox, Form, FormField, Input, Select } from '@skyroc/web-ui';

interface Values {
  agree: boolean;
  email: string;
  role: string;
}

const initialValues: Values = { agree: false, email: '', role: '' };

interface InviteFormProps {
  /** Called with valid values. */
  onSubmit: (values: Values) => void;
}

export const InviteForm = (props: InviteFormProps) => {
  const { onSubmit } = props;

  return (
    <Form
      className="space-y-4"
      initialValues={initialValues}
      onFinish={values => onSubmit(values as Values)}
    >
      <FormField
        description="We send the invitation here."
        label="Email"
        name="email"
        rules={[
          { message: 'Enter an email address', required: true },
          { message: 'Enter a valid email address', type: 'email' }
        ]}
      >
        <Input />
      </FormField>

      <FormField
        label="Role"
        name="role"
        rules={[{ message: 'Choose a role', required: true }]}
        trigger="onValueChange"
      >
        <Select
          triggerProps={{ placeholder: 'Choose a role' }}
          items={[
            { label: 'Admin', value: 'admin' },
            { label: 'Member', value: 'member' }
          ]}
        />
      </FormField>

      <FormField
        label="Terms"
        name="agree"
        trigger="onCheckedChange"
        valuePropName="checked"
      >
        <Checkbox>I accept the terms</Checkbox>
      </FormField>

      <Button type="submit">Send invitation</Button>
    </Form>
  );
};
```

## How a control is bound

`FormField` passes `value` and `onChange` to its child. Change this for controls with other props:

| Control                                             | Props on `FormField`                                  |
| --------------------------------------------------- | ----------------------------------------------------- |
| `Input`, `Password`, `Textarea`                     | none                                                  |
| `Select`, `Combobox`, `RadioGroup`, `CheckboxGroup` | `trigger="onValueChange"`                             |
| `Switch`, `Checkbox`                                | `trigger="onCheckedChange"` `valuePropName="checked"` |

- The control must be the **direct and only child**. A wrapper `div` would receive the props instead.
- Do not use the `component` prop to name the control. It replaces the part that does the binding, so the value is never stored.
- `rules` are read when the field mounts. For rules that change, use a `validator`.
- With `valuePropName="checked"`, the label is not linked to the control. Give a `Switch` an `aria-label`, or a `Checkbox` its own text.
- An empty value reaches the control as `''`. Give array fields such as `CheckboxGroup` an array in `initialValues`.

## Rules

`required`, `type` (`'email'`, `'url'`, `'number'` and others), `minLength`, `maxLength`, `min`, `max`, `len`, `pattern`, `whitespace`, `enum`, `validator`. Add `message` to each, or `warningOnly` to warn without blocking.

A `validator` returns the error text, or nothing when the value is valid. It can be async.

```tsx
import { FormField, Password } from '@skyroc/web-ui';

export const ConfirmPassword = () => (
  <FormField
    label="Confirm password"
    name="confirm"
    rules={[{ validator: (_, value, values) => (value === values.password ? undefined : 'Passwords do not match') }]}
  >
    <Password />
  </FormField>
);
```

Instead of `rules`, `Form` accepts a `schema` from Zod or another Standard Schema library.

## Control the form

```tsx
import { Button, Form, FormField, Input, useForm } from '@skyroc/web-ui';

interface Profile {
  name: string;
}

export const ProfileForm = () => {
  const [form] = useForm<Profile>();

  return (
    <Form
      form={form}
      initialValues={{ name: '' }}
      onFinish={values => console.log(values)}
    >
      <FormField
        label="Name"
        name="name"
      >
        <Input />
      </FormField>

      <Button type="submit">Save</Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => form.resetFields()}
      >
        Reset
      </Button>
    </Form>
  );
};
```

`useForm` returns an **array**. Useful methods: `submit()`, `setFieldsValue()`, `getFieldsValue()`, `validateFields()`, `resetFields()`. Use `useWatch` to read a value while it changes, `FormList` for repeated fields and `FormComputedField` for derived ones.

For a form in a dialog, see [patterns.md](patterns.md).
