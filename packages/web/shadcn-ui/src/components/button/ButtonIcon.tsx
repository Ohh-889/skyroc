import { forwardRef } from 'react';
import { Icon } from '../icon';
import Button from './ButtonUI';
import type { ButtonIconProps } from './types';

const ButtonIcon = forwardRef<HTMLButtonElement, ButtonIconProps>((props, ref) => {
  const {
    children,
    color = 'accent',
    fitContent,
    icon,
    iconProps,
    shape = 'square',
    variant = 'ghost',
    ...rest
  } = props;

  // square / circle use a fixed width and height based on size; other shapes fit the content.
  // square / circle 按 size 使用固定宽高，其余形状贴合内容
  const isFixedShape = shape === 'square' || shape === 'circle';

  const iconNode = icon ? (
    <Icon
      icon={icon}
      {...iconProps}
    />
  ) : null;

  return (
    <Button
      color={color}
      fitContent={fitContent ?? !isFixedShape}
      ref={ref}
      shape={shape}
      variant={variant}
      {...rest}
    >
      {children || iconNode}
    </Button>
  );
});

ButtonIcon.displayName = 'ButtonIcon';

export default ButtonIcon;
