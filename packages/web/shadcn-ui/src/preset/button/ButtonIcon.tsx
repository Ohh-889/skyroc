'use client';

import ButtonIconUI from '../../components/button/ButtonIcon';
import type { ButtonIconProps } from '../../components/button/types';
import { useComponentConfig } from '../config-provider/context';

const ButtonIcon = (props: ButtonIconProps) => {
  const config = useComponentConfig('button');

  const mergedProps = {
    ...config,
    ...props,
    // The global shape targets text buttons and should not change the square icon button.
    // 全局 shape 面向文字按钮，不应改变图标按钮的方形
    shape: props.shape
  };

  return <ButtonIconUI {...mergedProps} />;
};

ButtonIcon.displayName = 'ButtonIcon';

export default ButtonIcon;
