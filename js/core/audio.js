// ============================================================
//  CHAKRA CORE – audio.js
//  Web Audio API bootstrap.  All synth music and SFX live here.
//  Actual sound generation implemented lazily after first user tap.
// ============================================================

class AudioEngine {
  constructor () {
    this._ctx       = null;
    this._master    = null;
    this._musicGain = null;
    this._sfxGain   = null;
    this._voiceGain = null;
    this._muted     = false;
    this._voiceOn   = true;
    this._currentLoop = null;
    this._loopTimeouts = [];
    this._currentTrack = null;
  }

  /* ---------- boot ---------- */
  /** Must be called inside a user-gesture handler */
  async init () {
    if (this._ctx) return;
    this._ctx = new (window.AudioContext || window.webkitAudioContext)();

    this._master    = this._ctx.createGain();
    this._musicGain = this._ctx.createGain();
    this._sfxGain   = this._ctx.createGain();
    this._voiceGain = this._ctx.createGain();

    this._master.gain.value    = 1.0;
    this._musicGain.gain.value = 0.35;   // music lower than voices per spec
    this._sfxGain.gain.value   = 0.7;
    this._voiceGain.gain.value = 1.0;

    this._musicGain.connect(this._master);
    this._sfxGain.connect(this._master);
    this._voiceGain.connect(this._master);
    this._master.connect(this._ctx.destination);

    if (this._ctx.state === 'suspended') {
      try {
        await Promise.race([this._ctx.resume(), new Promise(r => setTimeout(r, 250))]);
      } catch (e) {
        console.warn('AudioContext resume warning:', e);
      }
    }
  }

  get ready () { return !!this._ctx; }

  /* ---------- mute / unmute ---------- */
  setMute (muted) {
    this._muted = muted;
    if (!this._master) return;
    this._master.gain.value = muted ? 0 : 1;
  }
  toggleMute () { this.setMute(!this._muted); return this._muted; }
  get muted ()   { return this._muted; }

  setVoice (on) { this._voiceOn = on; }
  get voiceOn () { return this._voiceOn; }

  /* ---------- duck music during voice ---------- */
  duckMusic (duckGain = 0.1, durationSec = 3) {
    if (!this._musicGain) return;
    const g = this._musicGain.gain;
    g.cancelScheduledValues(this._ctx.currentTime);
    g.setTargetAtTime(duckGain, this._ctx.currentTime, 0.05);
    g.setTargetAtTime(0.35, this._ctx.currentTime + durationSec, 0.3);
  }

  /* ---------- low-level oscillator helpers ---------- */
  _osc (type, freq, startTime, duration, gainVal = 0.3, destination = null) {
    if (!this._ctx) return;
    const dest = destination || this._sfxGain;
    const osc  = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainVal, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  _noise (startTime, duration, gainVal = 0.15, destination = null) {
    if (!this._ctx) return;
    const dest    = destination || this._sfxGain;
    const bufSize = this._ctx.sampleRate * duration;
    const buf     = this._ctx.createBuffer(1, bufSize, this._ctx.sampleRate);
    const data    = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src  = this._ctx.createBufferSource();
    const gain = this._ctx.createGain();
    src.buffer = buf;
    gain.gain.setValueAtTime(gainVal, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    src.connect(gain);
    gain.connect(dest);
    src.start(startTime);
  }

  /* ---------- SFX ---------- */
  playTaiko (time = 0) {
    if (!this._ctx) return;
    const t = this._ctx.currentTime + time;
    // Low thud
    this._osc('sine', 80, t, 0.4, 0.8, this._sfxGain);
    this._osc('sine', 60, t, 0.5, 0.6, this._sfxGain);
    this._noise(t, 0.1, 0.4, this._sfxGain);
  }

  playKunaiTink () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    this._osc('triangle', 1200, t, 0.05, 0.4);
    this._osc('sine',      800, t, 0.08, 0.2);
  }

  playKunaiWhoosh () {
    if (!this._ctx) return;
    const t  = this._ctx.currentTime;
    const osc  = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.15);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(this._sfxGain);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  playCorrect () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    [523, 659, 784].forEach((f, i) => this._osc('sine', f, t + i * 0.07, 0.2, 0.3));
  }

  playWrong () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    this._osc('sawtooth', 180, t, 0.3, 0.4);
    this._osc('sawtooth', 160, t + 0.05, 0.3, 0.3);
  }

  playSealStamp () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    this._noise(t, 0.05, 0.6);
    this._osc('square', 300, t, 0.1, 0.4);
    this._osc('sine',   150, t, 0.2, 0.5);
  }

  playSmokePuff () {
    if (!this._ctx) return;
    this._noise(this._ctx.currentTime, 0.12, 0.25);
  }

  playScrollUnroll () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    this._noise(t, 0.3, 0.1);
    this._osc('sine', 400, t + 0.1, 0.2, 0.15);
  }

  playLightningCrack () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    this._noise(t, 0.05, 0.9);
    this._noise(t + 0.05, 0.4, 0.3);
  }

  playGlassShatter () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      this._osc('triangle', 800 + Math.random() * 1500, t + i * 0.03, 0.1 + Math.random() * 0.2, 0.2);
    }
    this._noise(t, 0.3, 0.3);
  }

  playChakraCharge (progress = 0) {
    // Returns a continuously rising tone; call with progress 0→1
    if (!this._ctx) return;
    const t   = this._ctx.currentTime;
    const freq = 220 + progress * 440;
    this._osc('sine', freq, t, 0.08, 0.15 + progress * 0.2);
  }

  playVictoryBeat () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => {
      this._osc('sine',     f,      t + i * 0.1,       0.3, 0.3);
      this._osc('triangle', f * 1.5, t + i * 0.1 + 0.05, 0.2, 0.15);
    });
  }

  playLeafSwirl () {
    if (!this._ctx) return;
    this._noise(this._ctx.currentTime, 0.5, 0.08);
  }

  playCrowCall () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    [520, 440, 480, 400].forEach((f, i) => {
      this._osc('sawtooth', f, t + i * 0.12, 0.1, 0.25);
    });
  }

  playTick () {
    if (!this._ctx) return;
    this._osc('sine', 1000, this._ctx.currentTime, 0.03, 0.2);
  }

  /* ---------- Speech synthesis / MP3 voice system ---------- */
  speak (idOrLine, charId = 'nar', onEnd = null) {
    if (!this._voiceOn) { onEnd?.(); return; }

    // Look up voice line if id was passed
    let line = idOrLine;
    let char = charId;
    let voiceId = null;

    // Check if idOrLine is an ID like 'nar_intro', 'shi_m2', etc.
    if (typeof idOrLine === 'string' && idOrLine.includes('_')) {
      const charPrefix = idOrLine.split('_')[0];
      if (['nar', 'kak', 'shi', 'sas'].includes(charPrefix)) {
        voiceId = idOrLine;
        char = charPrefix;
        // Resolve the actual dialogue text from VOICE_LINES
        const VOICE_LINES = [
          { id: 'nar_intro', line: "Hey! Ready to become a shinobi?" },
          { id: 'nar_m1',    line: "Clones, assemble! Each one has a job." },
          { id: 'nar_good',  line: "Yes! That's the right clone!" },
          { id: 'nar_bad',   line: "Oops! Wrong clone, try the next!" },
          { id: 'kak_path',  line: "Observe first, then choose." },
          { id: 'kak_scan',  line: "Look beneath the label." },
          { id: 'kak_m3',    line: "Two of these are worth your time." },
          { id: 'shi_m2',    line: "Keep your private scrolls on your laptop." },
          { id: 'shi_wifi',  line: "No internet? Local features keep running." },
          { id: 'shi_big',   line: "Huge jobs? The cloud still helps." },
          { id: 'shi_end',   line: "A plan beats a shiny box." },
          { id: 'sas_boss',  line: "Don't be dazzled by the flash." },
          { id: 'sas_hit',   line: "Break the illusion. Now." },
          { id: 'sas_win',   line: "Not bad, apprentice." },
          { id: 'nar_win',   line: "You did it! Show this scroll in the store!" },
        ];
        const found = VOICE_LINES.find(v => v.id === idOrLine);
        if (found) line = found.line;
      }
    }

    // Always broadcast subtitle with resolved text
    window.dispatchEvent(new CustomEvent('chakra:subtitle', {
      detail: { text: line, char, duration: Math.max(3000, line.length * 90) }
    }));

    // Try assets/voice/<id>.mp3 first if voiceId exists
    if (voiceId) {
      const audioUrl = `assets/voice/${voiceId}.mp3`;
      const snd = new Audio();
      let hasEnded = false;
      const finish = () => {
        if (!hasEnded) {
          hasEnded = true;
          onEnd?.();
        }
      };

      snd.src = audioUrl;
      snd.volume = this._muted ? 0 : 0.85;

      const playPromise = snd.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          this.duckMusic(0.12, snd.duration || 3);
          snd.onended = finish;
        }).catch(() => {
          // Fall back to Web Speech API
          this._fallbackSpeech(line, char, finish);
        });
        return;
      }
    }

    this._fallbackSpeech(line, char, onEnd);
  }

  _fallbackSpeech (line, charId, onEnd) {
    if (!this._voiceOn || !window.speechSynthesis) { onEnd?.(); return; }

    const utter = new SpeechSynthesisUtterance(line);
    const params = {
      nar: { pitch: 1.3, rate: 1.1 },
      kak: { pitch: 0.9, rate: 0.9 },
      shi: { pitch: 1.0, rate: 0.95 },
      sas: { pitch: 0.8, rate: 0.85 },
    };
    const p = params[charId] || { pitch: 1, rate: 1 };
    utter.pitch = p.pitch;
    utter.rate  = p.rate;
    utter.volume = this._muted ? 0 : 1;
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();

    this.duckMusic(0.12, (line.length / 12) + 1);
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    } catch (_) {
      onEnd?.();
    }
  }

  /* ---------- Music loops (synthesised with crossfades) ---------- */
  startMusic (track = 'forest') {
    if (this._currentTrack === track) return;

    const schedules = {
      forest:     () => this._loopForest(),
      rooftops:   () => this._loopRooftops(),
      boss:       () => this._loopBoss(),
      victory:    () => this._loopVictory(),
    };

    const targetFn = schedules[track] || schedules.forest;

    if (this._ctx && this._musicGain && this._currentTrack) {
      // Smooth 350ms crossfade
      const now = this._ctx.currentTime;
      this._musicGain.gain.cancelScheduledValues(now);
      this._musicGain.gain.setValueAtTime(this._musicGain.gain.value, now);
      this._musicGain.gain.linearRampToValueAtTime(0.01, now + 0.35);

      setTimeout(() => {
        this.stopMusic();
        this._currentTrack = track;
        targetFn();
        if (this._ctx && this._musicGain) {
          const t2 = this._ctx.currentTime;
          this._musicGain.gain.setValueAtTime(0.01, t2);
          this._musicGain.gain.linearRampToValueAtTime(0.35, t2 + 0.4);
        }
      }, 350);
    } else {
      this.stopMusic();
      this._currentTrack = track;
      targetFn();
    }
  }

  stopMusic () {
    this._loopTimeouts.forEach(id => clearTimeout(id));
    this._loopTimeouts = [];
    if (this._currentLoop) {
      try { this._currentLoop.stop(); } catch (_) {}
      this._currentLoop = null;
    }
  }

  _scheduleLoop (fn, intervalMs) {
    const run = () => {
      if (!this._ctx) return;
      fn();
      const id = setTimeout(run, intervalMs);
      this._loopTimeouts.push(id);
    };
    run();
  }

  // Calm forest: slow taiko + pentatonic pluck
  _loopForest () {
    this._scheduleLoop(() => {
      if (!this._ctx) return;
      const t = this._ctx.currentTime;
      const penta = [261, 294, 329, 392, 440];
      // Taiko on beats 1 and 3
      this._osc('sine', 90, t,     0.4, 0.3, this._musicGain);
      this._osc('sine', 90, t + 1, 0.4, 0.3, this._musicGain);
      // Pluck on offbeats
      const note1 = penta[Math.floor(Math.random() * penta.length)];
      const note2 = penta[Math.floor(Math.random() * penta.length)];
      this._osc('triangle', note1, t + 0.5, 0.3, 0.2, this._musicGain);
      this._osc('triangle', note2, t + 1.5, 0.3, 0.2, this._musicGain);
    }, 2000);
  }

  // Faster rooftops loop
  _loopRooftops () {
    this._scheduleLoop(() => {
      if (!this._ctx) return;
      const t = this._ctx.currentTime;
      const penta = [392, 440, 523, 587, 659];
      [0, 0.5, 1, 1.5].forEach((offset, i) => {
        this._osc('sine',    80 + (i % 2 ? 10 : 0), t + offset, 0.25, 0.25, this._musicGain);
        const note = penta[Math.floor(Math.random() * penta.length)];
        this._osc('triangle', note, t + offset + 0.25, 0.2, 0.15, this._musicGain);
      });
    }, 2000);
  }

  // Tense boss loop
  _loopBoss () {
    this._scheduleLoop(() => {
      if (!this._ctx) return;
      const t = this._ctx.currentTime;
      this._osc('sawtooth', 60,  t,      0.3, 0.3, this._musicGain);
      this._osc('square',   120, t + 0.25, 0.1, 0.2, this._musicGain);
      this._osc('sawtooth', 55,  t + 0.5, 0.3, 0.3, this._musicGain);
      this._osc('sine',     220, t + 0.75, 0.2, 0.15, this._musicGain);
      this._noise(t + 0.9, 0.1, 0.05, this._musicGain);
    }, 1000);
  }

  // Short triumphant fanfare
  _loopVictory () {
    if (!this._ctx) return;
    const t = this._ctx.currentTime;
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      this._osc('sine',     f,      t + i * 0.12, 0.4, 0.4, this._musicGain);
      this._osc('triangle', f * 1.5, t + i * 0.12 + 0.06, 0.3, 0.2, this._musicGain);
    });
  }
}

export const audio = new AudioEngine();
export default audio;
