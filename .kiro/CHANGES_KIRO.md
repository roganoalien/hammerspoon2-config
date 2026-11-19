## Update Hammerspoon 2 types
- `hammerspoon.d.ts`: replaced with latest from https://cmsj.github.io/Hammerspoon2/main/hammerspoon.d.ts (new: hs.bluetooth, hs.mqtt, hs.socket, hs.spoons, `node`, `util`, and related classes).
- `biome.json`: `javascript.globals` regenerated from the new declarations (68 entries).

## Mic menubar visibility
- `src/mic/index.ts`: menubar item is created hidden and shown only while any process uses the default input device (`inUse` event / `isInUse`). Mute toggling logic unchanged.

## Reverted mic polling
- `src/mic/index.ts`: removed the 1s snapshot poll; back to event-driven updates only.
