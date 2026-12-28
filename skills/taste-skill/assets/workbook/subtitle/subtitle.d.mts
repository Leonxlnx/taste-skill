export interface Cue {
  /** Start in seconds, rounded to tenths. The first cue starts at zero. */
  start: number;
  /** Up to 40 characters. */
  text: string;
}

export interface TimedCue extends Cue {
  /** Start of the next cue or the end of the scene, in seconds. */
  end: number;
}

export interface Options {
  /** Supply at least one cue. Each must span at least a fifth of the scene. */
  cues: readonly Cue[];
  /** Scene length in seconds, at least one. */
  duration: number;
  /** Initial playhead position in seconds. Defaults to 0. */
  time?: number;
  /** Nonempty list of style names. Defaults to Bold, Italic and Mono. */
  styles?: readonly string[];
  /** Hold the picture during reduced-motion playback. Defaults to false. */
  holdForReducedMotion?: boolean;
  /** Runs on mount and whenever the picture updates. */
  onFrame?: (seconds: number, reducedMotion: boolean) => void;
  /** Runs on mount and when the text, cuts or selected style change. */
  onChange?: (cues: TimedCue[], style: string) => void;
}

/** Dispose to stop playback and remove the editor controls, keeping the scene. */
export function mount(root: Element, options: Options): () => void;
