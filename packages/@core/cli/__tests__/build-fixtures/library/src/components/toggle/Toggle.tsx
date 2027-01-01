interface ToggleProps {
  pressed: boolean;
}

const Toggle = (props: ToggleProps) => {
  const { pressed } = props;

  return <button aria-pressed={pressed} />;
};

export default Toggle;
