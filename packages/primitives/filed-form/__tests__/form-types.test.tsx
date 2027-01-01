import { describe, expectTypeOf, it } from 'vitest';
import { Field, Form, useForm } from '../src/react';

interface ProfileValues {
  /** Nested values, only partly initialized / 嵌套值，只初始化一部分 */
  info: { age: number; family: { phone: string } };
  /** User name / 用户名 */
  name: string;
}

const partialValues = { info: { age: 1 } };

// Type-level checks: these components are compiled by `typecheck`, never rendered
// 类型检查用例：由 `typecheck` 编译，不会渲染
const WithForm = () => {
  const [form] = useForm<ProfileValues>();

  return (
    <Form
      form={form}
      initialValues={partialValues}
      onFinish={values => expectTypeOf(values).toEqualTypeOf<ProfileValues>()}
    />
  );
};

const WithoutForm = () => (
  <Form
    initialValues={{ name: 'Ada' }}
    onFinish={values => {
      expectTypeOf(values.name).not.toBeAny();
      expectTypeOf(values.name).toExtend<string>();
    }}
  />
);

const WrongType = () => {
  const [form] = useForm<ProfileValues>();

  return (
    <Form
      form={form}
      // @ts-expect-error `name` must be a string
      initialValues={{ name: 1 }}
    >
      <Field name="name">
        <input />
      </Field>
    </Form>
  );
};

describe('Form types', () => {
  it('should take the values type from the form and fall back to initialValues', () => {
    expectTypeOf(WithForm).toBeFunction();
    expectTypeOf(WithoutForm).toBeFunction();
    expectTypeOf(WrongType).toBeFunction();
  });
});
