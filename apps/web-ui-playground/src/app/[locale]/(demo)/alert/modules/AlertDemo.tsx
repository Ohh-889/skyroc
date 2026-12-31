'use client';

import { Alert } from '@skyroc/web-ui';
import { CheckCircle2Icon, InfoIcon } from 'lucide-react';

const AlertDemo = () => {
  return (
    <div className="grid w-full max-w-md items-start gap-4">
      <Alert
        description="Your payment of $29.99 has been processed. A receipt has been sent to your email address."
        icon={<CheckCircle2Icon />}
        title="Payment successful"
        variant="pure"
      />

      <Alert
        description="We've added dark mode support. You can enable it in your account settings."
        icon={<InfoIcon />}
        title="New feature available"
        variant="pure"
      />
    </div>
  );
};

export default AlertDemo;
