'use client';

/**
 * Hook for accessing form field validation errors Provides reactive access to field error states with multiple usage
 * patterns
 */

import { isArray, isObject, isString } from '@skyroc/utils';
import type { AllPathsKeys } from '@skyroc/utils/type';

import type { FormInstance, InternalFormInstance } from './FieldContext';
import { useFieldContext } from './FieldContext';
import { useFieldState } from './useFieldState';

/** Options for useFieldError hook */
type UseWatchOpts<Values = any> = {
  /** Optional form instance, uses context form if not provided */
  form?: FormInstance<Values>;
};

/**
 * Type utility for error shape based on field names Returns appropriate error structure based on whether specific
 * fields are requested
 */
export type ErrorShape<
  Values,
  Names extends readonly AllPathsKeys<Values>[] | undefined = undefined
> = Names extends readonly AllPathsKeys<Values>[]
  ? {
      /** Error arrays for each specified field */
      [K in Names[number]]: string[];
    }
  : {
      /** Error arrays for all form fields */
      [K in AllPathsKeys<Values>]: string[];
    };

/**
 * Hook overload: Get errors for a single field
 *
 * @example
 *   ```tsx
 *   // Get single field errors
 *   function UserForm() {
 *     const nameErrors = useFieldError('name');
 *
 *     return (
 *       <Form>
 *         <Field
 *           name="name"
 *           rules={[{ required: true }]}
 *         >
 *           <Input placeholder="Name" />
 *         </Field>
 *         {nameErrors.length > 0 && <div>{nameErrors.join(', ')}</div>}
 *       </Form>
 *     );
 *   }
 *   ```;
 */
function useFieldError<Values, T extends AllPathsKeys<Values>>(name: T, opts?: UseWatchOpts<Values>): string[];

/**
 * Hook overload: Get errors for multiple specific fields
 *
 * @example
 *   ```tsx
 *   // Get multiple field errors
 *   function UserForm() {
 *     const { name, email } = useFieldError(['name', 'email']);
 *
 *     return (
 *       <Form>
 *         <Field
 *           name="name"
 *           rules={[{ required: true }]}
 *         >
 *           <Input placeholder="Name" />
 *         </Field>
 *         {name.length > 0 && <div>{name.join(', ')}</div>}
 *
 *         <Field
 *           name="email"
 *           rules={[{ required: true, type: 'email' }]}
 *         >
 *           <Input placeholder="Email" />
 *         </Field>
 *         {email.length > 0 && <div>{email.join(', ')}</div>}
 *       </Form>
 *     );
 *   }
 *   ```;
 */
function useFieldError<Values, T extends AllPathsKeys<Values>>(
  names: T[],
  opts?: UseWatchOpts<Values>
): ErrorShape<Values, T[]>;

/**
 * Hook overload: Get errors for all fields using external form instance
 *
 * @example
 *   ```tsx
 *   function CompleteForm() {
 *     const form = useForm();
 *
 *     const allErrors = useFieldError(form);
 *     return (
 *       <Form form={form}>
 *         <Field name="firstName">
 *           <Input placeholder="First Name" />
 *         </Field>
 *         <Field name="lastName">
 *           <Input placeholder="Last Name" />
 *         </Field>
 *       </Form>
 *     );
 *   }
 *   ```;
 */
function useFieldError<Values = any>(form: FormInstance<Values>): ErrorShape<Values, AllPathsKeys<Values>[]>;

/**
 * Hook overload: Get errors for all fields using context form
 *
 * @example
 *   ```tsx
 *   // Get all field errors in child component
 *   function ErrorSummary() {
 *     const allErrors = useFieldError();
 *     const hasErrors = Object.values(allErrors).some(errors => errors.length > 0);
 *
 *     if (!hasErrors) return null;
 *
 *     return (
 *       <div>
 *         {Object.entries(allErrors).map(
 *           ([field, errors]) =>
 *             errors.length > 0 && (
 *               <div key={field}>
 *                 {field}: {errors.join(', ')}
 *               </div>
 *             )
 *         )}
 *       </div>
 *     );
 *   }
 *
 *   function App() {
 *     return (
 *       <Form>
 *         <Field
 *           name="name"
 *           rules={[{ required: true }]}
 *         >
 *           <Input placeholder="Name" />
 *         </Field>
 *         <Field
 *           name="email"
 *           rules={[{ required: true, type: 'email' }]}
 *         >
 *           <Input placeholder="Email" />
 *         </Field>
 *         <ErrorSummary />
 *       </Form>
 *     );
 *   }
 *   ```;
 */
function useFieldError<Values = any>(): ErrorShape<Values, AllPathsKeys<Values>[]>;

function useFieldError<Values = any, T extends AllPathsKeys<Values> = AllPathsKeys<Values>>(
  names?: T[] | T | FormInstance<Values>,
  opts?: UseWatchOpts<Values>
) {
  // Opt out of React Compiler: errors are read from the live store, and the compiler would cache those reads keyed on
  // the stable `form` instance.
  // 跳过 React Compiler：错误直接从 store 读取，编译器会以稳定的 `form` 实例为 key 缓存这些读取。
  'use no memo';

  // Determine if requesting errors for a single field
  const isSingleField = isString(names);
  const contextForm = useFieldContext<Values>();
  const form = isObject(names) && 'getFields' in names ? names : (opts?.form ?? contextForm);

  // Get field state with error mask to optimize performance
  const state = useFieldState<Values>(names as any, { ...opts, mask: { errors: true } });

  // Single field: return error array directly
  if (isSingleField) return state.errors;

  const internalForm = form as unknown as InternalFormInstance<Values>;
  const fieldNames = isArray(names) ? names : internalForm.getInternalHooks().getFieldNames();

  // Multiple fields: return error map keyed by the full path, such as `user.name`
  // 多个字段：返回以完整路径（如 `user.name`）为 key 的错误对象
  return Object.fromEntries(fieldNames.map(name => [name, internalForm.getFieldError(name)]));
}

export { useFieldError };
