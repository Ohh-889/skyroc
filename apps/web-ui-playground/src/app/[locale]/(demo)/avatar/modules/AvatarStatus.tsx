'use client';

import { Avatar } from '@skyroc/web-ui';
import { Check } from 'lucide-react';

const src = 'https://github.com/shadcn.png';

const AvatarStatus = () => {
  return (
    <div className="flex items-end gap-4">
      <Avatar
        badge
        alt="Default badge"
        fallback="CN"
        src={src}
      />

      <Avatar
        badge
        alt="Online"
        badgeProps={{ 'aria-label': 'Online', className: 'bg-success', role: 'img' }}
        fallback="CN"
        size="lg"
        src={src}
      />

      <Avatar
        alt="Verified"
        badge={<Check />}
        classNames={{ badge: 'bg-info text-info-foreground' }}
        fallback="CN"
        size="2xl"
        src={src}
      />
    </div>
  );
};

export default AvatarStatus;
