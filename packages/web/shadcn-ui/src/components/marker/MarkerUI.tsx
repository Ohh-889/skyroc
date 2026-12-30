import MarkerContent from './MarkerContent';
import MarkerIcon from './MarkerIcon';
import MarkerRoot from './MarkerRoot';
import type { MarkerProps } from './types';

const MarkerUI = (props: MarkerProps) => {
  const { children, className, classNames, contentProps, icon, iconProps, ref, ...rest } = props;

  return (
    <MarkerRoot
      {...rest}
      className={className || classNames?.root}
      ref={ref}
    >
      {icon ? (
        <MarkerIcon
          className={classNames?.icon}
          {...iconProps}
        >
          {icon}
        </MarkerIcon>
      ) : null}

      {children ? (
        <MarkerContent
          className={classNames?.content}
          {...contentProps}
        >
          {children}
        </MarkerContent>
      ) : null}
    </MarkerRoot>
  );
};

MarkerUI.displayName = 'MarkerUI';

export default MarkerUI;
