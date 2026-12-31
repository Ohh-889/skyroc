'use client';

import { Empty } from '@skyroc/web-ui';
import { Inbox } from 'lucide-react';

const EmptyIcon = () => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Empty
        className="border"
        description="The default media is rendered as is."
        media={<Inbox className="text-muted-foreground size-12" />}
        title="Default media"
      />

      <Empty
        className="border"
        description="The icon media sits in a tinted square."
        media={<Inbox />}
        mediaVariant="icon"
        title="Icon media"
      />
    </div>
  );
};

export default EmptyIcon;
