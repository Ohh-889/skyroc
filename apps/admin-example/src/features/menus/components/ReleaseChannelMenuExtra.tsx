import { Tooltip } from 'antd';

interface ReleaseChannelMenuExtraProps {
  /** 菜单标题，用于生成可访问名称。 */
  title?: string;
}

const ReleaseChannelMenuExtra = (props: ReleaseChannelMenuExtraProps) => {
  const { title = 'menu' } = props;

  return (
    <Tooltip title="当前版本信息">
      <span
        aria-label={`${title} release channel`}
        className="inline-flex h-18px items-center gap-4px rounded-full bg-secondary px-6px text-11px text-secondary font-medium leading-none"
      >
        <span className="size-5px rounded-full bg-success" />
        <span>v3</span>
      </span>
    </Tooltip>
  );
};

export default ReleaseChannelMenuExtra;
