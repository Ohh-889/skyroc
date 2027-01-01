import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { FieldProps } from '../src/react';
import { ComputedField, Field, Form, List, useFieldError, useForm, useSelector, useWatch } from '../src/react';

const REQUIRED = [{ debounceMs: 0, message: 'Title is required', required: true }];

interface RowErrorProps {
  /** Path of the field whose errors are shown */
  name: string;
}

const RowError = (props: RowErrorProps) => {
  const { name } = props;

  const errors = useFieldError<any, any>(name);

  return <output aria-label={`Error ${name}`}>{errors.join(', ')}</output>;
};

interface ListFormProps {
  /** Extra props for the field of every row */
  fieldProps?: Partial<FieldProps<any>>;
  /** Initial rows */
  items?: any[];
  /** Receives the submitted values */
  onFinish?: (values: any) => void;
  /** Receives the form instance and the array operations */
  onReady: (api: { form: any; ops: any }) => void;
  /** Returns the rules of a row from its value */
  rulesOf?: (item: any) => any[] | undefined;
}

const ListForm = (props: ListFormProps) => {
  const { fieldProps, items = [{ title: 'A' }, { title: 'B' }, { title: 'C' }], onFinish, onReady, rulesOf } = props;

  const [form] = useForm<any>();

  return (
    <Form
      form={form}
      initialValues={{ items }}
      onFinish={onFinish}
    >
      <List name="items">
        {(fields, ops) => {
          onReady({ form, ops });

          return fields.map((field, index) => (
            <div key={field.key}>
              <Field
                name={`${field.name}.title`}
                rules={rulesOf?.(form.getFieldValue(field.name as any))}
                {...fieldProps}
              >
                <input aria-label={`Title ${index}`} />
              </Field>
              <RowError name={`${field.name}.title`} />
            </div>
          ));
        }}
      </List>
      <button type="submit">Submit</button>
    </Form>
  );
};

const setup = (props: Omit<ListFormProps, 'onReady'> = {}, strict = false) => {
  const api: { form: any; ops: any } = { form: null, ops: null };
  const onFinish = vi.fn();
  const node = (
    <ListForm
      {...props}
      onFinish={onFinish}
      onReady={next => Object.assign(api, next)}
    />
  );

  render(strict ? <StrictMode>{node}</StrictMode> : node);

  return { api, onFinish };
};

const titles = () => screen.queryAllByLabelText(/^Title/).map(el => (el as HTMLInputElement).value);

const run = async (fn: () => void) => {
  await act(async () => {
    fn();
  });
};

const type = (label: string, value: string) =>
  run(() => fireEvent.change(screen.getByLabelText(label), { target: { value } }));

const submit = async () => {
  await run(() => fireEvent.click(screen.getByRole('button', { name: 'Submit' })));
  await act(async () => {
    await new Promise(resolve => {
      setTimeout(resolve, 20);
    });
  });
};

const OPERATIONS: [string, (ops: any) => void, string[]][] = [
  ['insert at the start', ops => ops.insert(0, { title: 'N' }), ['N', 'A', 'B', 'C']],
  ['insert in the middle', ops => ops.insert(1, { title: 'N' }), ['A', 'N', 'B', 'C']],
  ['remove the first', ops => ops.remove(0), ['B', 'C']],
  ['remove the middle', ops => ops.remove(1), ['A', 'C']],
  ['remove the last', ops => ops.remove(2), ['A', 'B']],
  ['move', ops => ops.move(0, 2), ['B', 'C', 'A']],
  ['swap', ops => ops.swap(0, 2), ['C', 'B', 'A']],
  ['replace', ops => ops.replace(1, { title: 'R' }), ['A', 'R', 'C']]
];

describe.each([
  ['default', false, true],
  ['StrictMode', true, true],
  ['preserve={false}', false, false]
])('List fields after an array operation (%s)', (_mode, strict, preserve) => {
  it.each(OPERATIONS)('should stay editable and valid: %s', async (_name, operate, expected) => {
    const { api, onFinish } = setup({ fieldProps: { preserve, rules: REQUIRED } }, strict);

    await run(() => operate(api.ops));
    expect(titles()).toEqual(expected);

    const typed = expected.map((_, index) => `T${index}`);

    await run(() => {
      typed.forEach((value, index) => {
        fireEvent.change(screen.getByLabelText(`Title ${index}`), { target: { value } });
      });
    });
    expect(titles()).toEqual(typed);

    await submit();
    expect(onFinish).toHaveBeenCalledWith({ items: typed.map(title => ({ title })) });
  });
});

describe('List field state', () => {
  it('should validate every row after rows moved', async () => {
    const { api, onFinish } = setup({ fieldProps: { rules: REQUIRED }, items: [{ title: '' }] });

    await run(() => api.ops.insert(0, { title: 'N' }));
    await submit();

    expect(onFinish).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Error items.0.title')).toHaveTextContent('');
    expect(screen.getByLabelText('Error items.1.title')).toHaveTextContent('Title is required');
  });

  it('should move errors, flags and visibility with the row', async () => {
    const { api } = setup({ fieldProps: { rules: REQUIRED } });

    await type('Title 0', '');
    await submit();
    expect(screen.getByLabelText('Error items.0.title')).toHaveTextContent('Title is required');
    await run(() => api.form.setDisabled('items.0.title', true));

    await run(() => api.ops.insert(0, { title: 'N' }));

    expect(screen.getByLabelText('Error items.0.title')).toHaveTextContent('');
    expect(screen.getByLabelText('Error items.1.title')).toHaveTextContent('Title is required');
    expect(screen.getByLabelText('Title 0')).toBeEnabled();
    expect(screen.getByLabelText('Title 1')).toBeDisabled();
    expect(api.form.getFieldTouched('items.0.title')).toBe(false);
    expect(api.form.getFieldTouched('items.1.title')).toBe(true);

    await run(() => api.ops.remove(1));

    expect(titles()).toEqual(['N', 'B', 'C']);
    expect(screen.getByLabelText('Title 1')).toBeEnabled();
    expect(api.form.getFormState().isValid).toBe(true);
  });

  it('should update the error of a moved row', async () => {
    const { api } = setup({ fieldProps: { rules: REQUIRED } });

    await run(() => api.ops.insert(0, { title: 'N' }));
    await type('Title 1', '');
    await waitFor(() => expect(screen.getByLabelText('Error items.1.title')).toHaveTextContent('Title is required'));
  });

  it('should keep different rules with their rows', async () => {
    const { api, onFinish } = setup({
      items: [{ must: true, title: 'A' }, { title: '' }],
      rulesOf: item => (item.must ? REQUIRED : undefined)
    });

    await run(() => api.ops.swap(0, 1));
    await submit();
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('should not validate rows dropped by a reset', async () => {
    const { api, onFinish } = setup({ fieldProps: { rules: REQUIRED }, items: [{ title: 'A' }] });

    await run(() => api.ops.insert(1, { title: '' }));
    await run(() => api.form.resetFields());
    expect(titles()).toEqual(['A']);

    await submit();
    expect(onFinish).toHaveBeenCalledWith({ items: [{ title: 'A' }] });
  });

  it.each([0, 1])('should not add rows to the initial values when inserting at %s', async index => {
    const { api } = setup({ fieldProps: { initialValue: 'Default' }, items: [{ title: 'A' }] });

    await run(() => api.ops.insert(index, {}));
    await run(() => api.form.resetFields());
    expect(titles()).toEqual(['A']);
  });

  it('should ignore an async validation that finishes after its row moved', async () => {
    const resolvers: (() => void)[] = [];
    const rules = [
      {
        debounceMs: 0,
        validator: async (_rule: any, value: any) => {
          await new Promise<void>(resolve => {
            resolvers.push(resolve);
          });

          return value === 'bad' ? 'Bad title' : true;
        }
      }
    ];
    const { api } = setup({ fieldProps: { rules }, items: [{ title: 'A' }] });

    await type('Title 0', 'bad');
    await run(() => api.ops.insert(0, { title: 'N' }));
    await run(() => resolvers.forEach(resolve => resolve()));

    expect(screen.getByLabelText('Error items.0.title')).toHaveTextContent('');
    expect(api.form.getFormState().isValidating).toBe(false);
  });

  it('should give every row its own key', async () => {
    const keys: string[] = [];

    const { api } = setup({ items: [{ title: 'A' }] });

    await run(() => api.ops.insert(1, { title: 'B' }));
    await run(() => api.form.setFieldsValue({ items: [{ title: 'A' }, { title: 'B' }, { title: 'C' }] }));
    keys.push(
      ...api.form
        .getInternalHooks()
        .getArrayFields('items')
        .map((field: any) => field.key)
    );

    expect(new Set(keys).size).toBe(3);
  });
});

describe('Field names that change', () => {
  it('should follow a name that changes outside a list', async () => {
    const onFinish = vi.fn();

    const Example = () => {
      const [name, setName] = useState('first');

      return (
        <Form
          initialValues={{ first: '1', second: '2' }}
          onFinish={onFinish}
        >
          <Field name={name}>
            <input aria-label="Value" />
          </Field>
          <button
            type="button"
            onClick={() => setName('second')}
          >
            Change name
          </button>
          <button type="submit">Submit</button>
        </Form>
      );
    };

    render(<Example />);
    await run(() => fireEvent.click(screen.getByText('Change name')));
    expect(screen.getByLabelText('Value')).toHaveValue('2');
    await type('Value', '22');
    expect(screen.getByLabelText('Value')).toHaveValue('22');
    await submit();
    expect(onFinish).toHaveBeenCalledWith({ first: '1', second: '22' });
  });

  it('should keep computed fields and selectors of moved rows working', async () => {
    let ops: any;

    const Total = (props: RowErrorProps) => {
      const { name } = props;

      const double = useSelector<any, number>(get => Number(get(`${name}.price`)) * 2, {
        deps: [`${name}.price`]
      });

      return <output aria-label={`Double ${name}`}>{double}</output>;
    };

    render(
      <Form initialValues={{ items: [{ price: 1 }, { price: 2 }] }}>
        <List name="items">
          {(fields, operations) => {
            ops = operations;

            return fields.map((field, index) => (
              <div key={field.key}>
                <Field name={`${field.name}.price`}>
                  <input aria-label={`Price ${index}`} />
                </Field>
                <ComputedField
                  compute={get => Number(get(`${field.name}.price`)) * 10}
                  deps={[`${field.name}.price`]}
                  name={`${field.name}.total`}
                >
                  <input aria-label={`Total ${index}`} />
                </ComputedField>
                <Total name={field.name} />
              </div>
            ));
          }}
        </List>
      </Form>
    );

    await run(() => ops.insert(0, { price: 5 }));
    expect(screen.getByLabelText('Total 0')).toHaveValue('50');
    await type('Price 2', '7');
    expect(screen.getByLabelText('Total 2')).toHaveValue('70');
    expect(screen.getByLabelText('Total 1')).toHaveValue('10');
    expect(screen.getByLabelText('Double items.2')).toHaveTextContent('14');

    await run(() => ops.remove(0));
    await type('Price 0', '3');
    expect(screen.getByLabelText('Total 0')).toHaveValue('30');
    expect(screen.getByLabelText('Total 1')).toHaveValue('70');
    expect(screen.getByLabelText('Double items.0')).toHaveTextContent('6');
  });

  it('should keep nested lists working after the outer rows moved', async () => {
    let outer: any;
    const inner: any[] = [];

    render(
      <Form initialValues={{ groups: [{ tags: ['a'] }, { tags: ['b', 'c'] }] }}>
        <List name="groups">
          {(groups, operations) => {
            outer = operations;

            return groups.map((group, g) => (
              <section key={group.key}>
                <List name={`${group.name}.tags` as any}>
                  {(tags, tagOperations) => {
                    inner[g] = tagOperations;

                    return tags.map((tag, t) => (
                      <Field
                        key={tag.key}
                        name={tag.name}
                      >
                        <input aria-label={`Title ${g}.${t}`} />
                      </Field>
                    ));
                  }}
                </List>
              </section>
            ));
          }}
        </List>
      </Form>
    );

    await run(() => outer.remove(0));
    expect(titles()).toEqual(['b', 'c']);
    await run(() => inner[0].insert(0, 'n'));
    expect(titles()).toEqual(['n', 'b', 'c']);
    await type('Title 0.2', 'cc');
    expect(titles()).toEqual(['n', 'b', 'cc']);
  });

  it('should keep watchers outside the list subscribed', async () => {
    let ops: any;

    const Watcher = () => {
      const title = useWatch<any, any>('items.0.title' as any, undefined as any);

      return <output aria-label="Watched">{String(title)}</output>;
    };

    render(
      <Form initialValues={{ items: [{ title: 'A' }, { title: 'B' }] }}>
        <Watcher />
        <List name="items">
          {(fields, operations) => {
            ops = operations;

            return fields.map((field, index) => (
              <Field
                key={field.key}
                name={`${field.name}.title`}
              >
                <input aria-label={`Title ${index}`} />
              </Field>
            ));
          }}
        </List>
      </Form>
    );

    await run(() => ops.remove(0));
    expect(screen.getByLabelText('Watched')).toHaveTextContent('B');
    await type('Title 0', 'BB');
    expect(screen.getByLabelText('Watched')).toHaveTextContent('BB');
  });
});

describe('List values', () => {
  it('should recompute a field that depends on the whole list after every operation', async () => {
    let ops: any;

    render(
      <Form initialValues={{ items: [1, 2] }}>
        <List name="items">
          {(_fields, operations) => {
            ops = operations;

            return null;
          }}
        </List>
        <ComputedField
          compute={get => get('items').join('-')}
          deps={['items']}
          name="summary"
        >
          <input aria-label="Summary" />
        </ComputedField>
      </Form>
    );

    await run(() => ops.insert(0, 9));
    expect(screen.getByLabelText('Summary')).toHaveValue('9-1-2');
    await run(() => ops.remove(1));
    expect(screen.getByLabelText('Summary')).toHaveValue('9-2');
    await run(() => ops.swap(0, 1));
    expect(screen.getByLabelText('Summary')).toHaveValue('2-9');
    await run(() => ops.replace(0, 5));
    expect(screen.getByLabelText('Summary')).toHaveValue('5-9');
  });

  it.each(['setHidden', 'setDisabled'])('should only leave out the matching fields on submit: %s', async method => {
    const items = Array.from({ length: 11 }, (_, index) => ({ title: `T${index}` }));
    const { api, onFinish } = setup({ items });

    await run(() => api.form[method]('items.1', true));
    await submit();
    expect(onFinish).toHaveBeenCalledWith({ items: items.filter((_, index) => index !== 1) });
  });
});
