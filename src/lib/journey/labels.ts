/**
 * Lettering inside the scene that moves (notes, invoices, signs) is drawn once per
 * language into labels.webp. These are the places on that sheet, in pixels.
 */
export const SHEET = { width: 2048, height: 1216 } as const;

export type Rect = readonly [x: number, y: number, w: number, h: number];

/** 3 columns × 3 notes */
export const noteRect = (column: number, row: number): Rect => [column * 648, row * 240, 640, 232];
export const OFFLINE: Rect = [0, 728, 880, 184];
export const SYNCED: Rect = [888, 728, 880, 184];
export const RECORD: Rect = [0, 920, 220, 288];
export const INVOICE: Rect = [232, 920, 150, 210];
