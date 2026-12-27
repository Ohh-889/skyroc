import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { ClassValue, StyledComponentProps, ThemeSize } from '../../types/shared';
import type { PopoverContentProps } from '../popover';

/** Class names for different parts of the combobox. */
export type ComboboxClassNames = Partial<
  Record<
    | 'content'
    | 'empty'
    | 'group'
    | 'groupLabel'
    | 'input'
    | 'inputIcon'
    | 'inputWrapper'
    | 'item'
    | 'itemIndicator'
    | 'list'
    | 'trigger'
    | 'triggerIcon'
    | 'value',
    ClassValue
  >
>;

/** A selectable option in the combobox. */
export interface ComboboxOptionData {
  /** Whether the option can be selected. */
  disabled?: boolean;
  /**
   * Extra words to match when searching. The option's `value`, and its `label` when it is a string, are always
   * searched.
   */
  keywords?: string[];
  /** Content shown in the list and in the trigger once selected. */
  label: ReactNode;
  /** Icon or element shown before the label. */
  leading?: ReactNode;
  /** Unique value reported by `onValueChange`. */
  value: string;
}

/** A labelled group of options. */
export interface ComboboxGroupData {
  /** Options inside the group. */
  children: ComboboxOptionData[];
  /** Heading shown above the group. */
  label?: ReactNode;
}

/** An item of the combobox `items` list: an option, or a group of options. */
export type ComboboxItemData = ComboboxOptionData | ComboboxGroupData;

/** Props for a single option row. 单个选项行的属性。 */
export interface ComboboxItemProps {
  /** Class names for the row and its check mark. 选项行与勾选图标的类名。 */
  classNames?: Pick<ComboboxClassNames, 'item' | 'itemIndicator'>;
  /** Called with the option's value when it is chosen. 选中时以选项的 value 调用。 */
  onSelect: (value: string) => void;
  /** The option to render. 要渲染的选项。 */
  option: ComboboxOptionData;
  /** Whether this option is the current value. 是否为当前选中项。 */
  selected: boolean;
  /** Size passed down from the combobox. 由 combobox 传入的尺寸。 */
  size?: ThemeSize;
}

/** Props for an entry of `items`, rendered as an option or a group. `items` 中一项的属性，渲染为选项或分组。 */
export interface ComboboxOptionProps extends Pick<ComboboxItemProps, 'onSelect' | 'size'> {
  /** Class names shared by every option and group. 所有选项与分组共用的类名。 */
  classNames?: ComboboxClassNames;
  /** The option or group to render. 要渲染的选项或分组。 */
  item: ComboboxItemData;
  /** The current value, used to mark the selected option. 当前值，用于标记选中项。 */
  value: string;
}

/** Props for the button that opens the list. 打开列表的触发按钮的属性。 */
export interface ComboboxTriggerProps extends StyledComponentProps<
  Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'value'>
> {
  /** Class names for the trigger, its text and its icon. 触发器、文字与图标的类名。 */
  classNames?: Pick<ComboboxClassNames, 'trigger' | 'triggerIcon' | 'value'>;
  /** Text shown when nothing is selected. 未选中时显示的内容。 */
  placeholder?: ReactNode;
  /** The selected option, if any. 当前选中的选项。 */
  selected?: ComboboxOptionData;
}

/**
 * Props for the Combobox component. A select with a search box: the trigger opens a popover listing `items`, filtered
 * as the user types. Selecting the current value again clears it.
 *
 * @example
 *   ```tsx
 *   <Combobox
 *     placeholder="Select framework..."
 *     items={[
 *       { label: 'Next.js', value: 'next' },
 *       { label: 'Remix', value: 'remix' },
 *       { label: 'Astro', value: 'astro' }
 *     ]}
 *     onValueChange={setFramework}
 *   />;
 *   ```;
 */
export interface ComboboxProps extends StyledComponentProps<
  Omit<ComponentPropsWithoutRef<'button'>, 'defaultValue' | 'onChange' | 'value'>
> {
  /** Class names for customizing different parts of the combobox. */
  classNames?: ComboboxClassNames;
  /** Props for the popover content holding the list. */
  contentProps?: Omit<PopoverContentProps, 'children'>;
  /** Whether the list is open on first render, when uncontrolled. */
  defaultOpen?: boolean;
  /** The value selected on first render, when uncontrolled. */
  defaultValue?: string;
  /**
   * Content shown when no option matches the search.
   *
   * @default 'No results.'
   */
  empty?: ReactNode;
  /** Options to choose from. An entry with `children` renders as a group. */
  items: ComboboxItemData[];
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called with the new value when the selection changes; `''` when it is cleared. */
  onValueChange?: (value: string) => void;
  /** Whether the list is open, when controlled. */
  open?: boolean;
  /**
   * Text shown in the trigger when nothing is selected.
   *
   * @default 'Select...'
   */
  placeholder?: ReactNode;
  /**
   * Placeholder of the search box.
   *
   * @default 'Search...'
   */
  searchPlaceholder?: string;
  /** The selected value, when controlled. */
  value?: string;
}
