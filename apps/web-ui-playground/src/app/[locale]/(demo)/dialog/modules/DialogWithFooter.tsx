'use client';

import { Button, Dialog, DialogAction, DialogClose, Input, Label } from '@skyroc/web-ui';

const DialogWithFooter = () => {
  return (
    <Dialog
      description="They will receive an email with a link to join the project."
      title="Invite member"
      trigger={<Button variant="plain">Invite member</Button>}
      footer={
        <>
          <DialogClose>
            <Button variant="plain">Cancel</Button>
          </DialogClose>

          <DialogAction>Send invite</DialogAction>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="invite-email">Email</Label>

        <Input
          id="invite-email"
          placeholder="name@example.com"
          type="email"
        />
      </div>
    </Dialog>
  );
};

export default DialogWithFooter;
