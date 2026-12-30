import { cn } from '@skyroc/utils';
import { textareaVariants } from './textarea-variants';
import type { TextareaContentProps } from './types';

const TextareaContent = (props: TextareaContentProps) => {
  const { className, ref, size, ...rest } = props;

  const { content } = textareaVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <textarea
      className={mergedCls}
      data-size={size}
      data-slot="textarea"
      ref={ref}
      {...rest}
    />
  );
};

TextareaContent.displayName = 'TextareaContent';

export default TextareaContent;
