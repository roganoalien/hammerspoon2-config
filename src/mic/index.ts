// mic.js
// Menu bar microphone indicator.
//   - Icon reflects the default input device's mute state:
//       muted  -> "mic.slash"
//       live   -> "mic.fill"
//   - Click the item to toggle mute.
//   - Per-device events: "min" (mute), "vmin" (input volume), "inUse" (any app
//     using the mic; the item is only visible while in use). Each event only
//     updates what it affects. Re-binds when the default input device changes ("dIn").
//
// Docs:
//   https://cmsj.github.io/Hammerspoon2/main/ts/classes/HSAudioDevice.html
//   https://cmsj.github.io/Hammerspoon2/main/ts/modules/hs.audiodevice.html

// --- State ------------------------------------------------------------------
type MicEvent = "init" | "min" | "vmin" | "inUse";

let mic: HSAudioDevice | null = null;

const iconLive = HSImage.fromSymbol("mic.fill");
const iconMuted = HSImage.fromSymbol("mic.slash.fill");
if (iconLive) iconLive.template = true;
if (iconMuted) iconMuted.template = true;

const bar: HSMenuBarItem = hs.menubar.create(true);

// --- Rendering --------------------------------------------------------------

// Updates only the part of the menubar item that the triggering event affects.
const refresh = (event: MicEvent): void => {
	if (!mic) {
		bar.hide();
		return;
	}

	if (event === "init" || event === "inUse") {
		if (mic.isInUse !== bar.isVisible()) {
			if (mic.isInUse) bar.show();
			else bar.hide();
		}
	}

	if (event === "init" || event === "min") {
		bar.setIcon(mic.inputMuted ? iconMuted : iconLive);
	}

	if (event !== "inUse") {
		const volume = mic.inputVolume;
		const status = mic.inputMuted
			? "Muted"
			: volume === null
				? "Live"
				: `Live — ${Math.round(volume * 100)}%`;
		bar.setTooltip(`${mic.name} — ${status}`);
		bar.setMenu([
			{ disabled: true, title: mic.name },
			{ disabled: true, title: `Status: ${status}` },
			{ title: "-" },
			{ fn: () => toggleMute(), title: mic.inputMuted ? "Unmute" : "Mute" },
		]);
	}
};

const toggleMute = (): void => {
	if (!mic) return;
	mic.inputMuted = !mic.inputMuted;
	refresh("min");
};

// --- Listeners --------------------------------------------------------------
const listeners = {
	inUse: () => refresh("inUse"),
	min: () => refresh("min"),
	vmin: () => refresh("vmin"),
} as const;

const bindMic = (): void => {
	if (mic) {
		for (const [event, listener] of Object.entries(listeners)) {
			try {
				mic.off(event as keyof typeof listeners, listener);
			} catch (err) {
				console.error(`mic: failed to unwatch ${event}: ${err}`);
			}
		}
	}

	mic = hs.audiodevice.defaultInputDevice();

	if (mic) {
		for (const [event, listener] of Object.entries(listeners)) {
			try {
				mic.on(event as keyof typeof listeners, listener);
			} catch (err) {
				console.error(`mic: failed to watch ${event}: ${err}`);
			}
		}
	}

	refresh("init");
};

// --- Wire up ----------------------------------------------------------------
bindMic();

// Re-bind when the system default input device changes (e.g. USB mic plugged
// in and becomes default).
try {
	hs.audiodevice.on("dIn", bindMic);
} catch (err) {
	console.error(`mic.js: failed to watch default input device: ${err}`);
}

// --- Intercept the mic / F5 key (keyCode 176) -------------------------------
// This key normally triggers macOS Dictation. We tap it, suppress it with
// `consume`, and toggle the mic mute instead. A modify tap (listenOnly=false)
// is required so the return value can suppress the event. Requires
// Accessibility permission. The tap is NOT garbage collected — keep the
// reference and removeWatcher() if you ever tear it down.
const MIC_KEYCODE = 176;
let micKeyTap: HSEventTap | null = null;

try {
	const keyDown = hs.eventtap.eventTypes.keyDown;
	const systemDefined = hs.eventtap.eventTypes.systemDefined;
	const types = [keyDown, systemDefined].filter((t): t is number => t !== undefined);

	micKeyTap = hs.eventtap.addWatcher(
		types,
		(event) => {
			if (event.keyCode === MIC_KEYCODE) {
				// Toggle once, on the key-down edge only, to avoid double-firing
				// on the matching key-up event.
				const sk = event.systemKey;
				const isDown = sk ? sk.isDown : true;
				if (isDown) toggleMute();
				return hs.eventtap.consume; // block dictation
			}
			return hs.eventtap.emit; // let everything else through
		},
		false, // modify tap — required to consume
	);

	if (micKeyTap) {
		micKeyTap.start();
	} else {
		console.error("mic.js: could not create mic-key tap (Accessibility permission?)");
	}
} catch (err) {
	console.error(`mic.js: failed to start mic-key tap: ${err}`);
}
