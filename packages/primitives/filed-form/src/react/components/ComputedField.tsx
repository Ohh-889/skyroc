'use client';

/**
 * ComputedField component for reactive computed form fields Automatically recalculates its value based on dependencies
 * and renders as read-only
 */

import { Slot } from '@radix-ui/react-slot';
import type { AllPathsKeys } from '@skyroc/utils/type';
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import type { StoreValue } from '../../form-core/types';
import type { Rule } from '../../form-core/validation';
import { useFieldContext } from '../hooks/FieldContext';
import type { InternalFormInstance } from '../hooks/FieldContext';

export type ComputedFieldProps<Values, T extends AllPathsKeys<Values> = AllPathsKeys<Values>> = {
  /** Child element to render with computed value */
  children?: ReactElement;
  /** Function to compute the field value based on dependencies */
  compute: (get: (n: T) => StoreValue, all: Values) => StoreValue;
  /** Array of field names that this computed field depends on */
  deps: T[];
  /** Name/path of this computed field */
  name: T;
  /**
   * Whether to preserve field value after component unmount, defaults to the form's `preserve` / 卸载后是否保留值，默认跟随表单的
   * `preserve`
   */
  preserve?: boolean;
  /** Validation rules for the computed field */
  rules?: Rule[];
  /** Name of the prop to pass the computed value to child component */
  valuePropName?: string;
} & Record<string, any>;

/**
 * ComputedField component that creates a reactive computed field The field automatically recalculates when its
 * dependencies change and renders as a read-only field
 *
 * @example
 *   ```tsx
 *   // Example: Calculate total price based on quantity and unit price
 *   <Form>
 *     <Field name="quantity">
 *       <Input />
 *     </Field>
 *     <Field name="unitPrice">
 *       <Input />
 *     </Field>
 *
 *     <ComputedField
 *       name="totalPrice"
 *       deps={['quantity', 'unitPrice']}
 *       compute={get => {
 *         const quantity = get('quantity') || 0;
 *         const unitPrice = get('unitPrice') || 0;
 *         return quantity * unitPrice;
 *       }}
 *     >
 *       <Input placeholder="Total Price (calculated)" />
 *     </ComputedField>
 *   </Form>;
 *   ```;
 */
function ComputedField<Values = any>({
  children,
  compute,
  deps,
  name,
  preserve,
  rules,
  valuePropName = 'value',
  ...rest
}: ComputedFieldProps<Values>) {
  // Get form context to access form methods
  const fieldContext = useFieldContext<Values>();

  // Extract form instance methods
  const { getFieldsValue, getFieldValue, getInternalHooks, isHidden, setFieldValue } =
    fieldContext as unknown as InternalFormInstance<Values>;

  // Keep the computed value in state instead of reading it with getFieldValue during render.
  //
  // React Compiler would memoize such a read entirely: the cache key of `getFieldValue(name)` is (getFieldValue, name).
  // The former is a bound arrow on the store instance and the latter a constant string, so neither ever changes and value
  // is frozen at the result of the first render. Same value → same slotProps → same returned element → React bails out,
  // the child never renders, and the field never shows the computed result.
  //
  // 计算值放在 state 里，而不是在渲染期调 getFieldValue 现读。
  //
  // 现读的写法在 React Compiler 下会被整个记忆化掉：`getFieldValue(name)` 的缓存键是
  // (getFieldValue, name)，前者是 store 实例上的 bound arrow、后者是常量字符串，两个都永远不变，
  // 于是 value 被冻在首次渲染的结果上。value 不动 → slotProps 不动 → 返回的 element 引用不动 →
  // React 直接 bailout，子组件根本不进 render，字段永远显示不出计算结果。
  const [value, setValue] = useState(() => getFieldValue(name));

  // The hidden flag is state as well: hiding does not change value, so updating only value would not re-render
  // 隐藏状态同样放进 state：隐藏时 value 不变，只更新 value 不会触发重新渲染
  const [fieldIsHidden, setFieldIsHidden] = useState(() => isHidden(name));

  // Get internal hooks for field registration and rule setting
  const { registerComputed, registerField, setFieldRules } = getInternalHooks();

  useEffect(() => {
    // Register this field as a computed field with its dependencies
    const unregister = registerComputed(name, deps, compute);

    // Register field entity to receive value change notifications
    // This ensures the component re-renders when the computed value changes
    const unsub = registerField({
      changeValue: () => {
        setValue(getFieldValue(name));
        setFieldIsHidden(isHidden(name));
      },
      initialValue: getFieldValue(name),
      name,
      preserve
    });

    // Catch up on a hidden change that may have happened between the first render and the registration
    // 补上首次渲染到注册完成之间可能发生的隐藏变更
    setFieldIsHidden(isHidden(name));

    // Set validation rules if provided
    if (rules) setFieldRules(name, rules);

    // Registration only wires up the dependency graph - the compute function runs on the next
    // dependency change. Without this first pass the field stays empty until a dependency is
    // edited, which is most visible when the deps come from `initialValues`.
    setFieldValue(
      name,
      compute(dep => getFieldValue(dep), getFieldsValue() as Values)
    );
    setValue(getFieldValue(name));

    // Cleanup: unregister computed field and field entity
    return () => {
      unregister();
      unsub();
    };
    // The names change when the row of a list moves
    // 列表行移动时这些名称会改变
  }, [name, deps.join('|')]);

  // Prepare props to pass to child component
  const slotProps = {
    // id, aria-* and other props for the control
    // 传给控件的 id、aria-* 等属性
    ...rest,
    // Computed fields are always read-only
    disabled: true,
    readOnly: true,
    [valuePropName]: value ?? '' // Pass computed value using specified prop name
  };

  if (fieldIsHidden) return null;

  // Render child component with computed value and read-only state
  return <Slot {...slotProps}>{children}</Slot>;
}

export default ComputedField;
