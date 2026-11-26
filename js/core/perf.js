// ============================================================
//  CHAKRA CORE – perf.js
//  Device tier detection.  Runs for 1.5 s of frame times,
//  then resolves a promise with 'full' | 'medium' | 'lite'.
// ============================================================

class PerfDetector {
  constructor () {
    this.tier        = 'full';  // default until detected
    this._resolved   = false;
    this._promise    = null;
    this._resolve    = null;
    this._samples    = [];
    this._start      = 0;
    this._rafId      = null;
  }

  /** Call once at boot.  Returns a Promise<'full'|'medium'|'lite'> */
  detect () {
    if (this._promise) return this._promise;
    this._promise = new Promise(res => { this._resolve = res; });
    this._start = performance.now();
    this._tick(performance.now());
    return this._promise;
  }

  _tick (ts) {
    if (this._resolved) return;
    const elapsed = ts - this._start;

    if (this._samples.length > 0) {
      const dt = ts - this._samples[this._samples.length - 1];
      this._samples.push(ts);
      // Keep last 30 samples
      if (this._samples.length > 31) this._samples.shift();
    } else {
      this._samples.push(ts);
    }

    if (elapsed >= 1500) {
      this._resolved = true;
      this.tier = this._computeTier();
      this._resolve(this.tier);
      return;
    }
    this._rafId = requestAnimationFrame(t => this._tick(t));
  }

  _computeTier () {
    if (this._samples.length < 5) return 'medium';

    // Calculate average frame time (ms)
    const gaps = [];
    for (let i = 1; i < this._samples.length; i++) {
      gaps.push(this._samples[i] - this._samples[i - 1]);
    }
    const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;

    // Also check navigator.hardwareConcurrency
    const cores = navigator.hardwareConcurrency || 2;

    // Heuristics
    if (avg < 20 && cores >= 4)  return 'full';    // ≥50 fps, 4+ cores
    if (avg < 35 || cores >= 2)  return 'medium';  // ≥28 fps
    return 'lite';                                  // below that
  }

  /** Returns true in lite mode */
  get isLite   () { return this.tier === 'lite';   }
  get isMedium () { return this.tier === 'medium'; }
  get isFull   () { return this.tier === 'full';   }

  /** Max particles to spawn given tier */
  particleCap (full = 80, medium = 40, lite = 12) {
    if (this.tier === 'full')   return full;
    if (this.tier === 'medium') return medium;
    return lite;
  }

  /** Whether to render blur / shadow filters */
  get allowBlur () { return this.tier !== 'lite'; }
}

export const perf = new PerfDetector();
export default perf;
