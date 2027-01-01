# The Evolution of Skyroc

English | [简体中文](./EVOLUTION_ZH.md)

I started this project to get better at writing code. I still work on it for the same reason.

When I was starting out as a frontend developer, I mostly worked with Vue. I knew my way around React, too, and before long I was using it for all my work. I wanted to learn as fast as I could.

What first caught my eye about [Soybean Admin](https://github.com/soybeanjs/soybean-admin) was how good the pages looked. Then I opened the source and found the code just as elegant. I spent six months working my way through the first version I came across. Meanwhile, Soybean Admin kept evolving. With each update, I went back to see what the authors had changed. I read some of that code over and over.

I couldn't find a React admin template I liked nearly as much. Umi was great for getting an app up and running quickly, but it felt heavy to me at the time. I often felt boxed in by the framework's conventions.

I liked Soybean Admin enough to try “translating” it into React for practice. Back then, I couldn't get access to GPT in China. I wrote that first React version by hand, line by line.

<details>
<summary>How I version Skyroc and what I record here</summary>

Every release that adds a feature gets a version bump.

| Release | Example         | What changes                                                                                                                                                          |
| ------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Major   | `2.5.0 → 3.0.0` | For breaking changes, increment the first number and reset the other two to zero. Start a chapter on the design, the trade-offs, and what upgrading involves.         |
| Minor   | `3.0.0 → 3.1.0` | For backward-compatible features, increment the middle number and reset the last one to zero. Add a section on what's new, when to use it, and why it works that way. |
| Patch   | `3.1.0 → 3.1.1` | For bug fixes only, increment the last number. I skip these releases here.                                                                                            |

</details>

## v0 · Finding a way to add navigation guards to React Router

Routing was the biggest difference I ran into while porting Soybean Admin to React. I spent two full months studying Vue Router's source and dug into React Router's code as well.

The hardest part was reading the code itself. I could trace a navigation from start to finish and still have no idea why the authors had designed it that way. That's where I kept getting stuck.

### v0.2.0 · Using a navigation blocker as a guard

I've long since forgotten how many things I tried. When I came across [`getBlocker`](https://github.com/Ohh-889/skyroc/blob/v0.2.0/packages/simple-router/src/router.tsx#L57-L61) on the React Router instance, I had a simple thought. If it could stop someone from leaving the current page, could I use it to do what Vue Router's `beforeEach` does?

Here's [an example from that release](https://github.com/Ohh-889/skyroc/blob/v0.2.0/src/router/guard/index.ts#L8-L17). When someone clicked an external link in the menu, the guard called `window.open` to open a new window. The admin page needed to stay put, so the guard returned `next(true)`. For an ordinary menu item, it returned `next()`. [`simple-router` translated those calls](https://github.com/Ohh-889/skyroc/blob/v0.2.0/packages/simple-router/src/router.tsx#L111-L122) into the booleans React Router expected. The first blocked navigation and the second let it proceed.

This release also introduced [`parseQuery` and `stringifyQuery`](https://github.com/Ohh-889/skyroc/blob/v0.2.0/packages/simple-router/src/query.ts) so every page could follow the same rules for reading and encoding query parameters.

### v0.3.0 · Navigating browser history

The [router instance](https://github.com/Ohh-889/skyroc/blob/v0.3.0/packages/simple-router/src/router.tsx#L251-L269) gained methods to go back, move a given number of steps through browser history, and replace the current entry. Each page could decide whether a navigation was worth keeping in the user's history.

## v1 · Learning by “translating” Soybean Admin into React

I was new to the job and hadn't formed many opinions of my own about framework design. For each feature, I'd look at how Soybean Admin did it and see if I could do the same in React. At that point I was happy to follow someone else's lead and get it working.

I ported Vue Router's named routes, route matching, and navigation guards to [`@sa/simple-router`](https://github.com/Ohh-889/skyroc/tree/V1/packages/simple-router/src). Inside a React component, you could still call `useRoute()` to read the current route and `useRouter()` to get the router instance. React Router handled navigation and rendering.

At startup, the admin app [registered `beforeEach` and `afterEach` in one place](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/index.ts#L27-L31). Before each navigation, `simple-router` used [`getBlocker`](https://github.com/Ohh-889/skyroc/blob/v1.0.0/packages/simple-router/src/router.ts#L91-L127) to run a guard that [checked whether the user was signed in and had the required role](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/guard/index.ts#L71-L114). Once navigation finished, [a `subscribe` callback](https://github.com/Ohh-889/skyroc/blob/v1.0.0/packages/simple-router/src/router.ts#L153-L161) triggered `afterEach` so the app could update the page title and finish the progress bar.

### v1.0.0 · One page, two tabs

The [v1 tabs demo](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/pages/function/tab/index.tsx#L61-L75) had two buttons. Each ran one of these lines.

```ts
router.push({ name: 'function_multi-tab' });
router.push({ name: 'function_multi-tab', query: { a: '1' } });
```

Both buttons opened the same page. How did we end up with two tabs in the app? The [route matcher](https://github.com/Ohh-889/skyroc/blob/v1.0.0/packages/simple-router/src/matcher/index.ts#L131-L210) looked up the page by name and built two URLs, `/function/multi-tab` and `/function/multi-tab?a=1`. With `meta.multiTab` enabled for [this page](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/elegant/routes.ts#L110-L121), the [tab bar](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/store/slice/tab/shared.ts#L42-L55) included query parameters in the tab's identity. Turn that option off and both URLs share one tab.

That's how closely I followed the original project. Even the decision to let a page open in multiple tabs lived in the route configuration.

### v1.1.0 · Separate permissions for menus and actions

Someone might have access to User Management without permission to delete a user. This release expanded the role and menu management examples. The [role editor](https://github.com/Ohh-889/skyroc/blob/v1.1.0/src/pages/manage/role/modules/role-operate-drawer.tsx#L90-L103) let you grant access to menu items and individual buttons separately. You could reuse the UI in your app and connect it to your own backend to save the changes.

### v1.2.0 · Letting sibling components exchange events

One component sends a notification, another needs to respond, and their parent only handles layout. With [`useEmit` and `useOn`](https://github.com/Ohh-889/skyroc/blob/v1.2.0/packages/hooks/src/use-emitter.ts), the siblings could communicate by event name. The parent didn't have to relay messages, and the listener unsubscribed automatically when its component unmounted.

## v2 · Thinking in React

On March 6, 2025, I [deleted simple-router](https://github.com/Ohh-889/skyroc/commit/ab9d9428e613cd538475833ce7118f787191d5a9). That was pretty much the entire commit message, too.

During those two months of reading router code, I'd been fixated on getting a `beforeEach` hook to work in React Router. By v2, I was starting to see the point of React Router's declarative design. When I sat down to work on access control again, I started with a question. Given this user's sign-in status and permissions, which page should they see?

### v2.0.0 · Removing my router and keeping my Vite plugin

#### What happens when you navigate

Suppose someone opens a protected page without signing in. Both versions need to take them to the sign-in page.

- **v1** used a [navigation guard](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/guard/index.ts#L94-L100) to block the original navigation and start a second one to the sign-in page.
- **v2** let the [root layout](https://github.com/Ohh-889/skyroc/blob/2.0/src/pages/layout.tsx#L104-L122) decide what to render. If the user needed to sign in, it rendered `<Navigate>`. If they had access, it rendered `<Outlet>` to show the matching child page.

[React Router 7](https://github.com/Ohh-889/skyroc/blob/2.0/src/features/router/router.ts#L32-L49) could handle route matching and add routes dynamically. I could retire my own matcher. I'd finally realized that the technology was just a means to an end. Little by little, I reworked the patterns I'd copied straight from Vue.

**Two functions have stayed with me to this day.** It's funny. The more I've learned since then, the less I remember of the source code I spent so long studying. What I do remember is the design of `parseQuery` and `stringifyQuery`. A space in a query string can be written as `+`. So what happens if someone actually types a plus sign? Encode it as `%2B` and you can tell the two apart when you read it back.

When I removed the router, I moved [v1's `query.ts`](https://github.com/Ohh-889/skyroc/blob/v1.2.0/packages/simple-router/src/query.ts) unchanged into [v2's routing directory](https://github.com/Ohh-889/skyroc/blob/2.0/src/features/router/query.ts). Even after the switch to TanStack Router in v3, the [admin app still delegates query string handling](./apps/admin/src/features/router/index.ts) to [those two functions in `@skyroc/utils`](./packages/@core/utils/src/query.ts).

#### Where pages and components belong

React Router's declarative approach had won me over. The way it organized routes back then still bothered me.

Take User Management. As the page grew, I split the search form and the edit drawer into their own components. I wanted them next to the list and detail pages so I could open one folder and see the whole feature. But all four files ended in `.tsx`. How would a route generator know which two were pages and which two to skip?

I loved how the Next.js App Router handled this. You could tell from the directory tree which pages shared a layout, which folders just grouped routes, and which files the router should ignore. I wanted those conventions in a Vite project. I couldn't find a standalone plugin from Next.js that did that, so I wrote [react-auto-route](https://github.com/Ohh-889/react-auto-route).

[I was already using it in v1](https://github.com/Ohh-889/skyroc/blob/v1.0.0/build/plugins/router.ts#L1-L15) under the name `@ohh-889/react-auto-route`. By [v2](https://github.com/Ohh-889/skyroc/blob/2.0/build/plugins/router.ts#L1-L9), the package had become `@soybean-react/vite-plugin-react-router`. I still needed it after removing `simple-router`. React Router handled navigation at runtime. The plugin scanned the pages directory and [generated the route table and type declarations](https://github.com/Ohh-889/react-auto-route/blob/master/src/route-core/index.ts#L52-L64).

In v1, the [list and detail pages](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/elegant/routes.ts#L274-L297) lived in separate folders, `manage/user/` and `manage/user-detail/`. In v2, I could put them together.

```text
src/pages/(base)/
├── layout.tsx
└── manage/user/
    ├── index.tsx
    ├── [id].tsx
    └── modules/
        ├── UserSearch.tsx
        └── UserOperateDrawer.tsx
```

- `(base)` is a route group. Its pages share `layout.tsx`, and `(base)` stays out of the URL.
- In the [generated route table](https://github.com/Ohh-889/skyroc/blob/2.0/src/router/elegant/routes.ts#L212-L234), `index.tsx` maps to the list at `/manage/user` and `[id].tsx` maps to the detail page at `/manage/user/:id`. Neither component in `modules/` gets a route.
- The same directory structure determines the route ID. When you visit `/manage/user/42`, the user ID is `42` and the route ID is `(base)_manage_user_[id]`.

Writing the plugin raised a couple more questions. What should users see while a page loads for the first time? Who handles errors? In v2, the [code the plugin generated](https://github.com/Ohh-889/skyroc/blob/2.0/src/router/elegant/transform.ts#L92-L106) wired `loading.tsx` to React Router's `HydrateFallback` and `error.tsx` to `ErrorBoundary`.

The change affected existing links, too. The detail URL moved from `/manage/user-detail/:id` to `/manage/user/:id`. Anyone upgrading had to decide how to keep old bookmarks and shared links working.

### v2.1.0 · Letting each table decide whether to put filters in the URL

Some lists need a shareable link to the filtered results. On others, a filter only matters while you're on the page. I added the [`isChangeURL` option](https://github.com/Ohh-889/skyroc/blob/v2.1.0/packages/hooks/src/use-table.ts#L91-L99) to `useTable`. With syncing enabled, the table used `replace` to update the URL. You could change the filters ten times and still leave the list with one click of the Back button.

### v2.2.0 · Renaming the project Skyroc Admin and adopting TanStack Query

As I developed my own opinions, the two projects grew further apart. Eventually the React project moved out of the Soybean team and got a new name. The repository was still `soybeanjs/soybean-admin-react` in [v2.1.0](https://github.com/Ohh-889/skyroc/blob/v2.1.0/package.json#L14-L17). By [v2.2.0](https://github.com/Ohh-889/skyroc/blob/v2.2.0/package.json#L14-L17), it was `Ohh-889/skyroc-admin`.

The name Skyroc comes from 天鹏 (Tiānpéng), a great bird soaring through the sky. I chose it to remind myself to hold my code to a high standard and stay at the forefront of frontend development.

I also started rethinking how we managed requests. Up to that point I'd maintained [a version of `useRequest` adapted from ahooks](https://github.com/Ohh-889/skyroc/blob/v2.1.0/src/pages/%28base%29/function/use-request/index.tsx#L63-L66). On a single page, the question was how to fetch again when the parameters changed. Once several pages needed the same data, I had a different question. Where should that data live, and who should update it?

I brought in TanStack Query to manage server state and gradually phased out `useRequest`. For example, [route initialization](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/features/router/initRouter.ts#L17-L22) needs the current user's roles, the [home page](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/pages/%28base%29/home/modules/HeaderBanner.tsx#L10-L13) displays their name, and the [permissions demo](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/pages/%28base%29/function/toggle-auth/index.tsx#L18-L23) reads their profile, too. All three use [the same query key](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/service/hooks/useAuth.ts#L32-L47) to share a cache entry. Each can read just the fields it needs.

The key also tells you which results belong in separate cache entries. [`useUserList`](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/service/hooks/useSystemManage.ts#L50-L55) includes filters and pagination in its key, so page one and page two get their own entries.

### v2.3.0 · Picking up where you left off after signing in again

If your session expires on page three of a list, you'd like to come back to page three. The [function that clears the session](https://github.com/Ohh-889/skyroc/blob/v2.3.0/src/features/auth/auth.ts#L146-L161) started building a return URL from the current path, query string, and fragment. Sign back in with the same account and the URL keeps your page number. [Switch accounts and you go to the home page](https://github.com/Ohh-889/skyroc/blob/v2.3.0/src/features/auth/auth.ts#L82-L94).

### v2.4.0 · Reproducing request failures on demand

Token expiry, forced sign-outs, and simultaneous request failures can be hard to reproduce on demand. The new [request demo](https://github.com/Ohh-889/skyroc/blob/v2.4.0/src/pages/%28base%29/function/request/index.tsx) let developers trigger each case to check the refresh logic and spot duplicate notifications.

This release also moved [fetching and transforming routes from the backend](https://github.com/Ohh-889/skyroc/blob/v2.4.0/src/features/router/initRouter.ts#L39-L77) into router initialization. Dynamic menus, the home page, and cached pages could all use the same backend configuration.

### v2.5.0 · Configuring routing behavior in the menu editor

This release added a menu management example for the new router. On a [user's detail page](https://github.com/Ohh-889/skyroc/blob/v2.5.0/src/router/elegant/routes.ts#L232-L242), the sidebar should keep User Management highlighted without adding a separate User Details entry. In the [menu editor](https://github.com/Ohh-889/skyroc/blob/v2.5.0/src/pages/%28base%29/manage/menu/modules/menu-operate-modal.tsx#L362-L389), hiding an entry reveals an option to choose which menu item stays highlighted. The example handles the editing UI. Each app supplies the backend call to save the changes.

## v3 · Back to routing, again

In v1, I wanted to bring Vue Router's navigation guards to React. In v2, I learned to think about routing in terms of what React should render. When I got to v3, the first thing I wanted to revisit was how to check permissions.

This time I chose TanStack Router. It worked well with TanStack Query, which I'd been using since v2. What really won me over was the API. Right in the route definition, I could spell out which data I needed to wait for, when to let the user through, and when to redirect.

### v3.0.0 · Checking permissions in routes and sharing state outside React

#### Waiting for permissions before loading a page

Imagine someone opens User Management from a bookmark while the menu is still loading. In v2, the root layout decided whether to render `<Navigate>` or `<Outlet>`. In v3, I moved that decision into [the admin route's `beforeLoad`](./apps/admin-example/src/pages/%28admin%29/layout.tsx). The [route guard](./apps/admin-example/src/features/router/guard.ts) can see the destination URL, the matched parent and child routes, and the user's current sign-in status.

- If the user hasn't signed in, the guard remembers where they were headed and redirects them to the sign-in page.
- If they've signed in but their profile and menus aren't ready, the guard [waits for initialization to finish](./apps/admin-example/src/features/auth/use-auth.ts). In dynamic menu mode, [TanStack Query](./apps/admin-example/src/features/menus/dynamic-routes.ts) fetches the routes from the backend.
- In static mode, the guard [checks the permissions required at each level of the route hierarchy](./packages/web/admin/layouts/features/menus/permissions.ts). In dynamic mode, it checks [which paths the current user can access](./packages/web/admin/layouts/features/menus/use-menus.ts). If access is denied, the user goes to `/403`. The page only continues loading once the checks pass.

This was starting to look a lot like the navigation guards I'd wanted to build years earlier. This time, the router itself gave me a place to wait for asynchronous work and issue redirects. I could focus on the permission rules.

#### Why I stopped maintaining react-auto-route

TanStack Router let me keep the directory structure I liked. In its [Vite plugin](./packages/web/admin-vite/src/plugins/router.ts), I could set `routeToken` to `layout` to identify layout files and use `routeFileIgnorePattern` to skip directories like `components/` and `modules/`. The [root route](./apps/admin-example/src/pages/__root.tsx) defines what to show while a page loads or if something goes wrong.

Take that same user detail page. The filename changed from `[id].tsx` in v2 to [`$id.tsx`](./apps/admin-example/src/pages/%28admin%29/manage/user/$id.tsx) in v3. The URL stayed `/manage/user/42`. Open that file today and you'll see how the page fetches data with TanStack Query, which permissions it requires, and why User Management stays highlighted in the sidebar when you open a user's details.

I'd written a whole plugin just to organize pages this way. TanStack Router now exposed the options I needed, and its authors had thought through many of the details more carefully than I had. That's when I stopped maintaining react-auto-route.

#### I had Zustand in mind and ended up choosing Jotai

Even with Redux Toolkit, I found it tedious to define, read, and update state in Redux. I was going to switch to Zustand, but I liked Jotai's simple API even more. Writing `const [state, setState] = useAtom(authAtom)` in a component feels a lot like using React's `useState`.

Where Jotai really saved me work was outside components. When a token expires and the [request layer refreshes it](./packages/@core/service/src/request/token-refresh.ts), it calls a plain function, `setAuth()`, which updates the sign-in state through `setAtomValue`. [The component's `useAuth()` hook](./apps/admin/src/features/auth/use-auth.ts) subscribes to the same `authAtom`. The refresh logic can stay in the request layer and the UI still updates.

#### Why I split out so many npm packages

At work, I'd often copy a piece of code from one project to another. Whenever I changed one copy, I'd have to go back and update all the others. After doing that enough times, I wanted to put the code I kept reusing into separate npm packages. It was also a chance to build up my own frontend infrastructure.

I've been working with React Native for years, and many of the problems I run into building admin panels for the web come up again on mobile. If both apps have to handle expired sessions, could I write the token refresh logic just once?

In v3, I moved token refresh into [`@skyroc/service`](./packages/@core/service/README.md). Each app decides how to get the user back to the sign-in page if the refresh fails.

- The [web admin app](./apps/admin/src/service/adapter.ts) saves the current URL and passes it along as a return URL when redirecting.
- The [Expo app](./apps/expo-templete/src/service/adapter.ts) clears the sign-in state and lets the route guard take the user to the sign-in page. That avoids redirecting twice.

**How far should reuse go?** At one point in v3, I also put layouts, theming, internationalization, and other parts of the admin app into separate packages. New projects often needed to edit that code directly, so I [moved it back into the admin source tree](./packages/ARCHITECTURE.md#admin-shellwebadmin). [`create-skyroc`](./packages/@core/create-skyroc/README.md) copies it into `src/framework` in each new project.

You can upgrade the request library like any other dependency and edit the layout source directly. The trade-off comes when the upstream layout changes. You have to decide which changes to merge into your project.

#### Why I started building my own component library

It started with some pages for a consumer app. Ant Design worked well for me in admin panels, but it felt heavy for a consumer product. I'd spend hours tweaking the styles and the result would still look like an admin panel.

Once I had AI to help, I was more willing to build my own components. When I build a product for a company, I want it to feel like it belongs to that company. I want control over details as small as how a button looks, how it responds when you hover over it, and what happens when you press it with your finger. Now I can tailor the [web button](./packages/web/shadcn-ui/src/components/button/button-variants.ts) and the [React Native button](./packages/native/ui/src/components/button/button-variants.ts) to the way people interact with each platform.

I want to keep using this library myself and improving it as I go. I'll keep at it until I stop being a programmer, or until the day nobody needs programmers anymore.

#### From typing every line myself to writing code with AI

I typed every line of v1 myself. By v3, AI was writing a lot of the code. I give it the tedious, repetitive work. When something needs designing from scratch, I decide how it should work. Even with a design I came up with myself, I often see it differently when I come back to it a while later. That's when I find better ways to write it.

### v3.1.0 · Treating AI as another user of Web UI

“Add a red, outlined Delete button to the user detail page. Ask for confirmation before deleting the user.”

How much explanation could that possibly need? An AI that knows shadcn/ui might reach for `variant="destructive"` and get the very first prop wrong. In Skyroc, you can choose a [button’s](./packages/web/shadcn-ui/src/components/button/README.md) color and appearance independently. What I want here is `<Button color="destructive" variant="outline">Delete</Button>`.

I could put that in every prompt. But I wrote the library. Why not make those details easy for AI to look up before it starts coding?

#### Getting the components, guides and examples to agree

I went through Web UI from one end to the other. Which defaults can I set through `ConfigProvider`? Which parts can I style through `classNames`? Which element does the `ref` actually point to? The examples need to agree with the code on all of these. All 65 component directories now have guides in English and Chinese. The build also [collects the APIs, examples and design guidance](./packages/@core/cli/src/build) into an index that ships with the npm package at `@skyroc/web-ui/ai`.

I also added components for people building AI applications. Say an answer is still streaming in and I scroll up to check what I asked. It gets annoying pretty quickly if every new word pulls me back to the bottom. With auto-scroll enabled, [`MessageScroller`](./packages/web/shadcn-ui/src/components/message-scroller/README.md) pauses when I scroll away and keeps my place when older messages load. I can use `ChatMessage` for the layout, `Bubble` for the message body and `CodeBlock` for syntax highlighting.

#### How does AI know what to look up, and where?

Back to that Delete button. There’s a problem with handing AI the latest online docs. What if the project uses a version from six months ago? What if someone copied the component into the project and changed it?

I wrote those decisions down in the [`skyroc-web-ui` Skill](./skills/skyroc-web-ui/SKILL.md). Start by checking how nearby pages import their components. For an npm install, look at the guides and types that came with that version. For a local copy, follow the source in the project. Run the type checker when you’re done.

In a terminal, I can run `skyroc info button` with the [CLI](./packages/@core/cli/README.md) to see the props and common mistakes. Through [MCP](./packages/@core/cli/src/mcp/server.ts), an AI assistant doesn’t even need to know the component’s name. It can search for “confirm before deleting,” find [`AlertDialog`](./packages/web/shadcn-ui/src/components/alert-dialog/README.md) and look up its props and examples. Both tools read the same component index in the project.

Even without those tools, an assistant can start with [`llms.txt`](https://web-ui-docs.skyroc.me/llms.txt) on the docs site. For a question about a button, it only needs to follow one link to the relevant Markdown page. The full set is available in [`llms-full.txt`](https://web-ui-docs.skyroc.me/llms-full.txt).

#### Following form changes outside React

I fixed a number of bugs in [`@skyroc/form`](./packages/primitives/filed-form/CHANGELOG.md). When two rows swap places, their errors should move with them. If someone resets the form while an async check is running, a late result shouldn’t bring back an error they just cleared.

The change I’m most interested in is opening up the [field subscriptions](./packages/primitives/filed-form/README.md#custom-hooks) the form uses internally.

Suppose I add an AI assistant to a sign-up form. The server says my email address is already registered, so the assistant suggests I sign in. Then I enter a different address. It would be a little awkward if the assistant kept telling me to sign in.

I can now use `form.subscribeField` to watch just the email field, with `mask` set to `ChangeTag.Value | ChangeTag.Errors`. As soon as the address changes, the page can clear the old suggestion. When the next validation result comes back, the app can decide whether to ask the assistant for help. That decision can happen locally, without sending every keystroke to AI.

The same API can watch several fields or include nested paths with `includeChildren: true`. Calling the returned function unsubscribes the listener. When I’m ready to make the assistant respond to form changes, I won’t have to edit every input’s `onChange` handler.

[Web UI](./packages/web/shadcn-ui/CHANGELOG.md) and [Form](./packages/primitives/filed-form/CHANGELOG.md) both reached `1.0.0`. If you’re upgrading, check both migration guides for the React 19 requirements, renamed props and the new way to read nested form values.

## v4 ideas · If AI can do most frontend development on its own, what do we need Skyroc for?

When I first started this project, I'd open Soybean Admin before building a feature to see how it handled something similar. These days, when I give AI a task, I want it to do the same.

I want Skyroc to give AI infrastructure it can use right away and a clear sense of how we write code in this project.

### Code that AI can write and agents can use

**“Add recent sign-in history to the user detail page.”**

That's the kind of task I might give AI during development. I'd like it to read [the existing page](./apps/admin-example/src/pages/%28admin%29/manage/user/$id.tsx) and [the project's coding conventions](./AGENTS.md#api-naming-conventions) and know where to look for an existing request function. If we do need a new endpoint, it should know how to name the function, cache the query results, and fetch the data on the page. The next time I ask it to add a feature to another page, I shouldn't have to explain those conventions all over again.

**“When did user 42 last sign in?”**

Once the app is running, that might be all someone wants to ask. I'd like the company's agent to answer by calling the same API with the current user's permissions. That's one reason I want to revisit the framework's APIs in v4.

### Rewriting the RuoYi-Vue-Plus 6.0 backend with Hono

I didn't expect to find myself wanting to do another “translation” in v4. In v1, I translated Soybean Admin from Vue to React. This time, I'd like to rewrite the backend of [RuoYi-Vue-Plus 6.0](https://github.com/dromara/RuoYi-Vue-Plus/blob/v6.0.0/README.md) in TypeScript with Hono.

Why Hono? NestJS might be a good fit for an enterprise admin system like this, too. Personally, I find it a little verbose, and it makes a few too many decisions for me. It reminds me of how I felt about Umi back then. I like Hono's simplicity and elegance, and I especially like the freedom it gives me. I can decide how to split up a feature and how to organize the routes and business logic.

Here I am wanting to set rules for AI while wishing frameworks would set fewer rules for me. I think what matters to me is who gets to decide. Once the people building a project have worked out what suits it, they can write it down for both humans and AI to follow. If they find a better way tomorrow, they can change it.

### An enterprise agent that works with different backends

If a company already has a backend and wants to build an agent with Skyroc, should it have to switch to mine first? I want the answer to be no.

I plan to build the agent infrastructure as a separate project that teams at different companies can reuse. I'd like Skyroc to give them a starting point for the project structure, integration with existing identity and permission systems, and a way for the agent to call business functions. Teams could get straight to work on what their own business needs. I'll most likely use **Hono, LangChain, and LangGraph**, though I haven't settled on the stack yet.

**Connecting backends through MCP.** Take the sign-in history example. I'd like to expose “get a user's last sign-in time” as a tool through the Model Context Protocol (MCP). Behind the scenes, it could call my TypeScript API or connect to a user management system a company has used for years. Switch backends and the tool changes how it fetches the data. The agent can keep looking up sign-in history the same way.

**Making frontend actions available as headless tools.** Say a user asks, “Show me only the disabled accounts in this list.” Today they'd select a status in the [search form](./apps/admin-example/src/pages/%28admin%29/manage/user/modules/UserSearch.tsx) and click Search. I'd like to separate the logic for setting filters and refreshing the list from the UI. A button click and an agent's tool call could then run the same code. The agent wouldn't have to hunt for dropdowns and buttons on the page.

### AI components for web and mobile, and a better Electron template

I'd like to add components for AI applications to both the web and React Native libraries. An agent might be looking up sign-in history, have a result ready, or need more information from the user. How should we present each step on a computer? How should people interact with it on a phone? Each platform deserves some thought.

In v4, I'd also like to spend more time on the [existing Electron desktop template](./apps/electron-vite-react/ELECTRON_TEMPLATE_PLAN.md). Window management, local file operations, and app updates come up in almost every desktop product. I want to get those basics right.

## To everyone who's upgraded along the way

Think back to that one user detail page. Upgrading from v1 to v2 meant moving files and changing links. In v3, the filename and the way you defined the route changed again. I can sum that up in a few sentences. If you've already built dozens of pages with Skyroc, every one of those changes takes time to make and test.

**I'm sorry for how much work each major upgrade has put you through.**

I want to maintain Skyroc for a long time and keep it at the forefront of frontend development. Technology changes, and so does my understanding of it. Sooner or later, I'll need to rethink some of these designs. I'll do my best to keep releases within each major version backward compatible so you can pick up new features with confidence. When it's time for the next major version, I'll work to keep breaking changes to a minimum.

<!--
Start each major version with a level-two heading and explain its goals and trade-offs. Use level-three headings for the initial release and subsequent minor releases.
### vX.Y.0 · Summarize the new feature in one sentence
Start with a specific problem users faced. Explain what they can do now, why it works this way, and what to watch for when upgrading.
Keep all features from the same release in one section and link to the relevant source code or release notes. Skip patch releases.
-->
