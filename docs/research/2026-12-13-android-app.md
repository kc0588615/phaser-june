# Critter Connect as an app on an Android phone (2026-12-14)

Research only (mission `cc-android-app`). Nothing in the game changed. The evidence is in `/srv/critter-ai/agent-state/missions/cc-android-app/` on the agents' server (`research/claims.md`, `check/`).

## 1. Recommendation

Make the game installable from Chrome's own menu, with a small settings file (a web app manifest) and three icons: it then has its own icon and opens with no address bar, clock or phone buttons. Chrome hides those bars again by itself each time the player comes back. One known Chrome fault can leave a blank strip at the top after switching apps; Google has begun sending out its fix, and the phone check in section 7 shows whether a phone has it. If the strip stays, the fallback is the same app plus a few lines that ask for full screen again at the next tap. Neither needs an app store, an account, a key or yearly work.

## 2. The options

| | Menu switch (today), or a tap in the tab | Installed, `standalone` | **Installed, `fullscreen` (pick)** | Pick + full screen at a tap (fallback) | TWA, `fullscreen-sticky` | Wrapper (Capacitor) |
|---|---|---|---|---|---|---|
| The player | switches or taps, every visit | Chrome menu, Install, once | Chrome menu, Install, once | same | installs an APK, or from Google Play | same as TWA |
| How full | whole screen, until it ends | address bar gone, both phone bars stay · src [1](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/webapps/WebappIntentDataProvider.java) | whole screen · src [2](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/features/ImmersiveModeController.java), user [8](https://issues.chromium.org/issues/407420295) | whole screen | bars hidden, but on Android 15 and later the page stops short of the camera area · src [10](https://issues.chromium.org/issues/566271943) | whole screen, if its code asks · doc [4](https://developer.android.com/develop/ui/views/layout/immersive) |
| A. Cold launch | bars, until a tap · doc [5](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen) | bars | hidden · src [2](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/features/ImmersiveModeController.java) [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java), user [6](https://bugzilla.mozilla.org/show_bug.cgi?id=1902265) | hidden, as the pick | hidden · src [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java) | hidden, if its code asks · doc [4](https://developer.android.com/develop/ui/views/layout/immersive) |
| B. Other app and back | bars, until a tap · src [7](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerBase.java) | bars | bars hidden; until the fix, a blank strip can stay · src [2](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/features/ImmersiveModeController.java), user [8](https://issues.chromium.org/issues/407420295) | bars hidden; if there is a strip, the next tap asks for the whole screen · src [7](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerBase.java); whether that clears it: unknown | bars hidden · src [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java); strip unknown [9](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/BaseCustomTabActivity.java) [10](https://issues.chromium.org/issues/566271943) | unknown |
| C. Lock and unlock | bars, until a tap · src [7](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerBase.java) | bars | code hides them · src [2](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/features/ImmersiveModeController.java); unknown on a phone | same | same | unknown |
| D. Swipe in from an edge | show briefly · src [11](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerCompat.java) | bars | show about 3 s · src [2](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/features/ImmersiveModeController.java), user [8](https://issues.chromium.org/issues/407420295); strip on 3 tablets, not on 1 phone · user [8](https://issues.chromium.org/issues/407420295) | show briefly · src [11](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerCompat.java) | show briefly · doc [12](https://raw.githubusercontent.com/GoogleChromeLabs/bubblewrap/main/packages/cli/README.md) [4](https://developer.android.com/develop/ui/views/layout/immersive) | show briefly, if its code asks · doc [4](https://developer.android.com/develop/ui/views/layout/immersive) |
| E. Back gesture | ends full screen · src [13](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/ui/ExclusiveAccessManager.java) | bars | show briefly · src [14](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/WindowInsetsController.java), user [8](https://issues.chromium.org/issues/407420295) | unknown | show briefly · src [15](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/navigationbar/views/NavigationBar.java) | unknown |
| F. Globe to game | hidden · src [16](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/content/browser/web_contents/web_contents_impl.cc) | bars | hidden · src [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java) | hidden · src [16](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/content/browser/web_contents/web_contents_impl.cc) | hidden · src [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java) | unknown |
| G. Outside link and back | bars, until a tap · src [7](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerBase.java) | bars | bars with the link, hidden after · src [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java), user [17](https://static.januschka.com/i-407420295/regression-check.html) | as the pick; a strip lasts until the next tap at worst | as the pick · src [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java) | unknown |
| Files | none, or 1 changed | as the pick | 4 new, 7 changed | 1 more change | the pick's, `assetlinks.json` and an Android project | an Android project with its own code |
| Journal from Chrome | same browser | carries over | carries over [18](https://web.dev/articles/webapks) | carries over | carries over | starts empty [19](https://developer.chrome.com/docs/webview/) |
| Accounts and keys | none | none | none | none | signing key; a verified developer from 2027 [20](https://developer.android.com/developer-verification/guides); on Play also US$25 [21](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) and perhaps a 12-tester trial [22](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | same as TWA |
| Upkeep | none | none | none | remove it once the fix is everywhere | APKs by hand, or Play's yearly target update [23](https://developer.android.com/google/play/requirements/target-sdk) | highest: a new app version per deploy [24](https://raw.githubusercontent.com/ionic-team/capacitor/main/cli/src/declarations.ts) |
| A deploy arrives | next load | next load | next load; a new name or icon after about a day [25](https://web.dev/articles/manifest-updates) | same | next load | with the new version |

*src*: browser or Android source. *doc*: documentation. *user*: a dated report. `minimal-ui` and `browser` keep the bars too [26](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/display). A TWA with plain `fullscreen` acts like the pick [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java).

## 3. Does full screen last?

Chrome 159 is out and 160 is starting [27](https://chromereleases.googleblog.com/2026/12/chrome-for-android-update_01806572868.html?hl=en) [28](https://chromereleases.googleblog.com/2026/12/chrome-for-android-update_0928879914.html?hl=en); the pick's code is the same in both. The reports cited cover Android 10 to 17.

**The pick.** One part of Chrome hides both bars of an installed `fullscreen` app: at launch, on return, and 3 seconds after anything shows them [2](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/features/ImmersiveModeController.java). The bars don't stay, but empty space can. Until a Chrome setting called `WebAppShortEdgesCutoutMode` ("the fix") is on, coming back from another app can leave a blank strip as high as the status bar until Chrome is closed [8](https://issues.chromium.org/issues/407420295). With it on, two testers saw no strip [8](https://issues.chromium.org/issues/407420295). It's off by default [29](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/browser/flags/android/chrome_feature_list.cc), and on 11 December 2026 a Google engineer wrote that they had begun rolling it out for full-screen web apps [8](https://issues.chromium.org/issues/407420295). It can't reach Android 10 or some makers' older versions [9](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/BaseCustomTabActivity.java). One user also reports launches that weren't full screen [8](https://issues.chromium.org/issues/407420295).

**The fallback** uses different Chrome code, which doesn't wait for the fix [11](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerCompat.java). But that full screen ends whenever the player leaves the app [7](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerBase.java), so each return that leaves a strip needs a tap, usually the next move.

**A TWA** hides the bars with the same code as the pick [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java), but the part that fills the screen and removes the strip is off for it by a second switch [9](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/BaseCustomTabActivity.java).

One developer clears the strip without a tap, by resetting the page's `viewport` tag [8](https://issues.chromium.org/issues/407420295), seen only on tablets.

**Samsung Internet:** unknown; its guide is years old [30](https://developer.samsung.com/browser/android/web-developer-guide.html). **Firefox:** the bars stayed on a cold launch in 2024 [6](https://bugzilla.mozilla.org/show_bug.cgi?id=1902265).

## 4. What this game needs

- **Address:** `id`, `start_url` and `scope` are all `/`. That covers `/explore/`; `trailingSlash` doesn't matter.
- **Icons:** all three come from `docs/brand/logo/app-icon-512.png`. Android crops icons; this globe fits the safe circle [31](https://web.dev/articles/maskable-icon), so it only needs its corners filled.
- **Light and dark:** Chrome reads one launch colour [32](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/third_party/blink/renderer/modules/manifest/manifest_parser.cc). Dark, so no white flash at night. The page's light bar colour is missing today, because Next.js drops one of two tags with the same name; light mode would then get the manifest's dark one [33](https://w3c.github.io/manifest/), so the change fixes that.
- **Camera:** the page may draw under the camera [34](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/components/browser_ui/display_cutout/android/java/src/org/chromium/components/browser_ui/display_cutout/DisplayCutoutController.java), and today's top row would sit there. The change pads the top and sides.
- **Board:** never smaller than in the tab. Measured, with Chrome's address bar taken as 56 px: 407 to 411 px on 411 × 914, 265 to 360 on 360 × 740, 227 to 275 on 360 × 640. Google's fix takes some back: Chrome then reports the hidden bars' heights to the page [34](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/components/browser_ui/display_cutout/android/java/src/org/chromium/components/browser_ui/display_cutout/DisplayCutoutController.java), the game leaves them blank, and the last two become 321 and 227. Dropping the bottom gap in the app would win it back, but swiped-in bars would cover the board's edge: the owner's call later.
- **"Full screen" switch:** leave it. In the app it reads Off, because `document.fullscreenElement` is empty [26](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/display), but it's a way out if the strip appears. Hide it once phones have the fix.
- **Back in a round** opens the globe, which drops the round, as in the tab today. Tapping the icon again should keep the round while the game is still open [35](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/webapk/shell_apk/src/org/chromium/webapk/shell_apk/HostBrowserLauncherParams.java) [36](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/content/CustomTabIntentHandler.java). If Android has closed it meanwhile, the icon opens the globe and the round is probably lost.
- **Journal and settings** carry over from Chrome [18](https://web.dev/articles/webapks); a round in progress doesn't [37](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage).
- **Outside links** need no change.

## 5. What isn't needed

- **Service worker:** no. Chrome stopped asking for one [38](https://developer.chrome.com/blog/update-install-criteria) [39](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/components/webapps/browser/installable/installable_evaluator.cc). It allows offline play, but by default a new version waits until every open copy is closed [40](https://web.dev/articles/service-worker-lifecycle), so players could be stuck on an old one.
- **Offline play:** no. It needs that worker, plus stored maps and photos.
- **Install button in the game:** no. Chrome's menu has one [41](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid).
- **Google Play:** no. It would help people find the game, at the costs in the table. Kids in the audience bring the Families rules, which bar a bare web view of a site without its owner's permission [42](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en). A store download also reopens the content terms (`CONTENT_LICENSE.md`): IUCN forbids redistribution, several sources allow non-commercial use only, and the licensor is a company.

## 6. What would change

Four new files and seven changed ones; about 25 lines of text. Nothing in `deploy/`, the dependencies or the database. The same change as a patch: `check/change.patch`.

**New: `public/manifest.webmanifest`**

```json
{
  "id": "/",
  "name": "Critter Connect",
  "start_url": "/",
  "scope": "/",
  "display": "fullscreen",
  "background_color": "#051411",
  "theme_color": "#051411",
  "icons": [
    { "src": "/icons/app-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/app-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/app-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

**New: `public/icons/app-192.png`, `app-512.png`, `app-maskable-512.png`**, made once from the repo root and committed:

```bash
mkdir -p public/icons && node -e "
const sharp = require('sharp'), src = 'docs/brand/logo/app-icon-512.png';
(async () => {
  await sharp(src).resize(192).png().toFile('public/icons/app-192.png');
  await sharp(src).png().toFile('public/icons/app-512.png');
  await sharp(src).flatten({ background: '#08110D' }).png().toFile('public/icons/app-maskable-512.png');
})();"
```

**`src/pages/_document.tsx`**, after the favicon link, add:

```tsx
<link rel="manifest" href="/manifest.webmanifest" />
```

**`src/pages/_app.tsx`**, replace the two `theme-color` tags with:

```tsx
{/* Keys: next/head keeps only the last of two metas with the same name. */}
<meta key="theme-light" name="theme-color" media="(prefers-color-scheme: light)" content={THEME_COLORS.light} />
<meta key="theme-dark" name="theme-color" media="(prefers-color-scheme: dark)" content={THEME_COLORS.dark} />
```

**`src/components/animalBoard/AnimalGame.tsx:586`**, on `<main>`, replace `pb-[env(safe-area-inset-bottom)]` with:

```text
pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]
```

**`src/components/globe/GlobeScreen.tsx:51`**, on `<main>`, after `grid h-dvh`, add (its panels already pad the bottom):

```text
pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]
```

**`src/components/clueGame/JournalSheet.tsx:29`**, on the panel, after `flex-col`, add:

```text
pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)]
```

**`src/components/animalBoard/AnimalSheets.tsx:821`** (How to play), after `p-m`, add:

```text
pt-[max(var(--space-m),env(safe-area-inset-top))]
```

**`src/styles/globals.css`**, the two `--ev-reserve` lines (97 and 102), and the last line of the comment above them:

```css
   - the camera and the home bar (<main>'s top and bottom padding), over 6 rows (5 suspects and the mystery). */

  --ev-reserve: calc(92px + env(safe-area-inset-top) + env(safe-area-inset-bottom));

  :root { --ev-reserve: calc(148px + env(safe-area-inset-top) + env(safe-area-inset-bottom)); }
```

**The fallback, only if the phone check asks for it** (not in the patch above; `check/fallback.patch`): in `src/pages/_app.tsx`, import `useEffect` from `react` and start `App` with:

```tsx
// Installed app only: while Chrome leaves the page shorter than the screen, the next tap asks for full screen.
useEffect(() => {
  if (!matchMedia('(display-mode: fullscreen)').matches) return;
  const onTap = () => {
    if (!document.fullscreenElement && innerHeight < screen.height) document.documentElement.requestFullscreen().catch(() => {});
  };
  addEventListener('pointerup', onTap);
  return () => removeEventListener('pointerup', onTap);
}, []);
```

## 7. Phone check

Once the change is live. First, in Chrome's tab, find one animal and take a screenshot of a round. A *strip* is blank space above the game that wasn't there in step 2. It stays until Chrome closes: if one appears, write the step down, force-stop Chrome (Settings, Apps, Chrome, **Force stop**), open the game and go on.

1. Open play.critterconnect.org, then ⋮, **Install and create shortcut**, **Install** [41](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid). *Pass:* a blue globe icon.
2. Tap the icon (A). Swipe the app away and repeat twice. *Pass:* no address bar, clock or buttons each time, and nothing under the camera.
3. Pick a continent, Play, make one move (F). Open the journal. *Pass:* no bars, the board is at least as big as in the screenshot, and the journal has the animal. Note any blank band under the board, and whether the phone uses three buttons or gestures.
4. Go Home, open another app, return from recent apps (B). *Pass:* same round, no bars after 3 seconds, no strip.
5. Go Home, tap the icon. *Pass:* same round.
6. Lock, wait 10 seconds, unlock (C). *Pass:* as step 4.
7. Pull down the notifications, wait 4 seconds, close them (D). *Pass:* as step 4.
8. Open an animal's field guide, tap the photo credit, close that page (G). *Pass:* as step 4.
9. Go back once, or twice if the first only shows the bars (E). *Pass:* the globe, bars gone after 3 seconds. Losing the round is expected.
10. Only if you saw a strip: bring it back, turn on the menu's **Full screen** switch, and note whether the strip goes and what Back then does. Then set `chrome://flags/#web-app-short-edges-cutout-mode` to **Enabled**, restart Chrome twice [43](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/browser/flag_descriptions.h), swipe the game away and repeat each step you wrote down. *Pass:* no strip, so the phone is only waiting for Google; note if the board got smaller. *Still there:* build the fallback.

**On an iPhone**, Add to Home Screen gets the right name and icon, and the game opens without Safari's bars. The status bar stays, and the app's journal is separate from Safari's [44](https://firt.dev/notes/pwa-ios/).

## 8. Where the models agreed and disagreed

Claude, Astra and Neon each answered alone, in full. All picked the installed `fullscreen` app, with no service worker, store or install button.

- **Coming back from another app:** only Claude reported the strip. The bug thread, which the others couldn't open or didn't use, settles it: it's real on some devices [8](https://issues.chromium.org/issues/407420295).
- **Fallback:** Astra and Neon named the TWA, Claude the tap. The tap won: the TWA shares the pick's code, without the strip's fix [3](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java) [9](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/BaseCustomTabActivity.java).
- **Back gesture:** Neon said the bars stay hidden, Astra unknown, Claude that they show briefly. Three dated reports back Claude [8](https://issues.chromium.org/issues/407420295).
- **Launch colour:** Astra wanted white, with a dark setting that Chrome doesn't read [32](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/third_party/blink/renderer/modules/manifest/manifest_parser.cc). Dark won.
- **Cropped icon:** Neon wanted it redrawn. Measured: it fits.
- **Missing bar colour:** only Astra saw it; the live page confirms it.
- **The menu switch:** Astra and Neon would hide it. Kept, as the way out.
- **Board size:** Astra feared the status line could shrink it. Measured: it doesn't.

Claude was also wrong on the flag: it needs two restarts, not one [43](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/browser/flag_descriptions.h). All three missed that How to play reaches under the camera. Fable's review added the TWA's fit, the cost of Google's fix to the board, and the lost round.

## 9. What was checked, and what wasn't

**Checked here:** a scratch copy of the change, in headless Chromium 145; 47 of 47 checks passed. Chrome reports no manifest or install errors on either page. Nothing sits under the camera on three phone sizes, or sideways on one. In a tab the board matches the live site's. With a strip, a tap starts the fallback's full screen [45](https://developer.mozilla.org/en-US/docs/Web/Security/User_activation), and again after it ends; without one it does nothing. Repeat: `bash /srv/critter-ai/agent-state/missions/cc-android-app/check/run.sh`.

**This can't prove how the bars behave on a real phone:** it's desktop Chromium with made-up bar heights.

**Unknown until tried on a phone** (step in section 7):

- whether the phone has the fix, and the strip (4, 7, 10);
- lock and unlock (6), and whether every launch is full screen (2);
- the real heights of the camera and bar areas (2, 3);
- whether the journal carries over, as the source is from 2017 (3), and whether the icon keeps the round (5);
- whether a round survives Android closing the app (no step: too slow to try);
- whether the fallback clears the strip, and what back does there (10).

## 10. Sources

All opened on 2026-12-14. Chromium and Android source is cited at a release tag, with the tag's date.

- [1] Chromium source, WebappIntentDataProvider, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/webapps/WebappIntentDataProvider.java, 2026-12-08, Chrome 159 and 160 (same file in both)
- [2] Chromium source, ImmersiveModeController, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/features/ImmersiveModeController.java, 2026-12-08, Chrome 159 and 160 (same file in both)
- [3] Chromium source, SharedActivityCoordinator, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/browserservices/ui/SharedActivityCoordinator.java, 2026-12-08, Chrome 159 and 160 (same file in both)
- [4] Android developers, Hide system bars for immersive mode, https://developer.android.com/develop/ui/views/layout/immersive, 2026-12-04, current Android
- [5] MDN, requestFullscreen(), https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen, 2026-10-30, not stated
- [6] Mozilla bug 1902265, Fullscreen PWAs are not shown in immersive mode, https://bugzilla.mozilla.org/show_bug.cgi?id=1902265, 2024-06-13, last comment 2024-09-13, Firefox, Chrome and Edge of 2024; nothing newer found
- [7] Chromium source, FullscreenHtmlApiHandlerBase, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerBase.java, 2026-12-08, Chrome 159 and 160
- [8] Chromium issue 407420295, Edge-to-Edge not working for fullscreen PWAs, https://issues.chromium.org/issues/407420295, 2025-03-31, last comment 2026-12-11, Chrome 156 to 159, Android 10 to 17
- [9] Chromium source, BaseCustomTabActivity, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/BaseCustomTabActivity.java, 2026-12-08, Chrome 159 and 160
- [10] Chromium issue 566271943, the same fix for Trusted Web Activities, https://issues.chromium.org/issues/566271943, 2026-09-25, last comment 2026-11-10, Chrome 156
- [11] Chromium source, FullscreenHtmlApiHandlerCompat, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/FullscreenHtmlApiHandlerCompat.java, 2026-12-08, Chrome 159 and 160 (same file in both)
- [12] Bubblewrap CLI readme, https://raw.githubusercontent.com/GoogleChromeLabs/bubblewrap/main/packages/cli/README.md, 2026-12-01, main branch
- [13] Chromium source, ExclusiveAccessManager, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/ui/ExclusiveAccessManager.java, 2026-12-08, Chrome 160
- [14] Android source, WindowInsetsController, https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/core/java/android/view/WindowInsetsController.java, 2026-05-21, Android 17
- [15] Android source, NavigationBar, https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/packages/SystemUI/src/com/android/systemui/navigationbar/views/NavigationBar.java, 2026-05-21, Android 17
- [16] Chromium source, web_contents_impl.cc, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/content/browser/web_contents/web_contents_impl.cc, 2026-12-08, Chrome 160
- [17] Hardware regression check by the fix's author, https://static.januschka.com/i-407420295/regression-check.html, 2026-08-08, rerun 2026-09-23, Chrome 141 and a patched 156
- [18] web.dev, WebAPKs on Android, https://web.dev/articles/webapks, 2017-05-21, nothing newer found for web apps
- [19] Chrome developers, WebView, https://developer.chrome.com/docs/webview/, 2024-12-18, not stated
- [20] Android developers, Developer verification, https://developer.android.com/developer-verification/guides, 2026-11-30, certified Android devices
- [21] Play Console Help, Get started, https://support.google.com/googleplay/android-developer/answer/6112435?hl=en, no date shown, live 2026-12-14
- [22] Play Console Help, Testing requirements, https://support.google.com/googleplay/android-developer/answer/14151465?hl=en, no date shown, live 2026-12-14
- [23] Android developers, Target API level, https://developer.android.com/google/play/requirements/target-sdk, 2026-12-04, Android 16
- [24] Capacitor source, configuration, https://raw.githubusercontent.com/ionic-team/capacitor/main/cli/src/declarations.ts, 2026-12-10, main branch
- [25] web.dev, How Chrome handles updates to the manifest, https://web.dev/articles/manifest-updates, 2024-09-19, nothing newer found
- [26] MDN, display, https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/display, 2025-08-08, not stated
- [27] Chrome Releases, Chrome 159 for Android, https://chromereleases.googleblog.com/2026/12/chrome-for-android-update_01806572868.html?hl=en, 2026-12-08, Chrome 159
- [28] Chrome Releases, Chrome 160 for Android, https://chromereleases.googleblog.com/2026/12/chrome-for-android-update_0928879914.html?hl=en, 2026-12-09, Chrome 160
- [29] Chromium source, the list of Chrome settings and their defaults, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/browser/flags/android/chrome_feature_list.cc, 2026-12-08, Chrome 159 and 160
- [30] Samsung Internet, Web developer guide, https://developer.samsung.com/browser/android/web-developer-guide.html, no date shown, names 6.2 as latest
- [31] web.dev, Maskable icons, https://web.dev/articles/maskable-icon, 2019-12-19, nothing newer found
- [32] Chromium source, manifest_parser.cc, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/third_party/blink/renderer/modules/manifest/manifest_parser.cc, 2026-12-08, Chrome 159 and 160
- [33] W3C, Web Application Manifest, editor's draft, https://w3c.github.io/manifest/, 2026-12-04, specification
- [34] Chromium source, DisplayCutoutController, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/components/browser_ui/display_cutout/android/java/src/org/chromium/components/browser_ui/display_cutout/DisplayCutoutController.java, 2026-12-08, Chrome 159 and 160
- [35] Chromium source, HostBrowserLauncherParams, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/webapk/shell_apk/src/org/chromium/webapk/shell_apk/HostBrowserLauncherParams.java, 2026-12-08, Chrome 159 and 160 (same file in both)
- [36] Chromium source, CustomTabIntentHandler, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/android/java/src/org/chromium/chrome/browser/customtabs/content/CustomTabIntentHandler.java, 2026-12-08, Chrome 159 and 160 (same file in both)
- [37] MDN, sessionStorage, https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage, 2026-10-12, not stated
- [38] Chrome developers, install criteria, https://developer.chrome.com/blog/update-install-criteria, 2023-12-05, Chrome 108 and later; installable_evaluator.cc confirms it for 160
- [39] Chromium source, installable_evaluator.cc, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/components/webapps/browser/installable/installable_evaluator.cc, 2026-12-08, Chrome 159 and 160
- [40] web.dev, The service worker lifecycle, https://web.dev/articles/service-worker-lifecycle, 2016-09-29, nothing newer found
- [41] Chrome Help, Use progressive web apps, https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid, no date shown, current Chrome
- [42] Play Console Help, Families policies, https://support.google.com/googleplay/android-developer/answer/9893335?hl=en, no date shown, live 2026-12-14
- [43] Chromium source, flag_descriptions.h, https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.35/chrome/browser/flag_descriptions.h, 2026-12-08, Chrome 160
- [44] firt.dev, iOS PWA compatibility, https://firt.dev/notes/pwa-ios/, 2026-10-13, iOS 26
- [45] MDN, User activation, https://developer.mozilla.org/en-US/docs/Web/Security/User_activation, 2026-12-08, not stated
