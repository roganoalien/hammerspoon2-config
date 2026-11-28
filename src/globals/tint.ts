export interface CanvasColor {
	readonly alpha: number;
	readonly blue: number;
	readonly green: number;
	readonly red: number;
}

const cache = new Map<string, HSImage>();

export const canvasColor = (hex: string): CanvasColor => {
	const t = hex.replace("#", "");
	const full = t.length === 3 ? [...t].map((c) => c + c).join("") : t;
	const at = (i: number): number => Number.parseInt(full.slice(i, i + 2), 16) / 255;
	return {
		alpha: full.length >= 8 ? at(6) : 1,
		blue: at(4),
		green: at(2),
		red: at(0),
	};
};

export const tintSymbol = (name: string, hex: string, box: number): HSImage | null => {
	const key = `${name}|${hex}|${box}`;
	const cached = cache.get(key);
	if (cached) return cached;

	const source = HSImage.fromSymbol(name);
	if (!source) return null;
	source.size = new HSSize(box, box);

	const frame = { h: box, w: box, x: 0, y: 0 };
	const canvas = hs.canvas.create(frame);
	canvas.appendElements([
		{
			frame,
			image: source,
			imageAlignment: "center",
			imageScaling: "scaleProportionally",
			type: "image",
		},
		{
			action: "fill",
			compositeRule: "sourceIn",
			fillColor: canvasColor(hex),
			frame,
			type: "rectangle",
		},
	]);

	const tinted = canvas.imageFromCanvas() ?? source;
	canvas.destroy();
	cache.set(key, tinted);
	return tinted;
};
