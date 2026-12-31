'use client';

import { AlertDialog, Button } from '@skyroc/web-ui';
import { Trash2 } from 'lucide-react';

const AlertDialogWithMedia = () => {
  return (
    <AlertDialog
      description="This will permanently delete the project and all of its data."
      media={<Trash2 />}
      mediaProps={{ className: 'bg-destructive/10 text-destructive' }}
      okButtonProps={{ color: 'destructive' }}
      okText="Delete"
      title="Delete project?"
      trigger={
        <Button
          color="destructive"
          variant="outline"
        >
          With Media
        </Button>
      }
    />
  );
};

export default AlertDialogWithMedia;
