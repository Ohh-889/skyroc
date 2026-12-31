'use client';

import { Button, Dialog } from '@skyroc/web-ui';

const DialogCloseButton = () => {
  return (
    <div className="flex flex-wrap gap-3">
      <Dialog
        description="A quick look at the latest release."
        okText="Got it"
        showCloseButton={false}
        title="What's new"
        trigger={<Button variant="plain">Hide close button</Button>}
      >
        <div>Dialogs now share the same look as alert dialogs.</div>
      </Dialog>

      <Dialog
        description="Choose how you want to be notified."
        footerProps={{ closeText: 'Cancel', showCloseButton: true }}
        showCloseButton={false}
        okText="Save"
        title="Notification settings"
        trigger={<Button variant="plain">Close in footer</Button>}
      >
        <div>Email notifications are sent once a day.</div>
      </Dialog>
    </div>
  );
};

export default DialogCloseButton;
