import { Tooltip } from 'antd';

interface NewFeatureMenuExtraProps {
  /** 菜单标题，用于生成可访问名称。 */
  title?: string;
}

const NewFeatureMenuExtra = (props: NewFeatureMenuExtraProps) => {
  const { title = 'menu' } = props;

  return (
    <Tooltip title="新功能">
      <span
        aria-label={`${title} new feature`}
        className="inline-flex h-18px items-center rounded-full bg-primary-50 px-6px text-10px text-primary-700 font-semibold leading-none dark:bg-primary-950 dark:text-primary-200"
      >
        NEW
      </span>
    </Tooltip>
  );
};

export default NewFeatureMenuExtra;
