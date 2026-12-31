'use client';

import { Button, ButtonGroup, Input, Select, toast } from '@skyroc/web-ui';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { FormEvent } from 'react';

const CURRENCIES = [
  { label: '$', trailing: '美元', value: 'USD' },
  { label: '€', trailing: '欧元', value: 'EUR' },
  { label: '¥', trailing: '人民币', value: 'CNY' }
];

const ButtonGroupSelect = () => {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    toast.info(`金额预览 ${data.get('amount')} ${data.get('currency')}`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <ButtonGroup
        aria-label="发送金额"
        className="w-full max-w-72"
      >
        <ButtonGroup
          aria-label="币种和金额"
          className="min-w-0 flex-1"
        >
          <Select
            defaultValue="USD"
            items={CURRENCIES}
            name="currency"
            triggerProps={{ 'aria-label': '币种', triggerIcon: <ChevronDown className="size-4" /> }}
          />
          <Input
            required
            aria-label="金额"
            inputMode="decimal"
            name="amount"
            pattern="[0-9]+([.][0-9]{1,2})?"
            placeholder="10.00"
          />
        </ButtonGroup>

        <ButtonGroup aria-label="发送操作">
          <Button
            aria-label="发送"
            shape="square"
            type="submit"
            variant="pure"
          >
            <ArrowRight className="size-4" />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </form>
  );
};

export default ButtonGroupSelect;
