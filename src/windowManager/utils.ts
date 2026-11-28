import { POSITIONS } from "./config";
import type { CordinatesType, Direction } from "./types";

export const snapTo = (unit: CordinatesType): boolean => {
	const win = hs.window.focusedWindow();
	if (!win) return false;

	const screen = win.screen ?? hs.screen.main();
	if (!screen) return false;

	const target = new HSRect(unit.x, unit.y, unit.w, unit.h).fromUnitRect(screen.frame);
	return win.moveAndResize(target);
};

export const handleWindowPos = (direction: Direction): void => {
	const win = hs.window.focusedWindow();
	if (!win) return;

	switch (direction) {
		case "left":
			hs.window.moveToLeftHalf(win);
			break;
		case "right":
			hs.window.moveToRightHalf(win);
			break;
		case "up":
			hs.window.maximize(win);
			break;
		case "down":
			snapTo(POSITIONS.center);
			break;
	}
};
