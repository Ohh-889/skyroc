import { Button } from '../button';
import type { InputGroupButtonProps } from './types';

const InputGroupButton = (props: InputGroupButtonProps) => {
  const { color = 'accent', ref, shadow = 'none', size = 'xs', type = 'button', variant = 'ghost', ...rest } = props;

  return (
    <Button
      {...rest}
      color={color}
      data-slot="input-group-button"
      ref={ref}
      shadow={shadow}
      size={size}
      type={type}
      variant={variant}
    />
  );
};

InputGroupButton.displayName = 'InputGroupButton';

export default InputGroupButton;
