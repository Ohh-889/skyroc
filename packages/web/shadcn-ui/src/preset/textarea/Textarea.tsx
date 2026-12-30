'use client';

import TextareaUI from '../../components/textarea/TextareaUI';
import type { TextareaProps } from '../../components/textarea/types';
import { useComponentConfig } from '../config-provider/context';

const Textarea = (props: TextareaProps) => {
  const config = useComponentConfig('textarea');

  const mergedProps = {
    ...config,
    ...props
  };

  return <TextareaUI {...mergedProps} />;
};

Textarea.displayName = 'Textarea';

export default Textarea;
