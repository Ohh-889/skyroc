import type { ToggleProps } from '../../components/toggle/Toggle';
import { useComponentConfig } from '../context';

const Switch = (props: ToggleProps) => {
  useComponentConfig('toggle');

  return <button aria-pressed={props.pressed} />;
};

export default Switch;
