import { forwardRef } from 'react';
import AttachmentAction from './AttachmentAction';
import AttachmentActions from './AttachmentActions';
import AttachmentContent from './AttachmentContent';
import AttachmentDescription from './AttachmentDescription';
import AttachmentMedia from './AttachmentMedia';
import AttachmentRoot from './AttachmentRoot';
import AttachmentTitle from './AttachmentTitle';
import AttachmentTrigger from './AttachmentTrigger';
import type { AttachmentProps } from './types';

const AttachmentUI = forwardRef<HTMLDivElement, AttachmentProps>((props, ref) => {
  const {
    actions,
    actionsProps,
    children,
    className,
    classNames,
    contentProps,
    description,
    descriptionProps,
    media,
    mediaProps,
    mediaVariant,
    size,
    title,
    titleProps,
    triggerProps,
    ...rest
  } = props;

  const showContent = Boolean(title || description);

  return (
    <AttachmentRoot
      {...rest}
      className={className || classNames?.root}
      ref={ref}
      size={size}
    >
      {media ? (
        <AttachmentMedia
          className={classNames?.media}
          size={size}
          variant={mediaVariant}
          {...mediaProps}
        >
          {media}
        </AttachmentMedia>
      ) : null}

      {showContent ? (
        <AttachmentContent
          className={classNames?.content}
          {...contentProps}
        >
          {title ? (
            <AttachmentTitle
              className={classNames?.title}
              {...titleProps}
            >
              {title}
            </AttachmentTitle>
          ) : null}

          {description ? (
            <AttachmentDescription
              className={classNames?.description}
              size={size}
              {...descriptionProps}
            >
              {description}
            </AttachmentDescription>
          ) : null}
        </AttachmentContent>
      ) : null}

      {actions?.length ? (
        <AttachmentActions
          className={classNames?.actions}
          {...actionsProps}
        >
          {actions.map(({ key, ...action }, index) => (
            <AttachmentAction
              className={classNames?.action}
              key={key ?? index}
              {...action}
            />
          ))}
        </AttachmentActions>
      ) : null}

      {children}

      {triggerProps ? (
        <AttachmentTrigger
          className={classNames?.trigger}
          {...triggerProps}
        />
      ) : null}
    </AttachmentRoot>
  );
});

AttachmentUI.displayName = 'AttachmentUI';

export default AttachmentUI;
