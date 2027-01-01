# Skyroc 的版本演进

[English](./EVOLUTION.md) | 简体中文

最早做这个项目，是为了锻炼自己。现在也是。

刚入行做前端那会儿，我主要写 Vue，React 也会用。后来工作中用的都是 React。那时候我特别想让自己进步得快一点。

最初吸引我的是 [Soybean Admin](https://github.com/soybeanjs/soybean-admin) 的页面。觉得好看，就去翻它的源码，结果发现代码也写得很优雅。光是最早接触的那版源码，我就啃了半年。那段时间 Soybean Admin 也在不断迭代，碰到改过的地方，我又回头去读。同一段代码，就这么看了又看。

可一到 React 这边，我一直没找到一套让我这么喜欢的后台管理模板。Umi 我觉得挺不错，用它做快速开发也很方便。只是对当时的我来说，它太重了，很多地方都得按框架的约定来，写起来总觉得有点束手束脚。

既然这么喜欢 Soybean Admin，干脆自己把它「翻译」成 React，顺便练练手。那时在国内，我还用不上 GPT。最早的 React 版是我一行一行手敲出来的。

<details>
<summary>版本号和记录规则</summary>

每次发布新功能都要升级版本号。

| 版本级别 | 升版示例        | 记录内容                                                                                         |
| -------- | --------------- | ------------------------------------------------------------------------------------------------ |
| 主版本   | `2.5.0 → 3.0.0` | 引入不兼容的变更时，第一位加一，后两位归零。另开一章，写核心设计、取舍和升级影响。               |
| 次版本   | `3.0.0 → 3.1.0` | 新增向后兼容的功能时，第二位加一，第三位归零。在当前章追加一节，写新增能力、使用场景和设计原因。 |
| 补丁版本 | `3.1.0 → 3.1.1` | 仅修复缺陷时，第三位加一，本文不单列。                                                           |

</details>

## v0 · 在 React Router 里找到导航守卫的切入点

把 Soybean Admin 搬到 React 时，两边差别最大的地方就是路由。我花了整整两个月学习 Vue Router 的源码，也去读了 React Router 的源码。

那两个月里，最让我犯难的就是读源码本身。顺着代码看懂一次跳转是怎么走完的，和想明白作者为什么要这样设计，是两件事。我常常卡在后一个问题上。

### v0.2.0 · 用阻止离开页面的 API 实现前置守卫

现在已经记不清当时试过多少种办法了。看到 React Router 路由实例上的 [`getBlocker`](https://github.com/Ohh-889/skyroc/blob/v0.2.0/packages/simple-router/src/router.tsx#L57-L61) 时，我的想法很简单。既然它能阻止用户离开当前页面，那能不能借这个机会，试着做出 Vue Router 里 `beforeEach` 的效果？

看一个[当时就有的例子](https://github.com/Ohh-889/skyroc/blob/v0.2.0/src/router/guard/index.ts#L8-L17)。点到外链菜单时，守卫用 `window.open` 打开新窗口，原来的后台页面要留在原地，所以它返回 `next(true)`。点到普通菜单时，守卫返回 `next()`。[`simple-router` 把这两种选择](https://github.com/Ohh-889/skyroc/blob/v0.2.0/packages/simple-router/src/router.tsx#L111-L122) 转成 React Router 需要的布尔值，前者拦截，后者放行。

同一版还提供了 [`parseQuery` 和 `stringifyQuery`](https://github.com/Ohh-889/skyroc/blob/v0.2.0/packages/simple-router/src/query.ts)，让页面共用一套查询参数解析和编码规则。

### v0.3.0 · 控制浏览器的前进和后退

[路由实例](https://github.com/Ohh-889/skyroc/blob/v0.3.0/packages/simple-router/src/router.tsx#L251-L269) 增加了后退、按步数跳转和替换当前历史记录的能力。页面可以决定一次跳转是否值得保留在浏览历史里。

## v1 · 照猫画虎，把 Soybean Admin「翻译」成 React

那时我入行不久，对框架设计还没有多少自己的想法。遇到一个功能，就先看看 Soybean Admin 是怎么做的，再试着用 React 写出来。说白了就是照猫画虎，先把东西做出来。

我把 Vue Router 里的命名路由、路由匹配和导航守卫搬进了 [`@sa/simple-router`](https://github.com/Ohh-889/skyroc/tree/V1/packages/simple-router/src)。在 React 组件里，依然可以用 `useRoute()` 读当前路由，用 `useRouter()` 拿到路由实例。实际的导航和页面渲染则交给 React Router。

后台启动时，[统一注册 `beforeEach` 和 `afterEach`](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/index.ts#L27-L31)。跳转前，`simple-router` 通过 [`getBlocker`](https://github.com/Ohh-889/skyroc/blob/v1.0.0/packages/simple-router/src/router.ts#L91-L127) 调用前置守卫，[检查登录状态和角色权限](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/guard/index.ts#L71-L114)。导航结束后，[`subscribe` 的回调](https://github.com/Ohh-889/skyroc/blob/v1.0.0/packages/simple-router/src/router.ts#L153-L161) 触发 `afterEach`，由应用更新标题、结束进度条。

### v1.0.0 · 同一个页面，两个页签

在 v1 的[页签示例](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/pages/function/tab/index.tsx#L61-L75) 里，两个按钮分别执行下面两行代码。

```ts
router.push({ name: 'function_multi-tab' });
router.push({ name: 'function_multi-tab', query: { a: '1' } });
```

两个按钮打开的是同一个页面，为什么能留下两个页签？[路由匹配器](https://github.com/Ohh-889/skyroc/blob/v1.0.0/packages/simple-router/src/matcher/index.ts#L131-L210) 根据名字找到页面，拼出 `/function/multi-tab` 和 `/function/multi-tab?a=1`。因为[这个页面](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/elegant/routes.ts#L110-L121) 开启了 `meta.multiTab`，[页签栏](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/store/slice/tab/shared.ts#L42-L55) 会把查询参数算进页签标识。关掉这个选项，同一路径就只对应一个页签。

当时把这个例子搬过来，连「同一个页面要不要多开页签」这样的细节，也沿用了原先的路由配置习惯。

### v1.1.0 · 演示角色、菜单和按钮授权

一个角色可以看到「用户管理」，却未必能删除用户。新版补齐了角色和菜单管理示例，在[角色编辑面板](https://github.com/Ohh-889/skyroc/blob/v1.1.0/src/pages/manage/role/modules/role-operate-drawer.tsx#L90-L103) 中分开配置菜单和按钮权限。业务项目可以沿用这套交互，保存操作仍需接入自己的后端。

### v1.2.0 · 让兄弟组件直接收发事件

一个组件发出通知，另一个组件需要响应，父组件只负责布局。新增的 [`useEmit` 和 `useOn`](https://github.com/Ohh-889/skyroc/blob/v1.2.0/packages/hooks/src/use-emitter.ts) 让发送方和接收方按事件名通信，父组件无需转发消息，接收方卸载时自动取消订阅。

## v2 · 开始按 React 的思路做设计

2025 年 3 月 6 日，我提交了一个改动，标题很短——[删掉 simple-router](https://github.com/Ohh-889/skyroc/commit/ab9d9428e613cd538475833ce7118f787191d5a9)。

当初花两个月啃源码时，我一心想弄明白怎么在 React Router 里也做出一个 `beforeEach`。到了 v2，我才慢慢体会到 React Router 声明式设计的用意。再写权限控制时，我会先问自己，按当前的登录状态和权限，用户应该看到哪个页面？

### v2.0.0 · 删掉自己写的路由库，留下自己写的 Vite 插件

#### 页面该怎么跳转

拿未登录时访问受保护页面来说，两个版本最终都要把用户带到登录页。

- **v1** 在[前置守卫](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/guard/index.ts#L94-L100) 里拦住这次跳转，再发起一次去登录页的导航。
- **v2** 在[根布局](https://github.com/Ohh-889/skyroc/blob/2.0/src/pages/layout.tsx#L104-L122) 里根据鉴权结果决定渲染什么。需要登录就渲染 `<Navigate>`，有权访问就渲染 `<Outlet>`，由它显示当前匹配的子页面。

这样一来，[React Router 7](https://github.com/Ohh-889/skyroc/blob/2.0/src/features/router/router.ts#L32-L49) 可以直接负责路由匹配和动态添加路由，项目也不必再维护一套路由匹配器。技术只是实现目的的一种手段。想明白这一点，当初从 Vue 硬搬过来的写法，我也就陆续改掉了。

**有两个函数倒是一直留到了今天。** 现在懂的东西多了，当初花那么多时间啃过的源码，反而忘得差不多了。真要说还记得什么，大概是 `parseQuery` 和 `stringifyQuery` 的设计。比如网址里的空格可以写成 `+`，那用户真的输入了一个加号怎么办？写入时把它编码成 `%2B`，读回来就能分清两者。

删掉路由库时，[v1 的 `query.ts`](https://github.com/Ohh-889/skyroc/blob/v1.2.0/packages/simple-router/src/query.ts) 原样搬进了 [v2 的路由目录](https://github.com/Ohh-889/skyroc/blob/2.0/src/features/router/query.ts)。到了 v3，路由又换成了 TanStack Router，[Admin 仍然把查询参数的读写](./apps/admin/src/features/router/index.ts) 交给 [`@skyroc/utils` 里的这两个函数](./packages/@core/utils/src/query.ts)。

#### 页面和组件该怎么放

我认同了 React Router 的声明式设计，却一直不喜欢它当时组织路由的方式。

拿用户管理来说，页面稍微大一点，我就会把搜索栏、编辑抽屉拆成单独的组件。我想把它们和列表、详情放在一起，打开一个目录就能看到这个功能的全部代码。可四个文件都是 `.tsx`，自动生成路由时，怎么知道哪两个是页面，哪两个该跳过？

我特别喜欢 Next.js App Router 对这件事的处理。哪些页面共用一套布局，哪些目录只用来分组，哪些文件应该忽略，光看目录就能明白。我想把这套约定用到 Vite 项目里，当时又没找到 Next.js 单独提供的插件，干脆自己写了一个 [react-auto-route](https://github.com/Ohh-889/react-auto-route)。

[v1 就用上了这个插件](https://github.com/Ohh-889/skyroc/blob/v1.0.0/build/plugins/router.ts#L1-L15)，那时的包名叫 `@ohh-889/react-auto-route`。到了 [v2](https://github.com/Ohh-889/skyroc/blob/2.0/build/plugins/router.ts#L1-L9)，它换了个名字，叫 `@soybean-react/vite-plugin-react-router`。删掉 `simple-router` 后，我依然需要它。React Router 负责运行时的导航，插件负责扫描页面目录，[生成路由表和类型声明](https://github.com/Ohh-889/react-auto-route/blob/master/src/route-core/index.ts#L52-L64)。

v1 的[列表和详情](https://github.com/Ohh-889/skyroc/blob/v1.0.0/src/router/elegant/routes.ts#L274-L297) 分散在 `manage/user/` 和 `manage/user-detail/`。到了 v2，它们就可以这样放了。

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

- `(base)` 是路由组。组内页面共用 `layout.tsx`，网址里看不到 `(base)`。
- [生成的路由表](https://github.com/Ohh-889/skyroc/blob/2.0/src/router/elegant/routes.ts#L212-L234) 里，`index.tsx` 是列表 `/manage/user`，`[id].tsx` 是详情 `/manage/user/:id`。`modules/` 里的两个组件都没有单独的路由。
- 同一份目录结构还能生成路由 ID。比如用户打开 `/manage/user/42`，`42` 是用户 ID，`(base)_manage_user_[id]` 才是这条路由的 ID。

写插件时还得想清楚，页面首次加载时显示什么，出错了由谁来处理？在 v2，[插件生成的转换代码](https://github.com/Ohh-889/skyroc/blob/2.0/src/router/elegant/transform.ts#L92-L106) 会把 `loading.tsx` 接到 React Router 的 `HydrateFallback`，把 `error.tsx` 接到 `ErrorBoundary`。

这次调整也影响了已经在用的链接。详情页地址从 `/manage/user-detail/:id` 变成了 `/manage/user/:id`，升级时得考虑怎么让原来的收藏和分享链接继续可用。

### v2.1.0 · 让表格决定是否同步筛选条件到地址栏

有些列表需要分享筛选后的链接，有些筛选只在当前页面临时生效。`useTable` 新增 [`isChangeURL` 开关](https://github.com/Ohh-889/skyroc/blob/v2.1.0/packages/hooks/src/use-table.ts#L91-L99)。开启同步时用 `replace` 更新地址，连续筛选多次后，按一次「返回」就能离开列表。

### v2.2.0 · 改名 Skyroc Admin，引入 TanStack Query

从照着 Soybean Admin 写，到慢慢有了自己的判断，两个项目的差别越来越大。后来项目从 Soybean 团队移了出来，也换了名字。[v2.1.0](https://github.com/Ohh-889/skyroc/blob/v2.1.0/package.json#L14-L17) 的仓库地址还是 `soybeanjs/soybean-admin-react`，到了 [v2.2.0](https://github.com/Ohh-889/skyroc/blob/v2.2.0/package.json#L14-L17) 已经是 `Ohh-889/skyroc-admin`。

Skyroc 这个名字，我取的是「天鹏」的意思。我想用它提醒自己，对代码质量要有高要求，技术上也要始终走在前沿。

这一版我也重新想了想请求该怎么管。之前项目里维护了一套[参考 ahooks 改写的 `useRequest`](https://github.com/Ohh-889/skyroc/blob/v2.1.0/src/pages/%28base%29/function/use-request/index.tsx#L63-L66)。写一个页面时，我关心的是参数变了，怎么重新发请求。等到好几个页面都要用同一份数据，我更关心的是，这份数据放在哪儿，谁来更新它？

于是我引入了 TanStack Query，把服务端数据交给它管理，逐步替换掉原来的 `useRequest`。比如[初始化路由](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/features/router/initRouter.ts#L17-L22) 要看当前用户的角色，[首页](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/pages/%28base%29/home/modules/HeaderBanner.tsx#L10-L13) 要显示用户名，[切换权限页](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/pages/%28base%29/function/toggle-auth/index.tsx#L18-L23) 也要读用户信息。它们通过[同一个查询键](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/service/hooks/useAuth.ts#L32-L47) 共享缓存，各个页面可以直接取自己需要的字段。

哪些数据可以共享，也能从查询键里看出来。比如 [`useUserList`](https://github.com/Ohh-889/skyroc/blob/v2.2.0/src/service/hooks/useSystemManage.ts#L50-L55) 把筛选条件和分页参数放进查询键，第一页和第二页的结果就能分开缓存。

### v2.3.0 · 重新登录后回到刚才的页面

用户在列表翻到第三页时登录失效，重新登录后还想接着看。[重置登录状态的函数](https://github.com/Ohh-889/skyroc/blob/v2.3.0/src/features/auth/auth.ts#L146-L161) 改为用当前路径、查询参数和锚点构造回跳地址。原账号重新登录时可以保留网址里的页码，[切换账号则回到首页](https://github.com/Ohh-889/skyroc/blob/v2.3.0/src/features/auth/auth.ts#L82-L94)。

### v2.4.0 · 在示例页复现请求异常

令牌过期、强制退出和多次请求同时报错，平时很难按需复现。新增的[请求演示](https://github.com/Ohh-889/skyroc/blob/v2.4.0/src/pages/%28base%29/function/request/index.tsx) 可以主动触发这些场景，方便开发者检查续签流程和重复提示。

同一版还把[后端路由的获取和转换](https://github.com/Ohh-889/skyroc/blob/v2.4.0/src/features/router/initRouter.ts#L39-L77) 集中到路由初始化阶段，让动态菜单、首页和缓存页面都使用同一份后端配置。

### v2.5.0 · 在菜单管理页配置路由行为

v2.5.0 为新版路由补上了菜单管理示例。打开[用户详情页](https://github.com/Ohh-889/skyroc/blob/v2.5.0/src/router/elegant/routes.ts#L232-L242) 时，侧栏应该继续高亮「用户管理」，无需单独显示「用户详情」。在[菜单编辑表单](https://github.com/Ohh-889/skyroc/blob/v2.5.0/src/pages/%28base%29/manage/menu/modules/menu-operate-modal.tsx#L362-L389) 里选择隐藏菜单后，才会出现「高亮菜单」选项。示例提供了编辑交互，写入接口由业务项目接入。

## v3 · 路由，还是路由

v1 时，我想把 Vue Router 的导航守卫搬过来。v2 时，我开始用 React Router 的方式思考页面该怎么渲染。到了 v3，最先让我想动手改的，还是权限判断这件事。

这次我选了 TanStack Router。它和 v2 已经用上的 TanStack Query 配合起来很顺手。更打动我的是它的 API 设计。一次跳转要等哪些数据、什么时候放行、什么时候重定向，我都能在路由里明确地写出来。

### v3.0.0 · 让路由管权限，让组件外的逻辑也能用上同一份状态

#### 打开页面前，先等权限数据就绪

假设用户从收藏夹直接打开「用户管理」，这时菜单还没加载完。v2 由根布局决定渲染 `<Navigate>` 还是 `<Outlet>`。到了 v3，我把判断放进了[后台路由的 `beforeLoad`](./apps/admin-example/src/pages/%28admin%29/layout.tsx)。[路由守卫](./apps/admin-example/src/features/router/guard.ts) 可以直接拿到目标地址、匹配到的父子路由和当前登录状态。

- 还没登录，就跳到登录页，记下用户原本要去的地址。
- 已经登录，但用户信息和菜单还没准备好，就[等初始化完成](./apps/admin-example/src/features/auth/use-auth.ts)。动态菜单模式下，通过 [TanStack Query](./apps/admin-example/src/features/menus/dynamic-routes.ts) 取得后端返回的路由。
- 静态模式下，[逐层核对父子路由的权限要求](./packages/web/admin/layouts/features/menus/permissions.ts)。动态模式下，检查[当前用户获准访问的路径](./packages/web/admin/layouts/features/menus/use-menus.ts)。权限不足就跳到 `/403`，检查通过才继续加载页面。

写到这里，又有点像当年想做的导航守卫了。区别在于，这一次路由本身就给了我等待异步结果和重定向的时机，我可以把精力放在权限规则上。

#### 为什么后来不再维护 react-auto-route

换到 TanStack Router 以后，我最喜欢的那套目录组织方式也保留了下来。它的 [Vite 插件](./packages/web/admin-vite/src/plugins/router.ts) 允许我用 `routeToken` 指定 `layout` 作为布局文件名，再用 `routeFileIgnorePattern` 跳过 `components/`、`modules/` 等目录。加载和出错时显示什么，可以在[根路由](./apps/admin-example/src/pages/__root.tsx) 里直接指定。

再看同一个用户详情页。文件从 v2 的 `[id].tsx` 变成了 v3 的 [`$id.tsx`](./apps/admin-example/src/pages/%28admin%29/manage/user/$id.tsx)，用户打开的地址依然是 `/manage/user/42`。现在打开这个文件，就能看到它怎么用 TanStack Query 取数据、要求什么权限，以及为什么打开详情后侧栏依然高亮「用户管理」。

当初为了能这样组织页面，我专门写了一个插件。现在 TanStack Router 已经把需要的配置项开放出来，很多细节也比我考虑得更周全，我就不再维护 react-auto-route 了。

#### 原本想换 Zustand，最后选了 Jotai

即使用了 Redux Toolkit，我还是觉得用 Redux 创建和读写状态有些繁琐。起初我想换 Zustand，后来发现自己更喜欢 Jotai 简洁的 API。在组件里写 `const [state, setState] = useAtom(authAtom)`，用起来就像平时写 React 的 `useState`。

真正让我省事的是组件外的逻辑。比如登录凭据过期后，[请求层完成续签](./packages/@core/service/src/request/token-refresh.ts)，直接调用普通函数 `setAuth()`，就能通过 `setAtomValue` 更新登录状态。[组件里的 `useAuth()`](./apps/admin/src/features/auth/use-auth.ts) 订阅的是同一个 `authAtom`。这样，续签逻辑就留在请求层，不用为了更新页面状态把它搬进组件。

#### 为什么拆出这么多 npm 包

工作中，我经常把一段代码从一个项目复制到另一个项目。后来其中一份改了，其他几份也得挨个改。这样的事做多了，我就想把反复用到的东西拆成独立的 npm 包，也借这个机会，慢慢搭一套自己的前端基础设施。

我一直在用 React Native，写 Web 后台时遇到的很多问题，在手机上也会再碰一遍。既然两边都要处理登录过期，续签这段代码能不能只写一次？

v3 把令牌续签流程放进 [`@skyroc/service`](./packages/@core/service/README.md)。续签失败后，怎么回到登录页，由各端自己决定。

- [Web 后台](./apps/admin/src/service/adapter.ts) 记下当前地址，跳转时带上回跳参数。
- [Expo 应用](./apps/expo-templete/src/service/adapter.ts) 清除登录状态后，由路由守卫切换到登录页，避免重复跳转。

**复用到哪里为止？** v3 曾把布局、主题、国际化等后台功能也拆成独立包。新项目常常需要直接修改这些代码，于是它们又[合回后台源码](./packages/ARCHITECTURE.md#admin-shellwebadmin)，由 [`create-skyroc`](./packages/@core/create-skyroc/README.md) 复制到新项目的 `src/framework`。

这次调整把选择权交给了项目。请求库可以随依赖升级，布局可以直接改源码。代价是上游再改布局时，项目需要自行决定合并哪些改动。

#### 为什么开始自己做组件库

最初只是因为要做 C 端页面。在后台用 Ant Design 挺顺手，可拿它来做面向普通用户的产品，我总觉得太重。花了不少时间改样式，做出来的页面看着还是有一股后台管理系统的味道。

后来有了 AI 帮忙，我更愿意自己写组件了。给一家公司做产品，我希望做出来的页面有这家公司自己的样子。小到一个按钮长什么样，鼠标移上去、手指按下去又是什么反馈，这些细节我都想自己掌握。现在，[Web 的按钮](./packages/web/shadcn-ui/src/components/button/button-variants.ts) 和 [React Native 的按钮](./packages/native/ui/src/components/button/button-variants.ts) 都能按各自平台的交互习惯来改。

这套组件库我想一直维护下去，自己用，自己改。一直到我不再做程序员，或者有一天，真的不再需要程序员了。

#### 从一行行手敲，到和 AI 一起写

v1 是我一行一行敲出来的。到了 v3，很多代码已经是 AI 写的了。繁琐、重复的活我会交给它，遇到需要从头设计的东西，我来定方案。过一段时间再回头看，哪怕是自己当时定下来的方案，我也常常会有新的理解，想出更好的写法。

### v3.1.0 · 这次整理 Web UI，我把 AI 也当成了组件库的使用者

「在用户详情页加个删除按钮，红色描边，点了以后先让用户确认一下。」

这么简单的需求，有什么好交代的？可要是 AI 按照熟悉的 shadcn/ui 写法，给按钮传个 `variant="destructive"`，第一步就写错了。在 Skyroc 里，[按钮](./packages/web/shadcn-ui/src/components/button/README_zh.md)的颜色和外观可以分开选。这里要写的是 `<Button color="destructive" variant="outline">删除</Button>`。

我当然可以每次都把这句话补到提示词里。可组件库是我自己写的，为什么不让 AI 在动手之前，就能查到这些细节呢？

#### 先把组件、文档和示例对齐

这次我把 Web UI 从头到尾过了一遍。哪些属性可以通过 `ConfigProvider` 统一设置，哪些样式可以通过 `classNames` 单独调整，`ref` 最后拿到的是哪个元素，都得在代码和示例里对得上。现在 65 个组件目录里都有了中英文使用指南，构建时还会把组件 API、示例和设计规范整理成一份跟着 npm 包一起发布的[索引](./packages/@core/cli/src/build)，可以从 `@skyroc/web-ui/ai` 读取。

这次也给做 AI 应用的人补了一批组件。比如 AI 还在一行行地回复，我想往上翻，看看自己刚才问了什么。这时要是每来一个字，页面就把我拽回最底下，实在有点烦。用 [`MessageScroller`](./packages/web/shadcn-ui/src/components/message-scroller/README_zh.md) 开启自动跟随后，往上翻就会暂停跟随，加载更早的消息也会保持阅读位置。消息怎么排、气泡里放什么、代码怎么高亮，可以分别交给 `ChatMessage`、`Bubble` 和 `CodeBlock`。

#### AI 去哪里查，又怎么知道该查什么

还是那个删除按钮。哪怕 AI 把官网最新的文档从头读到尾，也可能写错。万一项目里装的是半年前的版本呢？要是组件源码已经拷进项目，还被人改过呢？

我把这件事写进了 [`skyroc-web-ui` Skill](./skills/skyroc-web-ui/SKILL.md)。先看旁边的页面是怎么引入组件的。装了 npm 包，就优先看这个版本附带的文档和类型。拷了源码，就以项目里的实现为准。写完再跑类型检查。

在终端里，我可以用 [CLI](./packages/@core/cli/README_zh.md) 跑一句 `skyroc info button --lang zh`，看看这个按钮有哪些属性、哪些地方容易用错。接入 [MCP](./packages/@core/cli/src/mcp/server.ts) 后，AI 连组件名都不用事先知道。拿「删除前确认」去搜，就能找到 [`AlertDialog`](./packages/web/shadcn-ui/src/components/alert-dialog/README_zh.md)，再查它的参数和用法。两边查的都是项目里那份组件索引。

没装这些工具，也可以让 AI 从文档站的 [`llms.txt`](https://web-ui-docs.skyroc.me/llms.txt) 里找。只想查一个按钮，顺着目录读那一页 Markdown 就够了。需要整套文档时，还有 [`llms-full.txt`](https://web-ui-docs.skyroc.me/llms-full.txt)。

#### 表单里改了什么，组件外也能知道

这次还给 [`@skyroc/form`](./packages/primitives/filed-form/CHANGELOG_ZH.md) 修了一批问题。比如两行数据换了位置，错误提示也得跟着换。用户已经重置了表单，上一次异步校验的结果就算这时才回来，也不能把刚清掉的错误又写回去。

我更想说的是，这次把表单内部一直在用的[字段订阅](./packages/primitives/filed-form/README.zh.md#自定义-hook)开放了出来。

假设以后给注册表单加个 AI 助手。刚才服务端说「这个邮箱已经注册了」，助手建议我直接登录。我换了个邮箱，它还在旁边劝我登录，这就有点尴尬了。

现在我可以用 `form.subscribeField` 订阅邮箱这一个字段，把 `mask` 设为 `ChangeTag.Value | ChangeTag.Errors`。邮箱一改，页面就可以撤掉旧建议。等新的校验结果回来，再决定要不要请助手帮忙。这个判断在本地就能做，没必要把用户敲的每个字都发给 AI。

同一个接口也能订阅多个字段，设置 `includeChildren: true` 还可以监听子路径。调用返回的函数就能取消订阅。以后想让助手跟着表单的变化做点事，也不用挨个去改输入框的 `onChange` 了。

这次 [Web UI](./packages/web/shadcn-ui/CHANGELOG_ZH.md) 和 [Form](./packages/primitives/filed-form/CHANGELOG_ZH.md) 都到了 `1.0.0`。从旧版升级时记得先看两份迁移说明，尤其是 React 19 的要求、组件属性改名和表单嵌套字段的取值方式。

## v4 构想 · 如果 AI 能独立完成大部分前端开发，Skyroc 还有什么用？

刚开始写这个项目时，遇到一个功能，我总会先翻翻 Soybean Admin，看看类似的功能是怎么写的。现在把一个需求交给 AI，我也希望它先做这件事。

我希望 Skyroc 既能给 AI 提供现成的基础设施，也能把这个项目里写代码的规矩讲清楚。

### 让 AI 写代码，也让 Agent 用得上这些代码

**「给用户详情页加上最近的登录记录。」**

这是开发时我可能交给 AI 的任务。我希望它读完[现有页面](./apps/admin-example/src/pages/%28admin%29/manage/user/$id.tsx)和[项目里的代码规范](./AGENTS.md#api-naming-conventions)，就知道去哪里找现成的请求方法。如果确实要新增接口，也知道函数怎么命名、查询结果怎么缓存、页面怎么取数。下次再让它给另一个页面加功能，这些规矩就不用从头讲一遍了。

**「42 号用户上次是什么时候登录的？」**

应用跑起来以后，用户可能只想问这么一句。我希望公司的 Agent 能在当前用户的权限范围内，调用同一套查询接口来回答。这也是我想在 v4 重新梳理框架 API 的原因。

### 用 Hono 重写 RuoYi-Vue-Plus 6.0 的后端

没想到，到了 v4，我又想做一次「翻译」了。v1 是把 Soybean Admin 从 Vue 翻译成 React。这一次，我想用 TypeScript 和 Hono，把 [RuoYi-Vue-Plus 6.0](https://github.com/dromara/RuoYi-Vue-Plus/blob/v6.0.0/README.md) 的后端重新写一遍。

为什么选 Hono？NestJS 或许也很适合做这样的企业后台，只是对我来说，它的写法有些繁琐，框架定下的规矩也多了些。这一点和当年用 Umi 时的感受很像。我喜欢 Hono 的简洁、优雅，更喜欢它给我的自由。一个业务模块怎么拆，路由和业务逻辑怎么组织，我可以按自己的想法来。

我一边想给 AI 立规矩，一边又不喜欢框架替我定太多规矩。想想也好理解，我在意的是谁来定。做项目的人想清楚了，就写下来，让人和 AI 一起遵守。明天有了更好的做法，也能改得动。

### 一套能接入不同后端的企业级 Agent

如果一家公司已经有自己的后端，想用 Skyroc 做一个 Agent，还得先把后端换成我写的这套吗？我希望答案是不用。

我打算把 Agent 的基础架构单独做成一个项目，尽可能让不同公司的团队都能复用。项目怎么组织，怎么接入已有的身份和权限体系，怎么让 Agent 调用业务能力，这些共通的问题由 Skyroc 先解决。团队可以直接从自己的业务开始。这个项目大概率会用 **Hono、LangChain 和 LangGraph**，具体选型还没定下来。

**后端通过 MCP 接入。** 还是拿查登录记录来说，我想把「查询用户最近一次登录时间」做成一个 MCP 工具。它背后可以调用我写的 TypeScript 接口，也可以对接一家公司已经用了好几年的用户系统。换一个后端，改的是工具怎么取数，Agent 还是照原来的方式查登录记录。

**前端也有一批能力可以做成无头工具。** 比如用户说「帮我把当前列表里已停用的账号筛出来」。现在，用户要在[搜索栏](./apps/admin-example/src/pages/%28admin%29/manage/user/modules/UserSearch.tsx)里选好状态，再点查询。我想把设置筛选条件、刷新列表的逻辑从界面里拆出来。用户点按钮和 Agent 调工具可以共用这段逻辑，Agent 也就不用去找页面上的下拉框和按钮了。

### Web 和 App 的 AI 组件，还有 Electron 桌面端

Web 和 React Native 两套组件库，我都想继续往里补适合 AI 应用的组件。比如 Agent 正在查登录记录、查到了结果，或者需要用户补充信息，这些过程在电脑上怎么展示，在手机上怎么交互，值得分别打磨。

到了 v4，我也想多花些时间打磨[现有的 Electron 桌面模板](./apps/electron-vite-react/ELECTRON_TEMPLATE_PLAN.md)。窗口管理、本地文件操作、应用更新，都是做桌面产品绕不开的事，我想把这些基础能力做好。

## 写给一路升级过来的你

回头看，光是一个用户详情页，从 v1 到 v2 要改目录、改链接，到了 v3 又要改文件名和路由写法。我在这里几句话就能讲完，对已经拿 Skyroc 做了几十个页面的人来说，每一处都要花时间去改、去验证。

**每次大版本升级都给大家带来这么多改动，我很抱歉。**

我想把 Skyroc 长期维护下去，也希望它始终走在技术前沿。技术在变，我自己的理解也在变，有些设计早晚得重新做。往后，在同一个主版本里，我会尽量保持向后兼容，让大家能放心跟进新功能。跨主版本升级时，我也会尽力减少破坏性更新。

<!--
主版本新增二级标题，写明这一代的目标和取舍。主版本首发和后续次版本都用三级标题。
### vX.Y.0 · 用一句话概括新增能力
从用户以前遇到的具体问题写起，说明这次能做什么、为什么这样设计，以及升级时需要注意什么。
同一次发布的多项功能放在同一节，附上对应源码或发布记录。补丁版本跳过。
-->
