# Choose a component

Start from what the user is trying to do, not from how it looks.

## Actions and state

| Intent                                      | Use                               |
| ------------------------------------------- | --------------------------------- |
| Run an action once                          | `Button`                          |
| Keep a tool pressed, such as bold           | `Toggle`; `ToggleGroup` for a set |
| Turn a setting on or off immediately        | `Switch`                          |
| Accept terms, or save an option with a form | `Checkbox`                        |
| Several actions behind one button           | `DropdownMenu`                    |
| Actions on right-click                      | `ContextMenu`                     |
| An application menu bar                     | `Menubar`                         |

## Picking a value

| Intent                              | Use                                              |
| ----------------------------------- | ------------------------------------------------ |
| One of a few, all visible           | `RadioGroup`; `RadioCardGroup` with descriptions |
| One of many                         | `Select`                                         |
| One of many, with search            | `Combobox`                                       |
| Several                             | `CheckboxGroup`                                  |
| Switch a view, time range or filter | `Segment`                                        |
| Switch between panels of content    | `Tabs`                                           |
| A number                            | `NumberInput`; `Slider` for a rough value        |
| A date or range                     | `Calendar`, usually in a `Popover`               |

`Select` and `Combobox` hold a single value. There is no built-in multi-select or date picker field.

## Text input

| Intent                            | Use          |
| --------------------------------- | ------------ |
| One line                          | `Input`      |
| Several lines                     | `Textarea`   |
| Password                          | `Password`   |
| Verification code                 | `InputOTP`   |
| Buttons or text inside the border | `InputGroup` |

## Overlays

| Intent                                  | Use             |
| --------------------------------------- | --------------- |
| Name or explain a control               | `Tooltip`       |
| Preview on hover                        | `HoverCard`     |
| Small form or options next to a control | `Popover`       |
| Short task in the center                | `Dialog`        |
| Confirm an important action             | `AlertDialog`   |
| Details or a longer form at the side    | `Drawer`        |
| Mobile panel that can be dragged closed | `BottomSheet`   |
| Command palette                         | `CommandDialog` |

`Tooltip` and `HoverCard` do not work on touch, so never put essential content in them.

## Showing information

| Intent                                        | Use                          |
| --------------------------------------------- | ---------------------------- |
| Status, category or attribute                 | `Tag`                        |
| Dot or count on the corner of another element | `Badge`                      |
| A lasting message in the page                 | `Alert`                      |
| Brief result of an action                     | `message`                    |
| Event with a title and detail                 | `notification`               |
| Rows with title, description and actions      | `List`                       |
| Long lists and grids                          | `VirtualList`, `VirtualGrid` |
| Hierarchy                                     | `Tree`                       |
| Grouped content with a title                  | `Card`                       |
| Code or a diff                                | `CodeBlock`                  |

There is no data table component. Use a semantic `<table>`, or the table library the project already has.

## Waiting and empty

| Situation            | Use                                 |
| -------------------- | ----------------------------------- |
| Content is loading   | `Skeleton`                          |
| An action is running | `loading` on `Button`, or `Spinner` |
| Progress is known    | `Progress`                          |
| Nothing to show      | `Empty`                             |

## Navigation

| Intent                     | Use              |
| -------------------------- | ---------------- |
| Site navigation with links | `NavigationMenu` |
| Position in a hierarchy    | `Breadcrumb`     |
| Pages of results           | `Pagination`     |
| App shell with a sidebar   | `Layout`         |

## Chat

`MessageScroller` scrolls, `ChatMessage` places the avatar and side, `Bubble` is the surface. Add `Attachment` for files and `Marker` for dates and system notes.
