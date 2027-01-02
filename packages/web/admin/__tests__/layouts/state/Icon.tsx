interface IconProps {
  /** Expose the icon name as its accessible name and skip remote requests in tests. 以无障碍名称暴露图标名，测试时不发起远程图标请求。 */
  icon: string;
}

export const Icon = (props: IconProps) => {
  const { icon } = props;

  return (
    <span
      role="img"
      aria-label={icon}
    />
  );
};
