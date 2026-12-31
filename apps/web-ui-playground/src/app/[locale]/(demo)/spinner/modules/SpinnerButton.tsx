'use client';

import { Button, Spinner } from '@skyroc/web-ui';

const SpinnerButton = () => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        disabled
        leading={<Spinner />}
      >
        Saving...
      </Button>

      <Button
        disabled
        color="secondary"
        leading={<Spinner />}
      >
        Processing
      </Button>

      <Button
        disabled
        trailing={<Spinner />}
        variant="plain"
      >
        Loading
      </Button>
    </div>
  );
};

export default SpinnerButton;
