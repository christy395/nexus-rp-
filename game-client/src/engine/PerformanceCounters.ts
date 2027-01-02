/**
 * NEXUS frame-time sampler.
 * Maintains a smoothed frame-time estimate and a half-second FPS window.
 */
export class PerformanceCounters {
  fps = 0;
  frameMs = 0;
  drawCalls = 0;
  triangles = 0;

  private frameCount = 0;
  private elapsedSeconds = 0;
  private hasFrameSample = false;

  sample(realDt: number, frameDurationMs: number): void {
    if (!Number.isFinite(realDt) || !Number.isFinite(frameDurationMs) || realDt <= 0) return;

    const dt = Math.min(realDt, 1);
    const duration = Math.max(0, frameDurationMs);
    const smoothing = 1 - Math.exp(-dt / 0.35);

    if (!this.hasFrameSample) {
      this.frameMs = duration;
      this.hasFrameSample = true;
    } else {
      this.frameMs += (duration - this.frameMs) * smoothing;
    }

    this.frameCount++;
    this.elapsedSeconds += dt;

    if (this.elapsedSeconds >= 0.5) {
      this.fps = this.frameCount / this.elapsedSeconds;
      this.frameCount = 0;
      this.elapsedSeconds = 0;
    }
  }
}
