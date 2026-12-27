import type { ComponentProps } from 'react';
import type {
  HTMLComponentProps,
  PrimitiveProps,
  StyledComponentProps,
  ThemeColor,
  ThemeOrientation
} from '../../types/shared';
import type { DividerRootProps } from '../divider';
import type { IconProps } from '../icon';
import type { ButtonShadow, ButtonShape, ButtonVariant } from './button-variants';

/**
 * Props for the Button component. A versatile button element with support for variants, colors, loading states, and
 * icons.
 *
 * @example
 *   ```jsx
 *   <Button
 *     variant="solid"
 *     color="primary"
 *     shape="rounded"
 *     leading={<PlusIcon />}
 *     trailing={<ChevronIcon />}
 *     loading={isLoading}
 *   >
 *     Click me
 *   </Button>;
 *   ```;
 */
export interface ButtonProps extends Pick<PrimitiveProps, 'asChild'>, StyledComponentProps<ComponentProps<'button'>> {
  /** The color theme of the button (e.g., primary, secondary, destructive, success). */
  color?: ThemeColor;
  /** If true, the button width and height fit its content, with small even padding. */
  fitContent?: boolean;
  /** Content or icon displayed at the start of the button (before text). */
  leading?: React.ReactNode;
  /** If true, displays a loading indicator and disables the button. */
  loading?: boolean;
  /** Shadow variant for the button (e.g., none, sm, md, lg). */
  shadow?: ButtonShadow;
  /** The shape variant of the button (e.g., square, rounded, pill). */
  shape?: ButtonShape;
  /** Content or icon displayed at the end of the button (after text). */
  trailing?: React.ReactNode;
  /** The visual style variant of the button (e.g., solid, outline, ghost). */
  variant?: ButtonVariant;
}

/**
 * Props for the ButtonGroup component. Container for grouping multiple buttons together with consistent spacing.
 *
 * @example
 *   ```jsx
 *   <ButtonGroup orientation="horizontal">
 *     <Button>Previous</Button>
 *     <Button>Next</Button>
 *   </ButtonGroup>;
 *   ```;
 */
export interface ButtonGroupProps extends StyledComponentProps<React.HTMLAttributes<HTMLDivElement>> {
  /** Direction of button group layout (horizontal or vertical). */
  orientation?: ThemeOrientation;
}

/** 按钮组中的静态文字、图标或表单标签。 */
export interface ButtonGroupTextProps extends Omit<HTMLComponentProps<'div'>, 'size'> {
  /** 将样式和属性合并到唯一子元素，可配合 label 关联输入框。 */
  asChild?: boolean;
}

/** 按钮之间的分隔线，默认竖向拉伸，仅作装饰。 */
export type ButtonGroupSeparatorProps = Omit<DividerRootProps, 'size'>;

/**
 * Props for the ButtonIcon component. A specialized button variant that displays primarily an icon with optional
 * leading/trailing content. Extends ButtonProps with icon-specific configuration.
 *
 * @example
 *   ```jsx
 *   <ButtonIcon
 *     icon="lucide:bell"
 *     iconProps={{ width: 20, height: 20 }}
 *     variant="ghost"
 *   />;
 *   ```;
 */
export interface ButtonIconProps extends ButtonProps {
  /** Iconify icon name or icon data. Pass an icon element as `children` instead. */
  icon?: IconProps['icon'];
  /** Additional props to pass to the Icon component. */
  iconProps?: Omit<IconProps, 'icon'>;
}

export type { ButtonShadow, ButtonShape, ButtonVariant };
