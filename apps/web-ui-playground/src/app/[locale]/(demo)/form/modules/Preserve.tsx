'use client';

import { Button, Form, FormField, Input, useForm } from '@skyroc/web-ui';
import { useState } from 'react';
import { showToastCode } from './toast';

const Preserve = () => {
  const [form] = useForm();

  const [show, setShow] = useState(true);

  const [load, setLoad] = useState(true);

  function toggle() {
    setShow(!show);
  }

  function toggleLoad() {
    setLoad(!load);
  }

  return (
    <div className="space-y-4">
      {load ? (
        <Form
          className="w-[480px] space-y-4 max-sm:w-full"
          form={form}
          onFinish={values => {
            showToastCode('You submitted the following values', values);
          }}
          onFinishFailed={errors => {
            showToastCode('You failed to submit the form', errors);
          }}
        >
          {show ? (
            <>
              {/* Keeps its value while hidden (default) / 隐藏后保留值（默认） */}
              <FormField
                label="Username"
                name="username"
              >
                <Input placeholder="Username" />
              </FormField>

              {/* Loses its value when hidden / 隐藏后清除值 */}
              <FormField
                label="Password"
                name="password"
                preserve={false}
              >
                <Input placeholder="Password" />
              </FormField>
            </>
          ) : null}

          <div className="flex gap-x-2">
            <Button
              type="button"
              onClick={toggle}
            >
              Toggle
            </Button>
            <Button type="submit">Submit</Button>
          </div>
        </Form>
      ) : null}

      {/* Outside the form, so that the form can be loaded again / 放在表单外面，卸载后才能重新加载 */}
      <Button
        type="button"
        onClick={toggleLoad}
      >
        Toggle Load
      </Button>
    </div>
  );
};

export default Preserve;
