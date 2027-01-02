import { Icon } from '@iconify/react';

import type { ButtonIconProps } from './ButtonIcon';
import ButtonIcon from './ButtonIcon';

type Props = ButtonIconProps & {
  /**
   * Whether a reload is in progress. The icon spins while true.
   *
   * 是否正在刷新，为 true 时图标旋转。
   */
  reloading: boolean;
};

const ReloadButton = (props: Props) => {
  const { reloading, ...rest } = props;

  return (
    <ButtonIcon {...rest}>
      <Icon
        className={reloading ? 'animate-spin animate-duration-750' : ''}
        icon="ant-design:reload-outlined"
      />
    </ButtonIcon>
  );
};

export default ReloadButton;
