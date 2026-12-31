/**
 * Adapted from LEONIDA's frame-performance counters.
 * Original copyright: Copyright (c) 2026 BridgeMind.
 * Used under the MIT License; see THIRD_PARTY_LEONIDA_LICENSE.txt.
 */
export class PerformanceCounters {
  fps = 0;
  frameMs = 0;
  drawCalls = 0;
  triangles = 0;
  private frames = 0;
  private elapsed = 0;
  sample(realDt: number, frameMs: number): void {
    this.frames++;
    this.elapsed += realDt;
    this.frameMs = this.frameMs * 0.9 + frameMs * 0.1;
    if (this.elapsed >= 0.5) {
      this.fps = this.frames / this.elapsed;
      this.frames = 0;
      this.elapsed = 0;
    }
  }
}