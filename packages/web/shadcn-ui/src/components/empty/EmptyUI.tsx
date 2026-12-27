import { forwardRef } from 'react';
import EmptyContent from './EmptyContent';
import EmptyDescription from './EmptyDescription';
import EmptyHeader from './EmptyHeader';
import EmptyMedia from './EmptyMedia';
import EmptyRoot from './EmptyRoot';
import EmptyTitle from './EmptyTitle';
import type { EmptyProps } from './types';

const EmptyUI = forwardRef<HTMLDivElement, EmptyProps>((props, ref) => {
  const {
    children,
    className,
    classNames,
    contentProps,
    description,
    descriptionProps,
    headerProps,
    media,
    mediaProps,
    mediaVariant,
    size,
    title,
    titleProps,
    ...rest
  } = props;

  const showHeader = Boolean(media || title || description);

  return (
    <EmptyRoot
      {...rest}
      className={className || classNames?.root}
      ref={ref}
      size={size}
    >
      {showHeader ? (
        <EmptyHeader
          className={classNames?.header}
          size={size}
          {...headerProps}
        >
          {media ? (
            <EmptyMedia
              className={classNames?.media}
              size={size}
              variant={mediaVariant}
              {...mediaProps}
            >
              {media}
            </EmptyMedia>
          ) : null}

          {title ? (
            <EmptyTitle
              className={classNames?.title}
              size={size}
              {...titleProps}
            >
              {title}
            </EmptyTitle>
          ) : null}

          {description ? (
            <EmptyDescription
              className={classNames?.description}
              size={size}
              {...descriptionProps}
            >
              {description}
            </EmptyDescription>
          ) : null}
        </EmptyHeader>
      ) : null}

      {children ? (
        <EmptyContent
          className={classNames?.content}
          size={size}
          {...contentProps}
        >
          {children}
        </EmptyContent>
      ) : null}
    </EmptyRoot>
  );
});

EmptyUI.displayName = 'EmptyUI';

export default EmptyUI;
