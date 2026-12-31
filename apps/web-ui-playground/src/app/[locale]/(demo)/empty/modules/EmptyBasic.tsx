'use client';

import { Empty } from '@skyroc/web-ui';

const EmptyBasic = () => {
  return (
    <Empty
      className="border"
      description="Messages you receive will show up here."
      title="No messages"
    />
  );
};

export default EmptyBasic;
