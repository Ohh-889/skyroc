# @skyroc/form

## 1.0.0

### Major Changes

- 0d68da8: Form 1.0 lets you subscribe to individual fields, display server errors next to the relevant inputs, and track a submission through validation and saving. It also fixes stale values and errors in nested fields, dynamic lists, and overlapping validation runs.

#### Upgrading from 0.1.0

- **React 19.** Upgrade both `react` and `react-dom` to `^19.0.0`. React Native projects still need `react-dom` installed.
- **Nested values.** `getFieldsValue(['user.name'])` and `useWatch(['user.name'])` now return nested objects. Change `result['user.name']` to `result.user.name`. For `useFieldError(['user.name'])`, keep reading `errors['user.name']`.
- **Single-field hooks.** Passing an array to `useWatch` or `useFieldState` always returns an object, even for one field. Pass `'age'` instead of `['age']` to read the value or field state directly.
- **Unmounted fields.** `Field`, `ComputedField`, and `List` inherit the form’s `preserve` setting, which defaults to `true`. If the form sets `preserve={false}`, set `preserve` on fields that should keep their values between steps.
- **List indices.** List operations ignore negative, fractional, and invalid row indices. Replace `remove(-1)` with `remove(fields.length - 1)` to remove the last row. Use `insert(fields.length, item)` to append. Integer insertion indices beyond the end also append.

#### New APIs and behavior

- **Submission state.** Track progress with `useFormState(state => state.isSubmitting, { form })`. Return or await the save promise in `onFinish` so the form ignores duplicate submissions through validation and saving. You can retry after a failed request. This hook currently receives notifications only when `isSubmitting` changes.
- **Server errors.** Use `form.setFieldError('email', ['Email already registered'])` for one field or `form.setFieldsError` for several. Omitted fields keep their errors. Pass `[]` to clear a field’s errors. The next validation of that field replaces them.
- **Field subscriptions.** Use `form.subscribeField` to watch one or more fields. Combine flags such as `ChangeTag.Value | ChangeTag.Errors` to filter events and set `includeChildren: true` to watch nested paths. The returned function unsubscribes the listener.
- **Middleware cleanup.** `form.use(middleware)` returns a cleanup function you can return from `useEffect` to prevent duplicate registrations. Middleware must return the result of `next(action)` so callers receive the validation result.

#### Validation and reset

- Submitting during debounced validation no longer hangs. Async validators no longer block notifications for other fields, and thrown errors no longer leave validation pending. `validateTrigger={false}` turns off event-driven validation while still allowing manual validation and submission.
- With a schema, `validateField` and `validateFields` return a boolean indicating success. Targeted validation updates only the requested fields and clears their previous errors on success. Unmounted fields skip their own rules, though the form schema can still validate preserved values.
- Resetting a field prevents earlier async checks from restoring old errors. Resetting the entire form or unmounting it during validation skips both submission callbacks. Your application remains responsible for canceling any save request already in flight.

#### Dynamic lists, field updates, and types

- Moving or swapping rows keeps each row’s errors, warnings, interaction state, visibility, disabled state, and rules together. Nested lists, computed fields, and subscriptions follow the new paths. Pending validation results cannot leak into a different row.
- Changes to list values update `dirty` and `touched` and trigger `onValuesChange` and `onFieldsChange`. Fixed duplicate history entries in Strict Mode, invalid operations entering the undo history, and undoing an append removing the wrong row.
- Updating a parent path notifies affected child fields. `setFieldsValue` treats strings and class instances as whole values. Submission preserves class instances and `undefined` entries in arrays.
- `ComputedField` refreshes when visibility changes, recomputes on reset, and forwards `id` and `aria-*` to the control. Whole-form watchers now read current values under React Compiler, and callbacks see the latest render state.
- TypeScript infers form values from the `form` instance, so partial `initialValues` no longer narrow the submission type. The `ref` type follows the element or component rendered by `component`. Both language editions of the docs now include React Native and custom hook examples.

## 0.1.0

### Minor Changes

- 2146047: Updated dependencies. `ComputedField` now uses `useState` to update its value without forcing a render, so child components compiled with React Compiler receive the latest value.
