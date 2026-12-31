'use client';

import { Combobox } from '@skyroc/web-ui';
import { CircleCheck, CircleDashed, CircleX } from 'lucide-react';

const statuses = [
  { label: 'Todo', leading: <CircleDashed />, value: 'todo' },
  { label: 'Done', leading: <CircleCheck />, value: 'done' },
  { label: 'Canceled', leading: <CircleX />, value: 'canceled' }
];

const ComboboxLeading = () => {
  return (
    <Combobox
      className="max-w-60"
      items={statuses}
      placeholder="Set status..."
    />
  );
};

export default ComboboxLeading;
