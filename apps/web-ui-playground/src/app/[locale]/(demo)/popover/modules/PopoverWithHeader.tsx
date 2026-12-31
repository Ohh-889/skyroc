'use client';

import { Button, Input, Popover } from '@skyroc/web-ui';

const PopoverWithHeader = () => {
  return (
    <Popover
      className="w-72"
      description="Set the dimensions for the layer."
      title="Dimensions"
      trigger={<Button variant="plain">With Header</Button>}
    >
      <Input
        aria-label="Width"
        defaultValue="100%"
      />
    </Popover>
  );
};

export default PopoverWithHeader;
