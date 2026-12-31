'use client';

import { ButtonIcon, Tooltip } from '@skyroc/web-ui';
import { RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';

interface DemoPanelProps {
  /** Scroll area. 滚动区域 */
  children: ReactNode;
  /** What the demo shows. 示例说明 */
  description: string;
  /** Extra control beside the description. 说明右侧的操作 */
  extra?: ReactNode;
  /** Controls below the scroll area. 滚动区域下方的操作 */
  footer?: ReactNode;
  /** Restores the initial state; shows the reset button. 恢复初始状态，传入后显示重置按钮 */
  onReset?: () => void;
  /** Disables the reset button. 禁用重置按钮 */
  resetDisabled?: boolean;
}

const DemoPanel = (props: DemoPanelProps) => {
  const { children, description, extra, footer, onReset, resetDisabled } = props;

  return (
    <div className="mx-auto flex h-120 max-w-md flex-col gap-3">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <p className="text-muted-foreground">{description}</p>
        {extra}
        {onReset ? (
          <Tooltip content="重置">
            <ButtonIcon
              aria-label="重置对话"
              className="shrink-0"
              disabled={resetDisabled}
              onClick={onReset}
            >
              <RotateCw className="size-4" />
            </ButtonIcon>
          </Tooltip>
        ) : null}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
      {footer}
    </div>
  );
};

export default DemoPanel;
