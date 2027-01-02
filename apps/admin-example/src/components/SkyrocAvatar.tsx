import { clsx } from 'clsx';

import skyrocAvatar from '@/assets/imgs/skyroc.jpg';

const SkyrocAvatar = (props: React.ComponentProps<'div'>) => {
  const { className, ...rest } = props;

  return (
    <div
      {...rest}
      className={clsx('size-72px overflow-hidden rd-1/2', className)}
    >
      <img
        alt="Skyroc"
        className="size-full"
        src={skyrocAvatar}
      />
    </div>
  );
};

export default SkyrocAvatar;
