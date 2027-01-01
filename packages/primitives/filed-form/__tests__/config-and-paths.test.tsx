import { render, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { FormInstance } from '../src/react';
import {
  Form,
  useForm,
} from '../src/react';

const createForm = () => renderHook(() => useForm<any>()).result.current[0] as FormInstance<any>;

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
