// ============================================================
//  CHAKRA CORE – engine.js
//  Single rAF loop, delta-time, pointer/keyboard input hub.
// ============================================================

import { perf } from './perf.js';

/** @typedef {{ update:(dt:number)=>void, render:(ctx:CanvasRenderingContext2D)=>void }} Scene */

class Engine {
  constructor () {
    this._scenes     = [];   // scene stack – top is active
    this._lastTs     = 0;
    this._rafId      = null;
    this._paused     = false;
    this._canvas     = null;
    this._ctx        = null;

    // Pointer state
    this.pointer = {
      x: 0, y: 0,
      down: false,
      startX: 0, startY: 0,
      startTime: 0,
    };

    // Key state
    this.keys = new Set();

    // Subscriber lists
    this._onPointerDown  = [];
    this._onPointerMove  = [];
    this._onPointerUp    = [];
    this._onKeyDown      = [];

    this._bindVisibility();
  }

  /* ---------- init ---------- */
  init (canvas) {
    this._canvas = canvas;
    this._ctx    = canvas.getContext('2d');
    this._resize();

    // Pointer events (covers touch, mouse, pen)
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown',  e => this._pDown(e),  { passive: false });
    canvas.addEventListener('pointermove',  e => this._pMove(e),  { passive: false });
    canvas.addEventListener('pointerup',    e => this._pUp(e),    { passive: false });
    canvas.addEventListener('pointercancel',e => this._pUp(e),    { passive: false });

    // Ensure pointerup outside canvas still ends drag/hold
    window.addEventListener('pointerup', e => {
      if (this.pointer.down && e.target !== canvas) this._pUp(e);
    });

    window.addEventListener('keydown', e => this._kDown(e));
    window.addEventListener('keyup',   e => this.keys.delete(e.key));
    window.addEventListener('resize',  () => this._resize());

    this._loop(0);
  }

  togglePause (forceState = null) {
    if (typeof forceState === 'boolean') {
      this._paused = forceState;
    } else {
      this._paused = !this._paused;
    }
    if (!this._paused) this._lastTs = performance.now();
    return this._paused;
  }
  get isPaused () { return this._paused; }

  /* ---------- scene management ---------- */
  push (scene) { this._scenes.push(scene); }
  pop  ()      { return this._scenes.pop(); }
  replace (scene) {
    this._scenes.length = 0;
    this._scenes.push(scene);
  }
  get currentScene () { return this._scenes[this._scenes.length - 1] || null; }

  /* ---------- main loop ---------- */
  _loop (ts) {
    this._rafId = requestAnimationFrame(t => this._loop(t));
    if (this._paused) return;

    const dt = Math.min((ts - this._lastTs) / 1000, 0.1); // cap at 100 ms
    this._lastTs = ts;

    const scene = this.currentScene;
    if (!scene) return;

    const ctx = this._ctx;
    ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);

    if (scene.update) scene.update(dt);
    if (scene.render) scene.render(ctx);
  }

  /* ---------- resize ---------- */
  _resize () {
    if (!this._canvas) return;
    let maxDpr = 2;
    if (perf.isLite) maxDpr = 1;
    else if (perf.isMedium) maxDpr = 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w   = this._canvas.clientWidth;
    const h   = this._canvas.clientHeight;
    this._canvas.width  = Math.round(w * dpr);
    this._canvas.height = Math.round(h * dpr);
    if (this._ctx) this._ctx.scale(dpr, dpr);
    if (this.currentScene?.onResize) this.currentScene.onResize(w, h);
  }

  get width  () { return this._canvas?.clientWidth  || 0; }
  get height () { return this._canvas?.clientHeight || 0; }

  /* ---------- pointer internals ---------- */
  _clientToCanvas (e) {
    const rect = this._canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left),
      y: (e.clientY - rect.top),
    };
  }

  _pDown (e) {
    if (e.target === this._canvas) {
      e.preventDefault();
    }
    const { x, y } = this._clientToCanvas(e);
    this.pointer = { x, y, down: true, startX: x, startY: y, startTime: performance.now() };
    this._emit(this._onPointerDown, { x, y, raw: e });
  }

  _pMove (e) {
    e.preventDefault();
    const { x, y } = this._clientToCanvas(e);
    this.pointer.x = x;
    this.pointer.y = y;
    this._emit(this._onPointerMove, { x, y, raw: e });
  }

  _pUp (e) {
    const { x, y } = this._clientToCanvas(e);
    const dx = x - this.pointer.startX;
    const dy = y - this.pointer.startY;
    const dt = performance.now() - this.pointer.startTime;
    this.pointer.down = false;
    this._emit(this._onPointerUp, { x, y, dx, dy, dt, raw: e });
  }

  _kDown (e) {
    this.keys.add(e.key);
    this._emit(this._onKeyDown, { key: e.key, raw: e });
  }

  _emit (list, data) { list.forEach(fn => fn(data)); }

  /* ---------- event subscription ---------- */
  onPointerDown (fn) { this._onPointerDown.push(fn); return () => this._removeListener(this._onPointerDown, fn); }
  onPointerMove (fn) { this._onPointerMove.push(fn); return () => this._removeListener(this._onPointerMove, fn); }
  onPointerUp   (fn) { this._onPointerUp.push(fn);   return () => this._removeListener(this._onPointerUp,   fn); }
  onKeyDown     (fn) { this._onKeyDown.push(fn);     return () => this._removeListener(this._onKeyDown,     fn); }

  _removeListener (list, fn) {
    const i = list.indexOf(fn);
    if (i !== -1) list.splice(i, 1);
  }

  /* ---------- visibility ---------- */
  _bindVisibility () {
    document.addEventListener('visibilitychange', () => {
      this._paused = document.hidden;
      if (!this._paused) this._lastTs = performance.now();
    });
  }

  /* ---------- helpers ---------- */
  /** Cancel all listeners added in a scene – call in scene.exit() */
  clearAllListeners () {
    this._onPointerDown.length = 0;
    this._onPointerMove.length = 0;
    this._onPointerUp.length   = 0;
    this._onKeyDown.length     = 0;
  }
}

export const engine = new Engine();
export default engine;
