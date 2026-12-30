'use client';

import { ListUI } from '../../components/list/ListUI';
import type { ListProps } from '../../components/list/types';
import { useComponentConfig } from '../config-provider/context';

const List = (props: ListProps) => {
  const config = useComponentConfig('list');

  const mergedProps = {
    ...config,
    ...props
  };

  return <ListUI {...mergedProps} />;
};

List.displayName = 'List';

export default List;
