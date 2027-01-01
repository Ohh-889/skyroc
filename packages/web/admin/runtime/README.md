# Runtime

English | [简体中文](./README_zh.md)

New-version detection for admin apps: when you deploy while a user has the page open, it tells the app so it can prompt for a reload.

## How it works

`@skyroc/web-admin-vite` writes the same build time into the JS (`BUILD_TIME`) and into `<meta name="buildTime">` in `index.html`. The helper fetches the latest `index.html` and compares the two. If they differ, a new version has been deployed.

It checks:

- every 3 minutes by default, paused while the page is hidden;
- when the page becomes visible again;
- when the window regains focus.

It does not check on page load, or while the update prompt is open.

## Usage

```ts
import { setupAppVersionNotification } from '@shell/runtime';

setupAppVersionNotification({
  baseUrl: import.meta.env.VITE_BASE_URL || '/',
  currentBuildTime: BUILD_TIME,
  enabled: import.meta.env.PROD,
  onUpdateAvailable({ markPromptClosed }) {
    // Show your own prompt
  }
});
```

| Option              | Default  | Description                                       |
| ------------------- | -------- | ------------------------------------------------- |
| `currentBuildTime`  | required | Build time of the running JS.                     |
| `enabled`           | required | Whether to check at all. Usually production only. |
| `onUpdateAvailable` | required | Called when a new version is found.               |
| `baseUrl`           | `'/'`    | Where `index.html` is served. Must end with `/`.  |
| `interval`          | `180000` | Time between scheduled checks, in milliseconds.   |
| `onError`           | -        | Called when a check throws, e.g. offline.         |

It returns a cleanup function, or `undefined` when disabled. A normal SPA never needs to call it.

`getHtmlBuildTime({ baseUrl })` is also exported. It reads the build time from the deployed `index.html`, or returns `null` if there is none.

## Notes

- Call `markPromptClosed()` when the user dismisses the prompt. Otherwise checking never resumes.
- After a dismissal, the next check prompts again, including the one triggered by refocusing the window.
- To apply the update, use `window.location.reload()`. `router.navigate()` keeps running the old JS.
- Serve `index.html` with `Cache-Control: no-cache`. Otherwise a reload may return the old page, and the prompt comes back.
