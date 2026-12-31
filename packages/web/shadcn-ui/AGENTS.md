# Using @skyroc/web-ui

These rules are for coding agents in projects that **use** this package, and are published with it. To work on the library itself, read the `AGENTS.md` files at the root of the repository and in `packages/web`.

1. Do not write components from memory. The names resemble shadcn/ui, but the API differs.
2. Import from `@skyroc/web-ui`. If the component's source was copied into the project with the shadcn CLI, import that copy instead and treat its source as the reference.
3. Prefer the complete component, such as `<Dialog title trigger onOk>`, `<Select items>` or `<Tabs items>`. Compose the parts only when the complete one cannot express the layout.
4. `variant` is the look and `color` is the meaning: `<Button color="destructive" variant="outline">`. There is no `variant="destructive"` or `variant="default"` on `Button`.
5. Put icons in `leading` and `trailing`. With `asChild`, put them inside the child.
6. Sizes are `xs`, `sm`, `md`, `lg`, `xl` and `2xl`. There is no `size="icon"`; use `ButtonIcon` with an `aria-label`.
7. In a form, pass the control as the child of `FormField`. `Switch` and `Checkbox` need `valuePropName="checked"` and `trigger="onCheckedChange"`; `Select` needs `trigger="onValueChange"`.
8. Buttons inside a form submit it. Pass `type="button"` for other actions.
9. Use semantic classes such as `bg-background` and `text-muted-foreground`, not hex values or palette classes.
10. Run the type checker after editing.

## References

- `DESIGN.md` in this package: colors, sizes, page patterns, and which overlay to use.
- One component: `src/components/<name>/README.md` in this package, or `https://web-ui-docs.skyroc.me/components/<name>.mdx`, such as `alert-dialog.mdx`.
- All pages: `https://web-ui-docs.skyroc.me/llms.txt`.
- The type declarations in `dist` always match the installed version. If they disagree with a page, trust them.
