'use client';

import { Spinner } from '@skyroc/web-ui';

const colors = [
  'text-primary',
  'text-destructive',
  'text-success',
  'text-warning',
  'text-info',
  'text-muted-foreground'
];

const SpinnerColor = () => {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {colors.map(color => (
        <Spinner
          className={color}
          key={color}
          size="xl"
        />
      ))}
    </div>
  );
};

export default SpinnerColor;
