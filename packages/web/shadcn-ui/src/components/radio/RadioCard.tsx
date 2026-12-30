'use client';

import { cn, isNil } from '@skyroc/utils';
import { Item } from 'radix-ui/radio-group';
import { Slot } from 'radix-ui/slot';
import type { RefAttributes } from 'react';
import { useId } from 'react';
import RadioLabel from '../label/LabelUI';
import { radioVariants } from './radio-variants';
import RadioIndicator from './RadioIndicator';
import type { RadioCardProps } from './types';

function getCardState(checked?: boolean) {
  if (isNil(checked)) return undefined;

  return checked ? 'checked' : 'unchecked';
}

const RadioCard = (props: RadioCardProps & RefAttributes<HTMLButtonElement>) => {
  const {
    checked,
    children,
    className,
    classNames,
    color,
    description,
    disabled,
    icon,
    id: controlId,
    label,
    radioPosition = 'right',
    ref,
    size,
    value,
    variant,
    ...rest
  } = props;

  const id = useId();

  const { card, cardContent, cardDescription, cardLabel, cardTextContent, control, indicator } = radioVariants({
    color,
    size,
    variant
  });

  const mergedCls = cn(card(), disabled && 'cursor-not-allowed opacity-50', className || classNames?.card);

  const labelCls = cn(cardLabel(), classNames?.cardLabel);

  const descriptionCls = cn(cardDescription(), classNames?.cardDescription);

  const contentCls = cn(cardContent(), classNames?.cardContent);

  const textContentCls = cn(cardTextContent(), classNames?.cardTextContent);

  const controlCls = cn(control(), classNames?.control);

  const indicatorCls = cn(indicator(), classNames?.indicator);

  const radioElement = (
    <Item
      className={controlCls}
      disabled={disabled}
      id={controlId || id}
      ref={ref}
      value={value}
      {...rest}
    >
      <RadioIndicator
        className={indicatorCls}
        color={color}
        variant={variant}
      />
    </Item>
  );

  const defaultContentElement = (
    <div className={contentCls}>
      {icon ? <Slot className="shrink-0 text-lg">{icon}</Slot> : null}

      <div className={textContentCls}>
        {label ? <span className={labelCls}>{label}</span> : null}

        {description ? <p className={descriptionCls}>{description}</p> : null}
      </div>
    </div>
  );

  const contentElement = isNil(children) ? defaultContentElement : <div className={contentCls}>{children}</div>;

  return (
    <RadioLabel
      className={mergedCls}
      data-slot="radio-card"
      data-state={getCardState(checked)}
      htmlFor={controlId || id}
    >
      {radioPosition === 'left' && radioElement}
      {contentElement}
      {radioPosition === 'right' && radioElement}
    </RadioLabel>
  );
};

RadioCard.displayName = 'RadioCard';

export default RadioCard;
