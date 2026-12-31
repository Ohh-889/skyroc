'use client';

import { Button, Dialog, Input, Label } from '@skyroc/web-ui';

const DialogBasic = () => {
  return (
    <Dialog
      description="Update your public name and contact email."
      okText="Save"
      title="Edit profile"
      trigger={<Button variant="plain">Edit profile</Button>}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-name">Name</Label>

          <Input
            defaultValue="Skyroc"
            id="profile-name"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-email">Email</Label>

          <Input
            id="profile-email"
            placeholder="name@example.com"
            type="email"
          />
        </div>
      </div>
    </Dialog>
  );
};

export default DialogBasic;
