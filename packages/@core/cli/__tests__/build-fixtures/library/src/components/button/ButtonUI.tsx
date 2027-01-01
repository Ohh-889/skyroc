import { buttonVariants } from './button-variants';
import type { ButtonProps } from './types';

const Button = (props: ButtonProps) => {
  const { loading = false, shape } = props;

  return <button className={buttonVariants({ shape }).root()}>{loading}</button>;
};

export default Button;
