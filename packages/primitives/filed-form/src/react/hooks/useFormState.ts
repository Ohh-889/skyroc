'use client';

/**
 * Hook for subscribing to form-level state such as `isSubmitting`. Re-renders only when the selected value changes, so
 * the selector should return a primitive or a stable reference.
 *
 * 订阅 `isSubmitting` 等表单级状态。仅在选中的值变化时重新渲染，因此 selector 应返回原始值或稳定引用。
 */

import { useSyncExternalStore } from 'react';

import type { FormInstance, FormState, InternalFormInstance } from './FieldContext';
import { useFieldContext } from './FieldContext';

/** Options for useFormState hook */
type UseFormStateOpts<Values = any> = {
  /** Optional form instance, uses context form if not provided / 可选的表单实例，默认使用上下文中的表单 */
  form?: FormInstance<Values>;
};

/**
 * Selects a value from the form-level state and re-renders when it changes. Currently notifies on `isSubmitting`
 * changes, which covers async `onFinish` handlers.
 *
 * 从表单级状态中选取一个值，变化时重新渲染。目前只在 `isSubmitting` 变化时通知，已覆盖异步 `onFinish` 的场景。
 *
 * @example
 *   ```tsx
 *   function SubmitButton() {
 *     const submitting = useFormState(state => state.isSubmitting);
 *
 *     return (
 *       <button
 *         disabled={submitting}
 *         type="submit"
 *       >
 *         {submitting ? 'Saving…' : 'Save'}
 *       </button>
 *     );
 *   }
 *   ```;
 */
export function useFormState<Values = any, R = unknown>(
  selector: (state: FormState<Values>) => R,
  opts?: UseFormStateOpts<Values>
): R {
  const ctxForm = useFieldContext<Values>();
  const form = opts?.form ?? ctxForm;

  if (!form) {
    throw new Error('Can not find FormContext. Please make sure you wrap Field under Form or provide a form instance.');
  }

  const { subscribeFormState } = (form as unknown as InternalFormInstance<Values>).getInternalHooks();

  const getSnapshot = () => selector(form.getFormState() as FormState<Values>);

  return useSyncExternalStore(subscribeFormState, getSnapshot, getSnapshot);
}
