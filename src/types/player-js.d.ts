declare module "player.js" {
  type Callback<T> = (value: T) => void;
  export class Player {
    constructor(elem: HTMLIFrameElement | string);
    on(event: "ready" | "play" | "pause" | "ended", callback: () => void): void;
    on(event: "timeupdate", callback: Callback<{ seconds: number; duration: number }>): void;
    on(event: "playbackratechange", callback: Callback<number>): void;
    on(event: "error", callback: Callback<unknown>): void;
    off(event: string, callback?: unknown): void;
    play(): void;
    pause(): void;
    getCurrentTime(callback: Callback<number>): void;
    setCurrentTime(seconds: number): void;
    getDuration(callback: Callback<number>): void;
    getPaused(callback: Callback<boolean>): void;
    /** Raw player.js message; Bunny's playback-rate methods go through here. */
    send(data: { method: string; value?: unknown }, callback?: (value: unknown) => void): boolean;
    supports(kind: "method" | "event", names: string | string[]): boolean;
  }
  export class HTML5Adapter {
    constructor(video: HTMLVideoElement);
    ready(): void;
  }
  const playerjs: { Player: typeof Player; HTML5Adapter: typeof HTML5Adapter };
  export default playerjs;
}
