'use client';

import { ButtonIcon, CodeBlock } from '@skyroc/web-ui';
import { WrapText } from 'lucide-react';
import { useState } from 'react';

const LOG = `[10:24:01] GET /api/users?page=1&pageSize=20&sort=createdAt&order=desc&status=active&department=engineering 200 in 48ms
[10:24:02] GET /api/roles 200 in 12ms`;

const CodeBlockActionsDemo = () => {
  const [wrap, setWrap] = useState(false);

  return (
    <CodeBlock
      actions={
        <ButtonIcon
          aria-label="自动换行"
          aria-pressed={wrap}
          className="aria-pressed:bg-accent"
          size="xs"
          onClick={() => setWrap(!wrap)}
        >
          <WrapText className="size-3.5" />
        </ButtonIcon>
      }
      code={LOG}
      copyButtonProps={{ copiedLabel: '已复制', copyLabel: '复制' }}
      title="server.log"
      wrap={wrap}
    />
  );
};

export default CodeBlockActionsDemo;
