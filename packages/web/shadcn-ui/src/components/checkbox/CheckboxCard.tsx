'use client';

import { cn } from '@skyroc/utils';
import { Check, Minus } from 'lucide-react';
import { useControllableState } from 'radix-ui/internal';
import { Slot } from 'radix-ui/slot';
import type { RefAttributes } from 'react';
import { useId } from 'react';
import CheckboxLabel from '../label/LabelUI';
import { checkboxVariants } from './checkbox-variants';
import CheckboxControl from './CheckboxControl';
import CheckboxIndicator from './CheckboxIndicator';
import type { CheckboxCardProps, CheckedState } from './types';

// eslint-disable-next-line complexity
const CheckboxCard = (props: CheckboxCardProps & RefAttributes<HTMLLabelElement>) => {
  const {
    checkboxPosition = 'left',
    checked: checkedProp,
    checkedIcon = <Check className="size-full" />,
    className,
    classNames,
    color,
    defaultChecked,
    description,
    disabled,
    forceMountIndicator,
    icon,
    id: controlId,
    indeterminateIcon = <Minus className="size-full" />,
    label,
    onCheckedChange,
    ref,
    shape,
    size,
    ...rest
  } = props;

  // Track the state here so the uncontrolled mode also gets the right icon and border
  // 在这里维护选中状态，非受控模式下也能显示正确的图标和边框
  const [checked, setChecked] = useControllableState<CheckedState>({
    caller: 'checkbox-card',
    defaultProp: defaultChecked ?? false,
    onChange: onCheckedChange,
    prop: checkedProp
  });

  const isIndeterminate = checked === 'indeterminate';
  const isChecked = checked === true;

  const id = useId();

  const { card, cardContent, cardDescription, cardLabel } = checkboxVariants({ color, shape, size });

  const mergedCls = cn(card(), disabled && 'cursor-not-allowed opacity-50', className || classNames?.card);

  const labelCls = cn(cardLabel(), classNames?.cardLabel);

  const descriptionCls = cn(cardDescription(), classNames?.cardDescription);

  const contentCls = cn(cardContent(), classNames?.cardContent);

  const checkboxElement = (
    <CheckboxControl
      checked={checked}
      className={classNames?.control}
      color={color}
      disabled={disabled}
      id={controlId || id}
      shape={shape}
      size={size}
      onCheckedChange={setChecked}
      {...rest}
    >
      <CheckboxIndicator
        className={classNames?.indicator}
        forceMount={forceMountIndicator}
      >
        {isIndeterminate ? indeterminateIcon : checkedIcon}
      </CheckboxIndicator>
    </CheckboxControl>
  );

  const contentElement = (
    <div className={contentCls}>
      {icon ? <Slot className="shrink-0 text-lg">{icon}</Slot> : null}

      <div className="flex flex-col gap-0.5">
        {label ? <span className={labelCls}>{label}</span> : null}

        {description ? <p className={descriptionCls}>{description}</p> : null}
      </div>
    </div>
  );

  return (
    <CheckboxLabel
      className={mergedCls}
      data-slot="checkbox-card"
      data-state={
        // eslint-disable-next-line no-nested-ternary
        isChecked ? 'checked' : isIndeterminate ? 'indeterminate' : 'unchecked'
      }
      htmlFor={controlId || id}
      ref={ref}
    >
      {checkboxPosition === 'left' && checkboxElement}
      {contentElement}
      {checkboxPosition === 'right' && checkboxElement}
    </CheckboxLabel>
  );
};

CheckboxCard.displayName = 'CheckboxCard';

export default CheckboxCard;
