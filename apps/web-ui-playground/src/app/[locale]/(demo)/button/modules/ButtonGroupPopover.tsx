'use client';

import { Button, ButtonGroup, Popover, Textarea, toast } from '@skyroc/web-ui';
import { Bot, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const ButtonGroupPopover = () => {
  const [task, setTask] = useState('为按钮组补充键盘操作测试');

  return (
    <ButtonGroup aria-label="Copilot 任务">
      <Button
        disabled={!task.trim()}
        leading={<Bot className="size-4" />}
        variant="pure"
        onClick={() => toast.info(task.trim())}
      >
        Copilot
      </Button>

      <Popover
        align="end"
        aria-label="编辑任务"
        className="w-64"
        title="编辑任务"
        trigger={
          <Button
            aria-label="编辑任务"
            shape="square"
            variant="pure"
          >
            <ChevronDown className="size-4" />
          </Button>
        }
      >
        <Textarea
          aria-label="任务描述"
          placeholder="描述你的任务"
          rows={3}
          value={task}
          onChange={event => setTask(event.target.value)}
        />
      </Popover>
    </ButtonGroup>
  );
};

export default ButtonGroupPopover;
