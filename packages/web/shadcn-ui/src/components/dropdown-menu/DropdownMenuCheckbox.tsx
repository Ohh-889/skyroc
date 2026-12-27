import DropdownMenuUI from './DropdownMenuUI';
import type { DropdownMenuCheckboxProps } from './types';

const DropdownMenuCheckbox = (props: DropdownMenuCheckboxProps) => {
  const {
    children,
    className,
    classNames,
    contentProps,
    defaultOpen,
    dir,
    items,
    modal,
    onOpenChange,
    open,
    size,
    ...rest
  } = props;

  return (
    <DropdownMenuUI
      className={className}
      classNames={classNames}
      contentProps={contentProps}
      defaultOpen={defaultOpen}
      dir={dir}
      items={[{ ...rest, children: items, type: 'checkbox' }]}
      modal={modal}
      open={open}
      size={size}
      onOpenChange={onOpenChange}
    >
      {children}
    </DropdownMenuUI>
  );
};

export default DropdownMenuCheckbox;
