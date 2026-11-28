import { TARGET_KEYBOARD } from "@/globals/constants";
import { tintSymbol } from "@/globals/tint";
import { findTargetKeyboardID } from "@/globals/utils";
import type { AnchorPosType } from "./types";
import { frameForAnchor } from "./utils";

const OVERLAY_ICON_SIZE = 25;
const OVERLAY_COLOR = "#FFFFFF";
const OVERLAY_BG = "#16161E";

const POSITION_ITEMS: ReadonlyArray<readonly [AnchorPosType, string]> = [
	["center", "Center"],
	["bottom-left", "Bottom Left"],
	["bottom-center", "Bottom Center"],
	["bottom-right", "Bottom Right"],
	["top-left", "Top Left"],
	["top-center", "Top Center"],
	["top-right", "Top Right"],
];

const iconCapsOn = HSImage.fromSymbol("capslock.fill");
const iconCapsOff = HSImage.fromSymbol("capslock");
if (iconCapsOn) iconCapsOn.template = true;
if (iconCapsOff) iconCapsOff.template = true;

let menuBar: HSMenuBarItem | null = null;
let capsTap: HSEventTap | null = null;
let overlay: HSUIWindow | null = null;
let overlayPos: AnchorPosType = "bottom-center";

const buildOverlay = (): HSUIWindow | null => {
	const screen = hs.window.focusedWindow()?.screen ?? hs.screen.main();
	if (!screen) return null;

	const win = hs.ui.window(frameForAnchor(overlayPos, screen.frame));
	win.titled(false).level("status" as Parameters<HSUIWindow["level"]>[0]);

	const icon = tintSymbol("capslock.fill", OVERLAY_COLOR, OVERLAY_ICON_SIZE);
	if (icon) {
		win
			.zstack()
			.spacing(0)
			.padding(0)
			.rectangle()
			.fill(OVERLAY_BG)
			.cornerRadius(10)
			.opacity(0.75)
			.frame({ h: "100%", w: "100%" })
			.vstack()
			.image(icon)
			.aspectRatio("fit")
			.text("capslock on")
			.foregroundColor(OVERLAY_COLOR);
	} else {
		win
			.vstack()
			.spacing(0)
			.padding(0)
			.rectangle()
			.fill(OVERLAY_BG)
			.cornerRadius(10)
			.opacity(0.75)
			.frame({ h: "100%", w: "100%" })
			.text("⇪")
			.foregroundColor(OVERLAY_COLOR)
			.text("capslock on")
			.foregroundColor(OVERLAY_COLOR);
	}
	return win;
};

const showOverlay = (show: boolean): void => {
	overlay?.destroy();
	overlay = show ? buildOverlay() : null;
	overlay?.show();
};

const buildMenu = (): Array<Record<string, unknown>> => [
	{ disabled: true, title: findTargetKeyboardID() ? TARGET_KEYBOARD : "MacBook Keyboard" },
	{ title: "-" },
	...POSITION_ITEMS.map(([position, title]) => ({
		checked: overlayPos === position,
		disabled: overlayPos === position,
		fn: () => {
			overlayPos = position;
		},
		title,
	})),
];

const refreshIcon = (): void => {
	if (!menuBar) return;
	const on = hs.keyboard.capsLockState();
	showOverlay(on);
	menuBar.setIcon(on ? iconCapsOn : iconCapsOff);
};

const startCapsTap = (): void => {
	if (capsTap) return;
	const systemDefined = hs.eventtap.eventTypes.systemDefined;
	if (systemDefined === undefined) return;

	capsTap = hs.eventtap.addWatcher(
		[systemDefined],
		(event) => {
			const key = event.systemKey;
			if (key?.key === "CAPS_LOCK" && key.isDown) refreshIcon();
			return undefined;
		},
		true,
	);
	capsTap?.start();
};

const startCapsLock = (): void => {
	startCapsTap();
	if (menuBar) {
		refreshIcon();
		return;
	}
	menuBar = hs.menubar.create();
	menuBar.setMenu(buildMenu);
	refreshIcon();
	hs.notify.show("Capslock", "Working correctly", () => undefined);
};

const requestPermission = (): void => {
	hs.ui
		.dialog("Input Monitoring failed!")
		.informativeText(
			"Capslock needs input monitoring in order to work. Please restart config and grant access.",
		)
		.buttons(["Continue", "Reload Config", "Request Permission"])
		.onButton((index) => {
			if (index === 0) {
				hs.ui.alert("Disabling capslock").font(HSFont.title2()).duration(2).padding(30).show();
			} else if (index === 2) {
				hs.permissions.requestInputMonitoring();
			} else {
				hs.reload();
			}
		})
		.style("critical")
		.show();
};

if (hs.permissions.checkInputMonitoring()) startCapsLock();
else requestPermission();
