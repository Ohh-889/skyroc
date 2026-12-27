'use client';

import { cn } from '@skyroc/utils';
import { Check, Copy } from 'lucide-react';
import type { MouseEvent } from 'react';
import { forwardRef, useEffect, useState } from 'react';
import { Button } from '../button';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockCopyButtonProps } from './types';

/** How long the copied state stays, in milliseconds. 「已复制」状态的持续时间（毫秒） */
const COPIED_DURATION = 2000;

const CodeBlockCopyButton = forwardRef<HTMLButtonElement, CodeBlockCopyButtonProps>((props, ref) => {
  const {
    className,
    color = 'accent',
    copiedLabel = 'Copied',
    copyLabel = 'Copy',
    onClick,
    shadow = 'none',
    shape = 'square',
    size = 'xs',
    type = 'button',
    value,
    variant = 'ghost',
    ...rest
  } = props;

  const [copied, setCopied] = useState(false);

  const { copyButton } = codeBlockVariants();

  const mergedCls = cn(copyButton(), className);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard is missing outside secure contexts or was denied: keep the copy state.
      // 非安全上下文没有剪贴板，或权限被拒绝：保持未复制状态
      setCopied(false);
    }
  }

  // Return to the copy state after a while.
  // 一段时间后恢复为可复制状态
  useEffect(() => {
    if (!copied) return undefined;

    const timer = setTimeout(() => setCopied(false), COPIED_DURATION);

    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <>
      <Button
        aria-label={copied ? copiedLabel : copyLabel}
        {...rest}
        className={mergedCls}
        color={color}
        data-copied={copied || undefined}
        data-slot="code-block-copy-button"
        ref={ref}
        shadow={shadow}
        shape={shape}
        size={size}
        type={type}
        variant={variant}
        onClick={handleClick}
      >
        {copied ? <Check /> : <Copy />}
      </Button>

      <span
        aria-live="polite"
        className="sr-only"
      >
        {copied ? copiedLabel : ''}
      </span>
    </>
  );
});

CodeBlockCopyButton.displayName = 'CodeBlockCopyButton';

export default CodeBlockCopyButton;
