import type { ButtonIconProps } from './types';

const ButtonIcon = (props: ButtonIconProps) => {
  const { icon, shape = 'circle' } = props;

  return <button data-shape={shape}>{icon}</button>;
};

export default ButtonIcon;
