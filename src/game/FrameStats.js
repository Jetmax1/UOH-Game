/**
 * Frame-time statistics for the ?debug=1 overlay: average fps and the 50th,
 * 95th and 99th percentile frame times over the last few seconds. The targets
 * in docs/3d-prototype-plan.md are measured with this.
 */
export class FrameStats {
  constructor(windowSize = 300) {
    this.windowSize = windowSize;
    this.samples = [];
  }

  /** Record one frame's duration in milliseconds. */
  add(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    this.samples.push(ms);
    if (this.samples.length > this.windowSize) this.samples.shift();
  }

  /** Nearest-rank percentile, p in [0, 100]. */
  percentile(p) {
    if (this.samples.length === 0) return 0;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const rank = Math.ceil((p / 100) * sorted.length);
    return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
  }

  summary() {
    const n = this.samples.length;
    const mean = n ? this.samples.reduce((s, v) => s + v, 0) / n : 0;
    return {
      fps: mean ? 1000 / mean : 0,
      p50: this.percentile(50),
      p95: this.percentile(95),
      p99: this.percentile(99),
      count: n
    };
  }
}

/**
 * A small fixed overlay that shows FrameStats plus any extra lines the
 * renderer reports (draw calls, triangles). Updated twice a second.
 */
export class FrameStatsOverlay {
  constructor(label) {
    this.stats = new FrameStats();
    this.label = label;
    this.extra = () => [];
    this.lastPaint = 0;
    this.el = document.createElement('div');
    this.el.id = 'frame-stats';
    Object.assign(this.el.style, {
      position: 'fixed', left: '8px', bottom: '8px', zIndex: 9999,
      padding: '6px 8px', font: '11px/1.35 monospace', color: '#d8f5e0',
      background: 'rgba(0,0,0,0.6)', borderRadius: '4px', pointerEvents: 'none',
      whiteSpace: 'pre'
    });
    document.body.appendChild(this.el);
  }

  frame(ms, now) {
    this.stats.add(ms);
    if (now - this.lastPaint < 500) return;
    this.lastPaint = now;
    const s = this.stats.summary();
    const lines = [
      `${typeof this.label === 'function' ? this.label() : this.label}  ${s.fps.toFixed(0)} fps`,
      `p50 ${s.p50.toFixed(1)}  p95 ${s.p95.toFixed(1)}  p99 ${s.p99.toFixed(1)} ms`,
      ...this.extra()
    ];
    this.el.textContent = lines.join('\n');
  }
}
