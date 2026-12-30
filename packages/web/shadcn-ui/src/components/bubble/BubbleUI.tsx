import BubbleContent from './BubbleContent';
import BubbleReactions from './BubbleReactions';
import BubbleRoot from './BubbleRoot';
import type { BubbleProps } from './types';

const BubbleUI = (props: BubbleProps) => {
  const { children, className, classNames, contentProps, reactions, reactionsProps, ref, size, ...rest } = props;

  return (
    <BubbleRoot
      {...rest}
      className={className || classNames?.root}
      ref={ref}
    >
      <BubbleContent
        className={classNames?.content}
        size={size}
        {...contentProps}
      >
        {children}
      </BubbleContent>

      {reactions ? (
        <BubbleReactions
          className={classNames?.reactions}
          size={size}
          {...reactionsProps}
        >
          {reactions}
        </BubbleReactions>
      ) : null}
    </BubbleRoot>
  );
};

BubbleUI.displayName = 'BubbleUI';

export default BubbleUI;
