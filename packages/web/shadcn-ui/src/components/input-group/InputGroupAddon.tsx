import { cn } from '@skyroc/utils';
import type { MouseEvent } from 'react';
import { forwardRef } from 'react';
import { inputGroupVariants } from './input-group-variants';
import type { InputGroupAddonProps } from './types';

/** 点击 addon 的空白处时聚焦组内控件；点在按钮上则交给按钮自己处理 */
const focusControl = (event: MouseEvent<HTMLDivElement>) => {
  if ((event.target as HTMLElement).closest('button')) return;

  event.currentTarget.parentElement?.querySelector<HTMLElement>('[data-slot=input-group-control]')?.focus();
};

const InputGroupAddon = forwardRef<HTMLDivElement, InputGroupAddonProps>((props, ref) => {
  const { align = 'inline-start', className, onClick, size, ...rest } = props;

  const { addon } = inputGroupVariants({ align, size });

  const mergedCls = cn(addon(), className);

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    focusControl(event);
    onClick?.(event);
  };

  return (
    <div
      role="group"
      {...rest}
      className={mergedCls}
      data-align={align}
      data-slot="input-group-addon"
      ref={ref}
      onClick={handleClick}
    />
  );
});

InputGroupAddon.displayName = 'InputGroupAddon';

export default InputGroupAddon;
