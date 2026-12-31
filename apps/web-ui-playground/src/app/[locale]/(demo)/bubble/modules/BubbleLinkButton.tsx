'use client';

import { Bubble, BubbleGroup } from '@skyroc/web-ui';
import { ListChecks } from 'lucide-react';
import { useState } from 'react';

const TIMES = ['周三上午', '周四下午'];

const BubbleLinkButton = () => {
  const [selected, setSelected] = useState('');

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <Bubble variant="muted">哪天方便参加评审？</Bubble>
      <BubbleGroup>
        {TIMES.map(time => (
          <Bubble
            align="end"
            contentProps={{ asChild: true }}
            key={time}
            variant={selected === time ? 'default' : 'tinted'}
          >
            <button
              aria-pressed={selected === time}
              type="button"
              onClick={() => setSelected(time)}
            >
              {time}
            </button>
          </Bubble>
        ))}
        <Bubble
          align="end"
          contentProps={{ asChild: true }}
          variant="outline"
        >
          <a
            className="flex items-center gap-2"
            href="#bubble-agenda"
          >
            <ListChecks
              aria-hidden
              className="size-4"
            />
            查看评审议程
          </a>
        </Bubble>
      </BubbleGroup>
      {Boolean(selected) && (
        <Bubble
          role="status"
          variant="muted"
        >
          好的，那就定在{selected}。
        </Bubble>
      )}
    </div>
  );
};

export default BubbleLinkButton;
