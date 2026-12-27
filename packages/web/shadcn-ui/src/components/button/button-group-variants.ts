import { tv } from 'tailwind-variants';

export const buttonGroupVariants = tv({
  base: [
    'inline-flex w-fit max-w-full items-stretch has-[>[data-slot=button-group]]:gap-2',
    '*:focus-within:relative *:focus-within:z-10'
  ],

  variants: {
    orientation: {
      // 外层只负责子组间距。拼接时跳过 Radix Select 在表单内追加的隐藏 select。
      horizontal: [
        'not-has-[>[data-slot=button-group]]:*:not-first:rounded-s-none',
        'not-has-[>[data-slot=button-group]]:*:has-[~:not(select[aria-hidden=true])]:rounded-e-none',
        'not-has-[>[data-slot=button-group]]:*:has-[~:not(select[aria-hidden=true])]:border-e-0',
        '[&>:is(input,[data-slot=input-root],[data-slot=input-group])]:min-w-0',
        '[&>:is(input,[data-slot=input-root],[data-slot=input-group])]:flex-1',
        '[&>[data-slot=input-root]>input]:min-w-0',
        '[&>[data-slot=select-trigger].w-full]:w-fit'
      ],
      vertical: [
        'flex-col',
        'not-has-[>[data-slot=button-group]]:*:not-first:rounded-t-none',
        'not-has-[>[data-slot=button-group]]:*:has-[~:not(select[aria-hidden=true])]:rounded-b-none',
        'not-has-[>[data-slot=button-group]]:*:has-[~:not(select[aria-hidden=true])]:border-b-0'
      ]
    }
  },
  defaultVariants: {
    orientation: 'horizontal'
  }
});
