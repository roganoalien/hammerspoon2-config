## Update Hammerspoon 2 types
- `hammerspoon.d.ts`: replaced with latest from https://cmsj.github.io/Hammerspoon2/main/hammerspoon.d.ts (new: hs.bluetooth, hs.mqtt, hs.socket, hs.spoons, `node`, `util`, and related classes).
- `biome.json`: `javascript.globals` regenerated from the new declarations (68 entries).

## Mic menubar visibility
- `src/mic/index.ts`: menubar item is created hidden and shown only while any process uses the default input device (`inUse` event / `isInUse`). Mute toggling logic unchanged.

## Mic state polling fallback
- `src/mic/index.ts`: added 1s timer comparing a snapshot (uid, isInUse, inputMuted, inputVolume); refreshes icon/visibility/menu when it changes, in case other apps' changes don't emit events.
