/** Messages between the page and the journey's renderer (worker or main thread). */
export type JourneyLang = "en" | "ar";

export type WorldOptions = {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  /** CSS pixels of the stage. */
  width: number;
  height: number;
  dpr: number;
  /** CSS pixels at the top covered by the site header. */
  top: number;
  /** A phone-sized screen: smaller textures. */
  small: boolean;
  /** Folder of the baked scenes, absolute URL without a trailing slash. */
  base: string;
  lang: JourneyLang;
  /** Where the visitor already is when the scene is ready. */
  progress: number;
  onEvent: (event: WorldEvent) => void;
};

export type WorldEvent = "ready" | "full" | "slow" | "fail";

export type World = {
  /** Chapter index + progress inside it, 0 … 6. */
  progress(q: number): void;
  resize(width: number, height: number): void;
  /** Pointer position from the centre of the stage, -0.5 … 0.5. */
  pointer(x: number, y: number): void;
  /** Off screen: stop drawing. */
  visible(on: boolean): void;
  /** One settled picture at q, without ambient motion (used to make the still images). */
  still(q: number): void;
  dispose(): void;
};

export type WorkerRequest =
  | { type: "init"; options: Omit<WorldOptions, "onEvent"> }
  | { type: "progress"; q: number }
  | { type: "resize"; width: number; height: number }
  | { type: "pointer"; x: number; y: number }
  | { type: "visible"; on: boolean };
