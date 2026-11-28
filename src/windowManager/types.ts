// Shared types for the windowManager on-screen menu.

export interface MenuButton {
	readonly key: string;
	readonly symbol: string;
	readonly fn: () => void;
}

export type Direction = "down" | "left" | "right" | "up";

export type CordinatesType = {
	x: number;
	y: number;
	w: number;
	h: number;
};

export type PositionType = {
	bottom: CordinatesType;
	center: CordinatesType;
	leftBottom: CordinatesType;
	leftThird: CordinatesType;
	leftTop: CordinatesType;
	rightBottom: CordinatesType;
	rightThird: CordinatesType;
	rightTop: CordinatesType;
	top: CordinatesType;
};
