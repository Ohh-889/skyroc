# @skyroc/form

English | [简体中文](./README.zh.md)

Headless form state for React. It manages values, validation, dynamic lists and computed fields, and injects them into whatever input components you already use. It renders no UI of its own beyond an optional `<form>` element.

## ✨ Features

- 🎯 **Full TypeScript Support** - Built with TypeScript; field paths such as `user.email` or `list.0.id` are derived from your values type
- 📦 **Lightweight Design** - Minimal core, not tied to any UI library
- 🔄 **Reactive State Management** - Efficient form state subscription and update mechanism
- ✅ **Powerful Validation System** - Supports sync/async validation, built-in rules, and custom validators
- 🌍 **Cross-Platform by Design** - Core logic does not depend on the DOM, so the same API works on the web and in React Native. See [Cross-platform](#cross-platform)
- 🪝 **Endlessly Extensible with Custom Hooks** - `subscribeField`, the subscription the built-in hooks use, is open to you, so you can build any hook your scenario needs. See [Custom hooks](#custom-hooks)
- 🎨 **Flexible Component Design** - Supports polymorphic rendering and headless mode
- 📝 **Dynamic Array Fields** - Complete array field management (CRUD, sorting, etc.)
- 🔌 **Schema Validation Support** - Works with [Standard Schema](https://standardschema.dev) libraries such as Zod, Yup, Valibot and ArkType
- ⚡ **Performance Optimized** - Precise field subscriptions, so editing one field does not re-render the others
- 🧮 **Computed Fields and Effects** - Derive values from other fields, or run side effects when fields change
- 🔧 **Middleware System** - Supports extension and custom form behavior
- ↩️ **Undo/Redo** - Built-in undo/redo functionality

## Installation

```bash
pnpm add @skyroc/form
```

Requires React 19, with `react-dom`.

## Quick start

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
        rules={[{ required: true }, { message: 'Invalid email', type: 'email' }]}
      >
        <input placeholder="Email" />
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
        Sign in
      </button>
    </Form>
  );
};
```

`Field` does not render errors. Read them with `useFieldError` and display them however you like.

## Components

### Form

| Prop               | Default      | Description                                                                                |
| ------------------ | ------------ | ------------------------------------------------------------------------------------------ |
| `form`             | -            | Instance from `useForm`. Created internally when omitted                                   |
| `initialValues`    | -            | Initial values, also the target of a reset                                                 |
| `onFinish`         | -            | Called with the values once validation passes. May be async                                |
| `onFinishFailed`   | -            | Called with `{ errorFields, errorMap, firstErrorName, values, ... }`                       |
| `onValuesChange`   | -            | `(changedValues, allValues) => void`                                                       |
| `onFieldsChange`   | -            | `(changedFields, allFields) => void`, for value and validation state changes               |
| `schema`           | -            | Standard Schema object or validation function, see [Schema validation](#schema-validation) |
| `validateTrigger`  | `'onChange'` | Default event(s) that validate a field                                                     |
| `validateMessages` | -            | Overrides the default messages                                                             |
| `preserve`         | `true`       | Keeps the values of unmounted fields. A field can override it                              |
| `clearOnDestroy`   | `false`      | Clears the values when the form unmounts                                                   |
| `component`        | `'form'`     | Element or component to render. `false` renders no wrapper                                 |

Other props go to the rendered element. Native submit and reset events are handled only when `component` is `'form'`. Otherwise call `form.submit()` and `form.resetFields()` yourself.

`initialValues`, `schema` and `validateMessages` are read on the first render only. To load data later, call `form.setFieldsValue(data)`. The four callbacks always use the latest version.

### Field

`Field` takes a single child element and injects the value, the change handler and `disabled` into it.

| Prop                | Default      | Description                                                                              |
| ------------------- | ------------ | ---------------------------------------------------------------------------------------- |
| `name`              | Required     | Field path, such as `user.email`                                                         |
| `rules`             | -            | Validation rules, see [Rules](#rules)                                                    |
| `initialValue`      | -            | Used when the form has no initial value for this field                                   |
| `valuePropName`     | `'value'`    | Prop that receives the value, such as `checked`                                          |
| `trigger`           | `'onChange'` | Event prop that updates the value                                                        |
| `validateTrigger`   | From `Form`  | Event prop(s) that validate this field. `false` validates only on submit or manual calls |
| `getValueFromEvent` | -            | Reads the value from the event arguments                                                 |
| `getValueProps`     | -            | Converts the stored value to the **value** passed to the child (not a props object)      |
| `normalize`         | -            | `(value, prevValue, allValues) => value`, applied before storing                         |
| `preserve`          | From `Form`  | Keeps the value after the field unmounts                                                 |

By default the value comes from `event.target[valuePropName]`, from `event.target.checked` for checkboxes, or is the first argument itself when it is not an event.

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

    {/* DOM number inputs report strings, so convert them yourself */}
    <Field
      name="age"
      normalize={value => (value === '' ? undefined : Number(value))}
    >
      <input type="number" />
    </Field>
  </Form>
);
```

Things to know:

- Put your own `onChange` on the **child**, where it runs alongside the field's handler. On `Field` itself it replaces that handler and the value stops updating.
- `rules` are read when the field mounts or its `name` changes. For conditions that change, use a `validator`, which receives the current values.

### List

`List` renders an array field. Its render function receives items with stable keys, and the operations.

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
                Up
              </button>
              <button
                type="button"
                onClick={() => remove(index)}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => insert(fields.length, { name: '' })}
          >
            Add
          </button>
        </>
      )}
    </List>
  </Form>
);
```

| Operation              | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `insert(index, item)`  | Inserts an item. Use `fields.length` to append |
| `remove(index)`        | Removes an item                                |
| `move(from, to)`       | Moves an item                                  |
| `swap(i, j)`           | Swaps two items                                |
| `replace(index, item)` | Replaces an item                               |

- Operations take the numeric **index**, not `field.name`.
- Invalid indexes are ignored. `insert` past the end appends.
- They do nothing unless the value is already an array, so give the list an initial value, even if it is `[]`.
- Errors, touched state and other field state follow the items when they move.
- `List` also accepts `initialValue` and `preserve`.

### ComputedField

A read-only field whose value is derived from other fields. The result is stored in the form and submitted with it.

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

`deps` match exact paths. Depending on `items` reacts to list operations, but not to an edit of `items.0.price`. `ComputedField` also accepts `rules`, `valuePropName` and `preserve`.

## Cross-platform

State, validation and subscriptions never touch the DOM, and `Field` only injects props into its child, so you decide which components to render. In React Native:

- **Container**: `Form` renders a `<form>` by default. Use `component={View}`, or `component={false}` for no container.
- **Input**: set `trigger` to the component's change callback and `validateTrigger` to the callback that should validate, such as `onChangeText`.
- **Submitting**: there is no native submit event, so call `form.submit()`.
- **Dependency**: `useSelector` and `useFieldState` import `react-dom`, so it still has to be installed.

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
        title="Log in"
        onPress={() => form.submit()}
      />
    </Form>
  );
};
```

## Validation

### Rules

```tsx
import type { Rule } from '@skyroc/form';

const usernameRules: Rule[] = [
  { required: true, whitespace: true },
  { maxLength: 20, minLength: 3, pattern: /^\w+$/ },
  { message: 'Longer names are easier to find', minLength: 6, warningOnly: true }
];

const ageRules: Rule[] = [{ max: 120, min: 18, type: 'integer' }];

const confirmRules: Rule[] = [
  { validator: (_rule, value, values) => (value === values.password ? undefined : 'Passwords do not match') }
];
```

A rule's `type` defaults to `'string'` and decides which constraints apply:

| `type`                                              | Constraints                                |
| --------------------------------------------------- | ------------------------------------------ |
| `string`                                            | `minLength`, `maxLength`, `len`, `pattern` |
| `number`                                            | `min`, `max`, `len` (exact value)          |
| `integer`                                           | `min`, `max`                               |
| `date`                                              | `min`, `max`                               |
| `enum`                                              | `enum` (list of allowed values)            |
| `email`, `url`, `hex`, `float`, `boolean`, `regexp` | Format or type only                        |

Constraints of another type are ignored: `{ min: 18 }` does nothing without `type: 'number'`, and `{ type: 'email', minLength: 6 }` does not check the length. Use separate rules to combine them.

These options work with every type:

| Option            | Description                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `required`        | Rejects `null`, `undefined`, `''` and `[]`                                                    |
| `whitespace`      | Together with `required`, also rejects strings that are only whitespace                       |
| `validator`       | `(rule, value, values) => string \| undefined`, sync or async. A returned string is the error |
| `message`         | Replaces the message, including one returned by `validator`                                   |
| `warningOnly`     | Reports a warning, which does not block submitting                                            |
| `transform`       | Converts the value for this check only                                                        |
| `skipIfEmpty`     | Empty optional values skip the rule, `validator` included. Set `false` to check them          |
| `validateTrigger` | Runs the rule only for these events, such as `'onBlur'`. It always runs on submit             |
| `debounceMs`      | Delay before validating, 160 ms by default. The smallest value among the rules is used        |

For an `onBlur` rule to run on blur, the event must also be in the `validateTrigger` of `Field` or `Form`.

### Messages

```tsx
import { Form } from '@skyroc/form';

const Localized = () => (
  <Form
    validateMessages={{
      required: 'Please fill in this field',
      string: { minLength: 'Enter at least ${minLength} characters' }
    }}
  />
);
```

Templates accept `${min}`, `${max}`, `${minLength}`, `${maxLength}`, `${len}` and `${value}`. Text in a rule's own `message` is used as is.

### Schema validation

```tsx
import { Field, Form } from '@skyroc/form';
import { z } from 'zod';

const schema = z.object({
  username: z.string().min(3, 'At least 3 characters')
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

`schema` also accepts an async function that receives the values and resolves to `{ message, path }[]`, where `path` is an array of strings.

- With a schema, field events run the **schema only**. Submitting runs both `rules` and the schema.
- `onFinish` receives the form values, not the schema output, so Zod transforms and defaults are not applied.
- `validateField` and `validateFields` run the schema only, and resolve to whether the requested fields passed.

### Server errors

```tsx
import { Field, Form, useForm } from '@skyroc/form';

const SignUp = () => {
  const [form] = useForm<{ email: string }>();

  return (
    <Form
      form={form}
      onFinish={async values => {
        const response = await fetch('/api/signup', { body: JSON.stringify(values), method: 'POST' });

        if (response.status === 409) form.setFieldError('email', ['Already registered']);
      }}
    >
      <Field name="email">
        <input />
      </Field>
    </Form>
  );
};
```

The error stays until the field is next validated. Pass `[]` to clear it, or use `setFieldsError` to set several fields at once.

## Submitting

- `isSubmitting` stays `true` until the promise returned by `onFinish` settles. Further submits are ignored meanwhile.
- Disabled and hidden fields (`form.setDisabled`, `form.setHidden`) are left out of the values passed to `onFinish`. They are **still validated**, so a hidden required field blocks submitting.
- Errors thrown by `onFinish` are not caught. Handle request failures inside it.
- Unmounted fields are not validated, even when `preserve` keeps their value.
- Resetting the whole form or unmounting it during validation cancels the submit. Neither `onFinish` nor `onFinishFailed` is called.

## Hooks

All hooks except `useForm` use the surrounding `Form`, or the instance you pass in. Pass the instance when calling them in the component that renders the `Form`.

| Hook                                    | Returns                                                                     |
| --------------------------------------- | --------------------------------------------------------------------------- |
| `useForm<Values>()`                     | `[form]`, a stable instance                                                 |
| `useWatch(name, { form })`              | Live value of a field, or an object of values for an array of names         |
| `useWatch(form)` / `useWatch()`         | All values                                                                  |
| `useFieldError(name, { form })`         | `string[]`, or an object of errors for an array of names                    |
| `useFieldState(name, { form })`         | `{ value, errors, warnings, touched, validating, validated, name }`         |
| `useFormState(selector, { form })`      | A value selected from the form state                                        |
| `useSelector(selector, { deps, form })` | A value derived from fields                                                 |
| `useEffectField(deps, effect, form)`    | Nothing. Runs `effect(get, values)` when a dependency changes, not on mount |
| `useArrayField(name, form)`             | The `List` operations, for use outside the list                             |
| `useUndoRedo(form)`                     | `{ undo, redo, canUndo, canRedo }`                                          |
| `useFieldContext()`                     | The instance of the enclosing `Form`, or `null`                             |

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
      {complete && <p>Address complete</p>}
    </Form>
  );
};
```

- **`useSelector`**: always pass `deps`. Without them it does not react to single-field changes. Add `includeChildren: true` to react to nested paths, and `eq` when the selector returns a new object each time.
- **`useFieldState`**: re-renders on state changes, not on value changes. Pass `mask: { value: true, errors: true }` to choose what to follow.
- **`useFormState`**: notified only when `isSubmitting` changes, so do not rely on it for live `isDirty` or `isValid`.
- **Arrays of names**: `useWatch` returns nested values (`{ user: { name } }`), while `useFieldError` uses the full path as the key (`{ 'user.name': [] }`).

### Custom hooks

Custom hooks are built on `form.subscribeField`. It subscribes to exactly the field changes you name and never re-renders by itself, so you decide when the UI updates. Built-in hooks such as `useWatch`, `useFieldState` and `useSelector` use it for their field subscriptions too. Together with the instance methods for reading, writing, validating and submitting, it covers any scenario: linked fields, drafts, permissions, analytics or multi-step flows can each become a hook of your own, reused across forms without changing the library.

```tsx
import type { FormInstance } from '@skyroc/form';
import { ChangeTag, useFieldContext } from '@skyroc/form';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

interface SignUpValues {
  email: string;
  password: string;
}

// Re-render when the state changes; form is optional inside Form
export const useEmailTouched = (form?: FormInstance<SignUpValues>) => {
  const contextForm = useFieldContext<SignUpValues>();
  const target = form ?? contextForm;

  if (!target) throw new Error('Use this hook inside Form, or pass form');

  const subscribe = useCallback(
    (notify: () => void) => target.subscribeField('email', notify, { mask: ChangeTag.Touched }),
    [target]
  );
  const getTouched = () => target.getFieldTouched('email');

  return useSyncExternalStore(subscribe, getTouched, getTouched);
};

// Run a side effect without re-rendering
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

`subscribeField(name, callback, options)` returns an unsubscribe function:

- **`name`**: a field path or an array of paths. For the whole form, pass `undefined` and set `includeChildren: true`.
- **`callback`**: `(value, name, values, mask) => void`. Changes made in the same synchronous run are batched. For the whole form, read from `values`.
- **`mask`**: the kinds of change to follow, all by default. Combine them with `|`, as in `ChangeTag.Value | ChangeTag.Errors`.
- **`includeChildren`**: also respond to changes in nested paths.
- **`notifyCurrent`**: notify once with the current value right after subscribing (asynchronously).

When you do not need to subscribe directly, combine the built-in hooks:

```tsx
import type { FormInstance } from '@skyroc/form';
import { useFieldError, useFormState, useWatch } from '@skyroc/form';

interface SignUpValues {
  email: string;
  password: string;
}

// Gather the state and actions one field needs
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

`useFieldContext()` returns the instance of the enclosing `Form`, or `null` outside one. Make `form` optional and fall back to it, as `useEmailTouched` does, and your hook works like the built-in ones: call it directly inside `Form`, or pass an instance outside. To intercept value changes, resets or validation, use [middleware](#middleware).

## Form instance

| Group     | Methods                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| Values    | `getFieldValue`, `getFieldsValue`, `setFieldValue`, `setFieldsValue`, `arrayOp(name)`                              |
| Errors    | `getFieldError`, `getFieldsError`, `getFieldWarning`, `getFieldsWarning`, `setFieldError`, `setFieldsError`        |
| State     | `getField`, `getFields`, `getFormState`, and `getField(s)Touched`, `getField(s)Validated`, `getField(s)Validating` |
| Display   | `setDisabled`, `isDisabled`, `setHidden`, `isHidden`                                                               |
| Actions   | `validateField`, `validateFields`, `resetFields`, `submit`, `use`                                                  |
| Subscribe | `subscribeField`, see [Custom hooks](#custom-hooks)                                                                |

`getFieldsValue(['info.age'])` returns only those fields, nested like the form values: `{ info: { age } }`.

`validateFields(names?, { dirty: true })` checks only modified fields. Its `mode` option sets how the rules of a field run: `parallelAll` (default) collects every error, `parallelFirst` keeps the first error to arrive, and `serial` runs them in order and stops at the first error. `resetFields(names?)` resets the given fields, or the whole form.

`getFormState()` returns a snapshot with `isDirty`, `isValid`, `isValidating`, `isSubmitting`, `isSubmitted`, `isSubmitSuccessful`, `submitCount`, `values`, `errors` and the per-field maps.

### Middleware

Middleware sees value changes, resets, list operations and validation requested through the instance. `submit()` itself does not pass through it.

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

Always return the result of `next`, which carries the validation promise. `form.use` returns a function that removes the middleware, which the effect above uses as its cleanup.

## License

MIT
