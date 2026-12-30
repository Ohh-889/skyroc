'use client';

import FormComputedFieldUI from '../../components/form/FormComputedField';
import type { FormComputedFieldProps } from '../../components/form/types';
import { useComponentConfig } from '../config-provider/context';

const FormComputedField = <Values = any,>(props: FormComputedFieldProps<Values>) => {
  const config = useComponentConfig('formField');

  const mergedProps = {
    ...config,
    ...props
  };

  return <FormComputedFieldUI {...mergedProps} />;
};

FormComputedField.displayName = 'FormComputedField';

export default FormComputedField;
