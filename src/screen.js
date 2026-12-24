const stacked = matchMedia('(max-width: 759px), (max-aspect-ratio: 1/1)');
/** Phones and upright tablets: the same condition as in style.css. */
export const isNarrow = () => stacked.matches;
export const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Drawing at a phone's full density costs four times the work for little to see. */
export const sharpness = () => Math.min(devicePixelRatio, isNarrow() ? 1.6 : 2);
