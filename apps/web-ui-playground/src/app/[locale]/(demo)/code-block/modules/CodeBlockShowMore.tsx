'use client';

import { Button, CodeBlock } from '@skyroc/web-ui';
import { useId, useState } from 'react';

const CODE = JSON.stringify(
  ['Ada', 'Grace', 'Linus', 'Margaret'].map((name, index) => ({ active: index % 2 === 0, id: index + 1, name })),
  null,
  2
);

const CodeBlockShowMore = () => {
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();

  return (
    <CodeBlock
      classNames={{ content: expanded ? undefined : 'max-h-40 overflow-y-hidden', footer: 'justify-center' }}
      code={CODE}
      contentProps={{ id: contentId }}
      footer={
        <Button
          aria-controls={contentId}
          aria-expanded={expanded}
          color="accent"
          size="xs"
          variant="ghost"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '收起' : '展开全部'}
        </Button>
      }
      language="json"
      title="users.json"
    />
  );
};

export default CodeBlockShowMore;
