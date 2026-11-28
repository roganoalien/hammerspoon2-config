import type { AnchorFrame, AnchorPosType } from "./types";

const WIN = 100;

// Share of the free horizontal/vertical space used as the window offset.
const ANCHOR_SHARE: Readonly<Record<AnchorPosType, readonly [number, number]>> = {
	"bottom-center": [0.5, 0],
	"bottom-left": [0, 0],
	"bottom-right": [1, 0],
	center: [0.5, 0.5],
	"top-center": [0.5, 1],
	"top-left": [0, 1],
	"top-right": [1, 1],
};

export const frameForAnchor = (anchor: AnchorPosType, screenFrame: HSRect): AnchorFrame => {
	const [shareX, shareY] = ANCHOR_SHARE[anchor];
	return {
		h: WIN,
		w: WIN,
		x: screenFrame.x + (screenFrame.w - WIN) * shareX,
		y: screenFrame.y + (screenFrame.h - WIN) * shareY,
	};
};
