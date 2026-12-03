import path from "node:path";
import { LivePreview, type LivePreviewOptions, type PreviewStatus } from "../preview/live-preview.js";

/**
 * Runs one live preview per project for the Studio, so the Project screen can open the real generated site beside the
 * spec. Previews are stopped when the Studio stops.
 */
export class PreviewManager {
  private readonly previews = new Map<string, LivePreview>();

  constructor(private readonly defaults: Partial<LivePreviewOptions> = {}) {}

  private key(specFile: string): string {
    return path.resolve(specFile);
  }

  status(specFile: string): PreviewStatus | undefined {
    return this.previews.get(this.key(specFile))?.getStatus();
  }

  /** Starts the preview if it is not running, and returns as soon as its address is known. The first build may take a while. */
  async start(specFile: string): Promise<PreviewStatus> {
    const key = this.key(specFile);
    const running = this.previews.get(key);
    if (running) return running.getStatus();

    const preview = new LivePreview({ ...this.defaults, specFile: key, port: this.defaults.port ?? 4400 });
    this.previews.set(key, preview);
    const addressKnown = new Promise<PreviewStatus>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("The preview did not start in time.")), 10_000);
      preview.on("status", (s: PreviewStatus) => {
        if (s.shellUrl) {
          clearTimeout(timer);
          resolve(s);
        }
      });
    });
    preview.start().catch(() => undefined);
    try {
      return await addressKnown;
    } catch (err) {
      this.previews.delete(key);
      await preview.stop();
      throw err;
    }
  }

  async stop(specFile: string): Promise<boolean> {
    const key = this.key(specFile);
    const preview = this.previews.get(key);
    if (!preview) return false;
    this.previews.delete(key);
    await preview.stop();
    return true;
  }

  async stopAll(): Promise<void> {
    const all = [...this.previews.values()];
    this.previews.clear();
    await Promise.all(all.map((p) => p.stop()));
  }
}
