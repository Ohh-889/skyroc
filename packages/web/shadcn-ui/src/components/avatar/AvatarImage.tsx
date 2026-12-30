import { cn } from '@skyroc/utils';
import { Image } from 'radix-ui/avatar';
import type { ComponentRef, RefAttributes } from 'react';
import { avatarVariants } from './avatar-variants';
import type { AvatarImageProps } from './types';

const AvatarImage = (props: AvatarImageProps & RefAttributes<ComponentRef<typeof Image>>) => {
  const { className, ref, ...rest } = props;

  const { image } = avatarVariants();

  const mergedCls = cn(image(), className);

  return (
    <Image
      className={mergedCls}
      data-slot="avatar-image"
      ref={ref}
      {...rest}
    />
  );
};

AvatarImage.displayName = Image.displayName;

export default AvatarImage;
