// The on-screen menu definition: a 3×3 grid of buttons.
//
//   1 top-left      2 top          3 top-right
//   4 middle-left   5 center       6 right
//   7 bottom-left   8 bottom       9 bottom-right

import { POSITIONS } from "./config";
import type { CordinatesType, MenuButton } from "./types";
import { snapTo } from "./utils";

const button = (key: string, symbol: string, position: CordinatesType): MenuButton => ({
	fn: () => {
		snapTo(position);
	},
	key,
	symbol,
});

export const MENU: readonly MenuButton[] = [
	button("1", "rectangle.inset.topleading.filled", POSITIONS.leftTop),
	button("2", "rectangle.tophalf.filled", POSITIONS.top),
	button("3", "rectangle.inset.toptrailing.filled", POSITIONS.rightTop),
	button("4", "rectangle.lefthalf.filled", POSITIONS.leftThird),
	button("5", "rectangle.center.inset.filled", POSITIONS.center),
	button("6", "rectangle.righthalf.filled", POSITIONS.rightThird),
	button("7", "rectangle.inset.bottomleading.filled", POSITIONS.leftBottom),
	button("8", "rectangle.bottomhalf.filled", POSITIONS.bottom),
	button("9", "rectangle.inset.bottomtrailing.filled", POSITIONS.rightBottom),
];
