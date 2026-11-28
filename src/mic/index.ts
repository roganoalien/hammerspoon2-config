type MicEvent = "init" | "min" | "vmin" | "inUse";

const MIC_KEYCODE = 176;

let mic: HSAudioDevice | null = null;
let micKeyTap: HSEventTap | null = null;

const iconLive = HSImage.fromSymbol("mic.fill");
const iconMuted = HSImage.fromSymbol("mic.slash.fill");
if (iconLive) iconLive.template = true;
if (iconMuted) iconMuted.template = true;

const bar: HSMenuBarItem = hs.menubar.create(true);

const statusText = (device: HSAudioDevice): string => {
	if (device.inputMuted) return "Muted";
	const volume = device.inputVolume;
	return volume === null ? "Live" : `Live — ${Math.round(volume * 100)}%`;
};

const toggleMute = (): void => {
	if (!mic) return;
	mic.inputMuted = !mic.inputMuted;
	refresh("min");
};

const buildMenu = (): Array<Record<string, unknown>> => {
	if (!mic) return [];
	return [
		{ disabled: true, title: mic.name },
		{ disabled: true, title: `Status: ${statusText(mic)}` },
		{ title: "-" },
		{ fn: toggleMute, title: mic.inputMuted ? "Unmute" : "Mute" },
	];
};

const refresh = (event: MicEvent): void => {
	if (!mic) {
		bar.hide();
		return;
	}

	if ((event === "init" || event === "inUse") && mic.isInUse !== bar.isVisible()) {
		if (mic.isInUse) bar.show();
		else bar.hide();
	}

	if (event === "init" || event === "min") {
		bar.setIcon(mic.inputMuted ? iconMuted : iconLive);
	}

	if (event !== "inUse") {
		bar.setTooltip(`${mic.name} — ${statusText(mic)}`);
	}
};

const listeners = {
	inUse: () => refresh("inUse"),
	min: () => refresh("min"),
	vmin: () => refresh("vmin"),
} as const;

type ListenerEvent = keyof typeof listeners;

const eachListener = (device: HSAudioDevice, action: "on" | "off"): void => {
	for (const [event, listener] of Object.entries(listeners) as Array<[ListenerEvent, () => void]>) {
		try {
			device[action](event, listener);
		} catch (err) {
			console.error(`mic: failed to ${action} ${event}: ${err}`);
		}
	}
};

const bindMic = (): void => {
	if (mic) eachListener(mic, "off");
	mic = hs.audiodevice.defaultInputDevice();
	if (mic) eachListener(mic, "on");
	refresh("init");
};

bar.setMenu(buildMenu);
bindMic();

try {
	hs.audiodevice.on("dIn", bindMic);
} catch (err) {
	console.error(`mic: failed to watch default input device: ${err}`);
}

// Consumes the mic key (F5) so macOS Dictation does not start; toggles mute instead.
// A modify tap (listenOnly = false) is required to consume events.
try {
	const { keyDown, systemDefined } = hs.eventtap.eventTypes;
	const types = [keyDown, systemDefined].filter((t): t is number => t !== undefined);

	micKeyTap = hs.eventtap.addWatcher(
		types,
		(event) => {
			if (event.keyCode !== MIC_KEYCODE) return hs.eventtap.emit;
			const key = event.systemKey;
			if (key ? key.isDown : true) toggleMute();
			return hs.eventtap.consume;
		},
		false,
	);

	if (micKeyTap) micKeyTap.start();
	else console.error("mic: could not create mic-key tap (Accessibility permission?)");
} catch (err) {
	console.error(`mic: failed to start mic-key tap: ${err}`);
}
