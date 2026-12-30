'use client';

import { Check, Minus } from 'lucide-react';
import { useControllableState } from 'radix-ui/internal';
import type { RefAttributes } from 'react';
import { useId } from 'react';
import CheckboxLabel from '../label/LabelUI';
import CheckboxControl from './CheckboxControl';
import CheckboxIndicator from './CheckboxIndicator';
import CheckboxRoot from './CheckboxRoot';
import type { CheckboxProps, CheckedState } from './types';

const CheckboxUI = (props: CheckboxProps & RefAttributes<HTMLDivElement>) => {
  const {
    checked: checkedProp,
    checkedIcon = <Check className="size-full" />,
    children,
    className,
    classNames,
    defaultChecked,
    forceMountIndicator,
    id: propId,
    indeterminateIcon = <Minus className="size-full" />,
    indicatorProps,
    onCheckedChange,
    ref,
    rootProps,
    size,
    ...rest
  } = props;

  // Track the state here so the uncontrolled mode also gets the right icon
  // 在这里维护选中状态，非受控模式下也能显示正确的图标
  const [checked, setChecked] = useControllableState<CheckedState>({
    caller: 'checkbox',
    defaultProp: defaultChecked ?? false,
    onChange: onCheckedChange,
    prop: checkedProp
  });

  const isIndeterminate = checked === 'indeterminate';

  const generatedId = useId();

  const controlId = propId || `${generatedId}-control`;

  return (
    <CheckboxRoot
      className={className || classNames?.root}
      ref={ref}
      size={size}
      {...rootProps}
    >
      <CheckboxControl
        checked={checked}
        className={classNames?.control}
        id={controlId}
        size={size}
        onCheckedChange={setChecked}
        {...rest}
      >
        <CheckboxIndicator
          className={classNames?.indicator}
          forceMount={forceMountIndicator}
          {...indicatorProps}
        >
          {isIndeterminate ? indeterminateIcon : checkedIcon}
        </CheckboxIndicator>
      </CheckboxControl>

      {children ? (
        <CheckboxLabel
          className={classNames?.label}
          htmlFor={controlId}
          size={size}
        >
          {children}
        </CheckboxLabel>
      ) : null}
    </CheckboxRoot>
  );
};

CheckboxUI.displayName = 'CheckboxUI';

export default CheckboxUI;
