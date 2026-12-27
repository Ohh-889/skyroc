import type { HTMLComponentProps } from '../../types/shared';
import type { ButtonProps } from '../button';
import type { InputGroupAddonAlign } from './input-group-variants';

/**
 * Props for the InputGroup component. A bordered container that combines an input or textarea with addons such as
 * icons, text and buttons. Set `size` here once: it controls the height, text size and padding of the parts inside.
 *
 * @example
 *   ```tsx
 *   <InputGroup>
 *     <InputGroupInput placeholder="Search..." />
 *     <InputGroupAddon>
 *       <SearchIcon />
 *     </InputGroupAddon>
 *     <InputGroupAddon align="inline-end">
 *       <InputGroupButton>Search</InputGroupButton>
 *     </InputGroupAddon>
 *   </InputGroup>;
 *   ```;
 *
 * @example
 *   ```tsx
 *   // Toolbar below a textarea
 *   <InputGroup>
 *     <InputGroupTextarea placeholder="Ask anything..." />
 *     <InputGroupAddon align="block-end">
 *       <InputGroupText>0 / 280</InputGroupText>
 *       <InputGroupButton className="ms-auto">Send</InputGroupButton>
 *     </InputGroupAddon>
 *   </InputGroup>;
 *   ```;
 */
export type InputGroupProps = HTMLComponentProps<'div'>;

/**
 * Props for the InputGroupAddon component. Holds icons, text or buttons next to the control. Clicking empty space in it
 * focuses the control.
 */
export interface InputGroupAddonProps extends HTMLComponentProps<'div'> {
  /**
   * Where the addon sits relative to the control. `inline-*` keeps it on the same line; `block-*` gives it its own full
   * row above or below. Written in logical directions, so `inline-start` is on the right in RTL.
   *
   * @default 'inline-start'
   */
  align?: InputGroupAddonAlign;
}

/** Props for the InputGroupText component. Muted text or icon content inside an addon, such as a unit or a prefix. */
export type InputGroupTextProps = HTMLComponentProps<'span'>;

/** Props for the InputGroupButton component. A compact ghost button sized to fit inside an addon. */
export type InputGroupButtonProps = ButtonProps;

/** Props for the InputGroupInput component. A borderless input that fills the remaining space in the group. */
export type InputGroupInputProps = Omit<HTMLComponentProps<'input'>, 'size'>;

/** Props for the InputGroupTextarea component. A borderless textarea that grows with its content. */
export type InputGroupTextareaProps = HTMLComponentProps<'textarea'>;

export type { InputGroupAddonAlign };
