export type AnchorPosType =
	| "bottom-left"
	| "bottom-center"
	| "bottom-right"
	| "top-left"
	| "top-center"
	| "top-right"
	| "center";

export interface AnchorFrame {
	readonly h: number;
	readonly w: number;
	readonly x: number;
	readonly y: number;
}
