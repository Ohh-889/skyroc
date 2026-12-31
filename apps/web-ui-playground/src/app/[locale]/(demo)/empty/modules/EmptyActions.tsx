'use client';

import { Button, Empty } from '@skyroc/web-ui';
import { FolderPlus } from 'lucide-react';

const EmptyActions = () => {
  return (
    <Empty
      className="border"
      description="Create your first project to get started, or import an existing one."
      media={<FolderPlus />}
      mediaVariant="icon"
      title="No projects yet"
    >
      <div className="flex gap-2">
        <Button>Create project</Button>

        <Button variant="plain">Import project</Button>
      </div>
    </Empty>
  );
};

export default EmptyActions;
