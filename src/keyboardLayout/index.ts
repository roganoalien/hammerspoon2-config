import { allowedApps, TARGET_KEYBOARD } from "@/globals/constants";
import type { GlobalMenuState } from "./types";

const ALLOWED_LAYOUT = "ABC";
const DEFAULT_LAYOUT = "Latin American";

let state: GlobalMenuState = "open";
let layBar: HSMenuBarItem | null = null;
let layHotkey: HSHotkey | null = null;

const iconLocked = HSImage.fromSymbol("lock.fill");
const iconOpen = HSImage.fromSymbol("lock.open.fill");
if (iconLocked) iconLocked.template = true;
if (iconOpen) iconOpen.template = true;

const onActivate = (app: HSApplication | null): void => {
	if (state === "locked") return;

	const bundleID = app?.bundleID;
	if (!bundleID) {
		console.error("keyboardLayout: no bundleID on activated app; skipping");
		return;
	}

	const layout = allowedApps.has(bundleID) ? ALLOWED_LAYOUT : DEFAULT_LAYOUT;
	if (hs.keycodes.currentLayout() !== layout) hs.keycodes.setLayout(layout);
};

const buildMenu = (): Array<Record<string, unknown>> => [
	{ fn: () => hs.reload(), title: "Reload config" },
	{ checked: true, disabled: true, title: `Status: ${state}` },
	{ title: "-" },
	{ fn: toggleState, title: state === "open" ? "Lock down" : "Open" },
];

function toggleState(): void {
	if (!layBar) return;
	state = state === "open" ? "locked" : "open";
	layBar.setIcon(state === "locked" ? iconLocked : iconOpen);
	hs.notify.show("Keyboard Layout Listener", state, () => undefined);
}

const loadKbLayout = (): void => {
	if (layBar) return;

	layBar = hs.menubar.create();
	layBar.setIcon(state === "locked" ? iconLocked : iconOpen);
	layBar.setMenu(buildMenu);
	layHotkey = hs.hotkey.bind(["ctrl", "cmd", "alt"], "k", toggleState);
	hs.application.on("didActivate", onActivate);
	hs.notify.show("Keyboard Layout Listener", "Loaded", () => undefined);
};

const unloadKbLayout = (): void => {
	if (!layBar) return;

	try {
		hs.application.off("didActivate", onActivate);
	} catch (err) {
		console.error(`keyboardLayout: failed to remove didActivate listener: ${err}`);
	}

	layHotkey?.destroy();
	layHotkey = null;
	layBar.destroy();
	layBar = null;
};

try {
	hs.usb.on("added", (device) => {
		if (device.productName === TARGET_KEYBOARD) loadKbLayout();
	});
	hs.usb.on("removed", (device) => {
		if (device.productName === TARGET_KEYBOARD) unloadKbLayout();
	});

	if (hs.usb.attachedDevices().some((device) => device.productName === TARGET_KEYBOARD)) {
		loadKbLayout();
	}
} catch (err) {
	console.error(err instanceof Error ? err.message : String(err));
}
