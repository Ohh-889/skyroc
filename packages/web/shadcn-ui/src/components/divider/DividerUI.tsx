'use client';

import React from 'react';
import DividerLabel from './DividerLabel';
import DividerRoot from './DividerRoot';
import type { DividerProps } from './types';

const DividerUI = React.forwardRef<HTMLDivElement, DividerProps>((props, ref) => {
  const { align, children, className, classNames, leading, orientation, size, trailing, ...rest } = props;

  const hasLabel = Boolean(children || leading || trailing);

  return (
    <DividerRoot
      className={className || classNames?.root}
      orientation={orientation}
      {...rest}
      ref={ref}
    >
      {hasLabel ? (
        <DividerLabel
          align={align}
          className={classNames?.label}
          orientation={orientation}
          size={size}
        >
          {leading}
          {children}
          {trailing}
        </DividerLabel>
      ) : null}
    </DividerRoot>
  );
});

DividerUI.displayName = 'DividerUI';

export default DividerUI;
