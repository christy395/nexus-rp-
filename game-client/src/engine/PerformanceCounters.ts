/**
 * Lightweight NEXUS frame-time and renderer counters.
 *
 * Call sample() once per rendered frame. Renderer draw-call and triangle
 * values are populated by the game loop when its performance overlay updates.
 */
export class PerformanceCounters {
  fps = 0;
  frameMs = 0;
  drawCalls = 0;
  triangles = 0;

  private framesInWindow = 0;
  private elapsedInWindow = 0;
  private readonly recentFrameTimes: number[] = [];

  sample(realDt: number, frameMs: number): void {
    if (!Number.isFinite(realDt) || realDt <= 0 ||
        !Number.isFinite(frameMs) || frameMs < 0) return;

    this.framesInWindow++;
    this.elapsedInWindow += realDt;
    this.recentFrameTimes.push(frameMs);
    if (this.recentFrameTimes.length > 30) this.recentFrameTimes.shift();

    let total = 0;
    for (const value of this.recentFrameTimes) total += value;
    this.frameMs = total / this.recentFrameTimes.length;

    if (this.elapsedInWindow >= 0.5) {
      this.fps = this.framesInWindow / this.elapsedInWindow;
      this.framesInWindow = 0;
      this.elapsedInWindow = 0;
    }
  }
}
