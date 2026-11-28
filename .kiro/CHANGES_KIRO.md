## Update Hammerspoon 2 types
- `hammerspoon.d.ts`: replaced with latest from https://cmsj.github.io/Hammerspoon2/main/hammerspoon.d.ts (new: hs.bluetooth, hs.mqtt, hs.socket, hs.spoons, `node`, `util`, and related classes).
- `biome.json`: `javascript.globals` regenerated from the new declarations (68 entries).

## Mic menubar visibility
- `src/mic/index.ts`: menubar item is created hidden and shown only while any process uses the default input device (`inUse` event / `isInUse`). Mute toggling logic unchanged.

## Reverted mic polling
- `src/mic/index.ts`: removed the 1s snapshot poll; back to event-driven updates only.

## Simplify mic module
- `src/mic/index.ts`: `refresh(event)` now takes the triggering event ("init" | "min" | "vmin" | "inUse") and updates only what it affects. Removed helper functions (isMuted, inputVolumePercent, syncVisibility) and the three duplicate handlers; listeners are bound/unbound in a loop.

## Update types to beta.4
- `hammerspoon.d.ts`: replaced with https://www.hammerspoon.org/2/1.0.0-beta.4/hammerspoon.d.ts (adds hs.windowfilter, hs.distributednotifications, HSSpace, HSImage.toDataURL/toUint8Array, hs.window.frontmostWindow/forID).

## Refactor windowManager, shared tint helper
- `src/globals/tint.ts` (new): shared `tintSymbol(name, hex, box)` with a result cache, plus `canvasColor`.
- `src/windowManager/tint.ts`: removed (moved to globals).
- `src/windowManager/draw.ts`: uses the shared cached tint helper.
- `src/windowManager/menus.ts`: `MENU` built from a `button()` factory; removed unused `label`.
- `src/windowManager/types.ts`: readonly `MenuButton`, new `Direction` type.
- `src/windowManager/utils.ts`: removed `as HSRect` cast, explicit return types, typed `Direction`.

## Refactor capslock
- `src/capslock/index.ts`: event tap created once and reused; menu is now a function (`setMenu(buildMenu)`) built on open, which fixes stale checkmarks and stops rebuilding it on every toggle; position items generated from one list; overlay icon uses the shared cached tint; split permission dialog into `requestPermission`; removed dead code and commented code; fixed "MackBook" typo.
- `src/capslock/utils.ts`: `whiteSymbol` removed (shared `tintSymbol`); `frameForAnchor` is table-driven.
- `src/capslock/types.ts`: added `AnchorFrame`.

## Refactor mic
- `src/mic/index.ts`: menu is a function built on open (no `setMenu` on each volume event); `statusText` helper; listener bind/unbind via a single `eachListener`; trimmed comments.

## Refactor keyboardLayout
- `src/keyboardLayout/index.ts`: single function menu (`buildMenu`), simplified `toggleState` (state flips first, icon derived from it), `setLayout` only when `hs.keycodes.currentLayout()` differs, layout names as constants.
- `src/globals/constants.ts`: `allowedApps` is now a `ReadonlySet<string>`.
- `src/keyboardLayout/types.ts`: unchanged type, rewritten file.
