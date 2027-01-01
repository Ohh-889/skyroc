import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { FormInstance } from '../src/react';
import {
  ComputedField,
  Field,
  Form,
  List,
  useFieldError,
  useFieldState,
  useForm,
  useUndoRedo,
  useWatch
} from '../src/react';

const createForm = () => renderHook(() => useForm<any>()).result.current[0] as FormInstance<any>;

const settle = (ms = 30) =>
  act(async () => {
    await new Promise(resolve => {
      setTimeout(resolve, ms);
    });
  });

interface ConditionalProps {
  /** Form instance to inspect from the test / 供测试读取的表单实例 */
  form: FormInstance<any>;
  /** `preserve` of the form / 表单的 `preserve` */
  formPreserve?: boolean;
  /** Whether the fields are mounted / 是否挂载字段 */
  show: boolean;
}

const Conditional = (props: ConditionalProps) => {
  const { form, formPreserve, show } = props;

  return (
    <Form
      form={form}
      initialValues={{ kept: 'k', list: ['l'], plain: 'p' }}
      preserve={formPreserve}
    >
      {show && (
        <>
          <Field name="plain">
            <input aria-label="plain" />
          </Field>
          <Field
            name="kept"
            preserve
          >
            <input />
          </Field>
          <List name={'list' as any}>{() => null}</List>
          <ComputedField
            compute={() => 'c'}
            deps={['plain']}
            name="computed"
          >
            <input />
          </ComputedField>
        </>
      )}
    </Form>
  );
};

const throwingValidator = async () => {
  throw new Error('boom');
};

const schema = async (values: any) =>
  ['email', 'name'].filter(key => !values[key]).map(key => ({ message: `${key} required`, path: [key] }));

describe('schema validation results', () => {
  it('should resolve to booleans and drop errors that no longer apply', async () => {
    const form = createForm();
    render(
      <Form
        form={form}
        initialValues={{ email: '', name: '' }}
        schema={schema}
      />
    );

    await expect(form.validateFields()).resolves.toBe(false);
    expect(form.getFieldError('email')).toEqual(['email required']);

    form.setFieldValue('email', 'a@b.c');
    await expect(form.validateFields()).resolves.toBe(false);
    expect(form.getFieldError('email')).toEqual([]);

    await expect(form.validateField('email')).resolves.toBe(true);
    await expect(form.validateField('name')).resolves.toBe(false);

    form.setFieldValue('name', 'Ada');
    await expect(form.validateFields()).resolves.toBe(true);
  });

  it('should only report the requested fields', async () => {
    const form = createForm();
    render(
      <Form
        form={form}
        initialValues={{ email: 'a@b.c', name: '' }}
        schema={schema}
      />
    );

    await expect(form.validateFields(['email'])).resolves.toBe(true);
    expect(form.getFieldError('name')).toEqual([]);
  });
});

describe('form and field options', () => {
  it('should use the preserve of the form unless the field sets its own', async () => {
    const form = createForm();
    const { rerender } = render(
      <Conditional
        show
        form={form}
        formPreserve={false}
      />
    );
    rerender(
      <Conditional
        form={form}
        formPreserve={false}
        show={false}
      />
    );

    await settle();

    expect(form.getFieldsValue()).toEqual({ kept: 'k' });
  });

  it('should keep values by default', () => {
    const form = createForm();
    const { rerender } = render(
      <Conditional
        show
        form={form}
      />
    );
    rerender(
      <Conditional
        form={form}
        show={false}
      />
    );

    expect(form.getFieldsValue()).toEqual({ computed: 'c', kept: 'k', list: ['l'], plain: 'p' });
  });

  it('should keep initial values under StrictMode when preserve is false', async () => {
    const form = createForm();
    render(
      <StrictMode>
        <Conditional
          show
          form={form}
          formPreserve={false}
        />
      </StrictMode>
    );
    await settle();

    expect(screen.getByLabelText('plain')).toHaveValue('p');
    expect(form.getFieldsValue()).toEqual({ computed: 'c', kept: 'k', list: ['l'], plain: 'p' });
  });

  it('should not validate on events when validateTrigger is false', async () => {
    const form = createForm();
    render(
      <Form form={form}>
        <Field
          name="name"
          rules={[{ debounceMs: 0, minLength: 5 }]}
          validateTrigger={false}
        >
          <input aria-label="name" />
        </Field>
      </Form>
    );

    fireEvent.change(screen.getByLabelText('name'), { target: { value: 'a' } });
    await settle();
    expect(form.getFieldError('name')).toEqual([]);

    await act(async () => {
      await form.validateFields();
    });
    expect(form.getFieldError('name')).toHaveLength(1);
  });

  it('should apply the validation mode', async () => {
    const form = createForm();
    const validator = vi.fn(() => 'second');
    render(
      <Form
        form={form}
        initialValues={{ name: 'a' }}
      >
        <Field
          name="name"
          rules={[{ debounceMs: 0, message: 'first', minLength: 5 }, { validator }]}
        >
          <input />
        </Field>
      </Form>
    );

    await act(async () => {
      await form.validateField('name', { mode: 'serial' });
    });
    expect(form.getFieldError('name')).toEqual(['first']);
    expect(validator).not.toHaveBeenCalled();

    await act(async () => {
      await form.validateField('name');
    });
    expect(form.getFieldError('name')).toEqual(['first', 'second']);
  });

  it('should settle parallelFirst when a validator throws', async () => {
    const form = createForm();
    render(
      <Form
        form={form}
        initialValues={{ name: 'a' }}
      >
        <Field
          name="name"
          rules={[{ debounceMs: 0, validator: throwingValidator }]}
        >
          <input />
        </Field>
      </Form>
    );

    await act(async () => {
      await expect(form.validateField('name', { mode: 'parallelFirst' })).resolves.toBe(false);
    });
    expect(form.getFieldError('name')).toEqual(['boom']);
  });
});

describe('hooks with arrays of names', () => {
  it('should support nested paths and single-item arrays', async () => {
    const form = createForm();
    render(
      <Form
        form={form}
        initialValues={{ age: 1, user: { name: 'Ada' } }}
      >
        <Field name="user.name">
          <input />
        </Field>
        <Field name="age">
          <input />
        </Field>
      </Form>
    );
    const { result } = renderHook(() => ({
      allErrors: useFieldError(form),
      errors: useFieldError<any, any>(['user.name', 'age'], { form }),
      oneError: useFieldError<any, any>(['age'], { form }),
      oneState: useFieldState<any, any>(['age'], { form }),
      oneValue: useWatch<any, any>(['age'], { form }),
      values: useWatch<any, any>(['user.name', 'age'], { form })
    }));
    await settle();

    expect(result.current.values).toEqual({ age: 1, user: { name: 'Ada' } });
    expect(result.current.oneValue).toEqual({ age: 1 });
    expect(result.current.oneState).toMatchObject({ age: { name: 'age', value: 1 } });

    act(() => {
      form.setFieldValue('user.name', 'Grace');
      form.setFieldsError({ age: ['bad age'], 'user.name': ['bad name'] });
    });
    await settle();

    expect(result.current.values).toEqual({ age: 1, user: { name: 'Grace' } });
    expect(result.current.errors).toEqual({ age: ['bad age'], 'user.name': ['bad name'] });
    expect(result.current.allErrors).toEqual({ age: ['bad age'], 'user.name': ['bad name'] });
    expect(result.current.oneError).toEqual({ age: ['bad age'] });
  });
});

describe('nested fields without an initial value', () => {
  it('should be readable before and after they are set', async () => {
    const form = createForm();
    const path = 'info.familyInfo.phone';
    render(
      <Form
        form={form}
        initialValues={{ info: { age: 24 } }}
      >
        <Field name={path}>
          <input aria-label="phone" />
        </Field>
      </Form>
    );

    expect(form.getFieldValue(path)).toBeUndefined();
    expect(form.getFieldsValue([path]).info.familyInfo.phone).toBeUndefined();

    act(() => form.setFieldValue(path, '123'));
    await settle();

    expect(form.getFieldsValue([path, 'info.age'])).toEqual({ info: { age: 24, familyInfo: { phone: '123' } } });
    expect(screen.getByLabelText('phone')).toHaveValue('123');
  });
});

describe('undo and redo under StrictMode', () => {
  it('should record each change once and apply it once', async () => {
    const form = createForm();
    render(
      <Form
        form={form}
        initialValues={{ list: ['1'], name: '' }}
      />
    );
    const { result, unmount } = renderHook(() => useUndoRedo(form), { wrapper: StrictMode });

    act(() => form.setFieldValue('name', 'Ada'));
    act(() => form.arrayOp('list' as any).insert(1, '2' as any));
    expect(result.current).toMatchObject({ canRedo: false, canUndo: true });

    act(() => result.current.undo());
    expect(form.getFieldsValue()).toEqual({ list: ['1'], name: 'Ada' });

    act(() => result.current.undo());
    expect(form.getFieldsValue()).toEqual({ list: ['1'], name: '' });
    expect(result.current).toMatchObject({ canRedo: true, canUndo: false });

    act(() => {
      result.current.redo();
      result.current.redo();
    });
    expect(form.getFieldsValue()).toEqual({ list: ['1', '2'], name: 'Ada' });
    expect(result.current).toMatchObject({ canRedo: false, canUndo: true });

    unmount();
    form.setFieldValue('name', 'Grace');
    expect(form.getFieldValue('name')).toBe('Grace');
  });

  it('should stop calling a removed middleware', () => {
    const form = createForm();
    const seen = vi.fn();
    const remove = form.use(() => next => action => {
      seen();
      return next(action);
    });

    form.setFieldValue('name', 'a');
    remove();
    remove();
    form.setFieldValue('name', 'b');

    expect(seen).toHaveBeenCalledTimes(1);
    expect(form.getFieldValue('name')).toBe('b');
  });
});
