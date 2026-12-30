import { cn } from '@skyroc/utils';
import { badgeVariants } from './badge-variants';
import type { BadgeContentProps } from './types';

const BadgeContent = (props: BadgeContentProps) => {
  const { className, color, position, ref, size, ...rest } = props;

  const { content } = badgeVariants({ color, position, size });

  const mergedCls = cn(content(), className);

  return (
    <span
      className={mergedCls}
      data-slot="badge-content"
      ref={ref}
      {...rest}
    />
  );
};

BadgeContent.displayName = 'BadgeContent';

export default BadgeContent;
