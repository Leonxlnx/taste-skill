function checkId(id) {
  if (typeof id !== 'string' || !id.trim()) throw new TypeError('Expected a nonempty take name');
}

function checkTakes(data, duration) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new TypeError('Expected an object of named AudioBuffers');
  }
  const takes = new Map(Object.entries(data));
  for (const [id, buffer] of takes) {
    checkId(id);
    if (!(buffer instanceof AudioBuffer)) throw new TypeError('Invalid AudioBuffer for ' + id);
    // Allow rounding to a whole sample at each take's own sample rate.
    if (!(Math.abs(buffer.length - duration * buffer.sampleRate) <= 1)) {
      throw new RangeError('Wrong duration for ' + id);
    }
  }
  return takes;
}

function fade(param, target, now, seconds) {
  const level = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(level, now);
  param.linearRampToValueAtTime(target, now + seconds);
}

export class TakeTransport {
  #makeTakes;
  #onFrame;
  #audio;
  #buffers;
  #pending;
  #voices = new Set();
  #offset = 0;
  #start = 0;
  #frame = null;
  #disposed = false;
  playing = false;
  audible = false;

  constructor({ duration, take, makeTakes, onFrame }) {
    if (!Number.isFinite(duration) || duration <= 0) throw new RangeError('Expected positive seconds');
    checkId(take);
    if (typeof makeTakes !== 'function' || typeof onFrame !== 'function') {
      throw new TypeError('Provide makeTakes and onFrame functions');
    }
    this.duration = duration;
    this.take = take;
    this.#makeTakes = makeTakes;
    this.#onFrame = onFrame;
  }

  get #clock() {
    return this.audible ? this.#audio.currentTime : performance.now() / 1000;
  }

  get time() {
    if (!this.playing) return this.#offset;
    return Math.min(this.duration, this.#offset + Math.max(0, this.#clock - this.#start));
  }

  #tick = () => {
    this.#frame = null;
    this.draw();
  };

  #render(time) {
    const { playing, audible, take } = this;
    if (playing && this.#frame === null) this.#frame = requestAnimationFrame(this.#tick);
    this.#onFrame({ time, playing, audible, take });
  }

  draw = () => {
    if (this.#disposed) return;
    const time = this.time;
    if (this.playing && time >= this.duration) this.#reset(this.duration, false);
    else this.#render(time);
  };

  play() {
    if (this.#disposed) return;
    const time = this.time;
    if (time >= this.duration) this.#reset(0, true);
    else if (!this.playing) this.#reset(time, true);
  }

  pause() {
    if (!this.#disposed) this.#reset(this.time, false);
  }

  stop() {
    if (!this.#disposed) this.#reset(0, false);
  }

  seek(time) {
    if (this.#disposed) return;
    if (!Number.isFinite(time)) throw new RangeError('Expected finite seconds');
    this.#reset(Math.max(0, Math.min(time, this.duration)), this.playing);
  }

  select(take) {
    if (this.#disposed) return;
    checkId(take);
    if (this.#buffers && !this.#buffers.has(take)) throw new RangeError('Unknown take ' + take);
    this.take = take;
    if (this.audible && this.playing) {
      const now = this.#audio.currentTime;
      for (const { id, gain, stopping } of this.#voices) {
        if (!stopping) fade(gain.gain, id === take ? 1 : 0, now, .04);
      }
    }
    this.draw();
  }

  #cancelLoad() {
    this.#pending?.cancel();
    this.#pending = null;
  }

  async setSound(enabled) {
    if (this.#disposed) return;
    if (typeof enabled !== 'boolean') throw new TypeError('Expected a boolean');
    if (!enabled) {
      this.#cancelLoad();
      if (this.audible) this.#reset(this.time, this.playing, false);
      return;
    }
    if (this.audible) return;
    if (this.#pending) return this.#pending.done;

    // Mute and teardown settle callers even if resume or decoding is still pending.
    const job = this.#pending = {};
    const cancelled = new Promise(resolve => { job.cancel = resolve; });
    try {
      job.done = Promise.race([cancelled, this.#enable(job)]);
      await job.done;
    } finally {
      if (this.#pending === job) this.#pending = null;
    }
  }

  async #enable(job) {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) throw new Error('Web Audio unavailable');
    const audio = this.#audio ??= new Context({ latencyHint: 'interactive' });
    await audio.resume();
    if (this.#pending !== job) return;
    const data = this.#buffers ?? await this.#makeTakes(audio);
    if (this.#pending !== job) return;
    const takes = this.#buffers ?? checkTakes(data, this.duration);
    if (!takes.has(this.take)) throw new RangeError('Unknown take ' + this.take);
    this.#buffers = takes;
    // Read the old clock after loading, including any intervening pause or seek.
    this.#reset(this.time, this.playing, true);
  }

  #reset(time, playing, audible = this.audible) {
    this.#silence();
    this.#offset = time;
    this.playing = playing && time < this.duration;
    this.audible = audible;
    if (this.playing) {
      this.#start = this.#clock + (audible ? .012 : 0);
      if (audible) {
        try {
          for (const [id, buffer] of this.#buffers) this.#startVoice(id, buffer);
        } catch (error) {
          this.#silence(true);
          this.audible = false;
          this.#start = this.#clock;
          this.#render(time);
          throw error;
        }
      }
    } else if (this.#frame !== null) {
      cancelAnimationFrame(this.#frame);
      this.#frame = null;
    }
    this.#render(time);
  }

  #startVoice(id, buffer) {
    const source = this.#audio.createBufferSource();
    const gain = this.#audio.createGain();
    const voice = { id, source, gain };
    source.buffer = buffer;
    gain.gain.value = 0;
    source.connect(gain).connect(this.#audio.destination);
    source.onended = voice.disconnect = () => {
      source.onended = null;
      source.disconnect();
      gain.disconnect();
      this.#voices.delete(voice);
    };
    this.#voices.add(voice);
    fade(gain.gain, id === this.take ? 1 : 0, this.#start, .007);
    source.start(this.#start, this.#offset, this.duration - this.#offset);
    voice.started = true;
  }

  #silence(immediate = false) {
    for (const voice of this.#voices) {
      const { source, gain } = voice;
      if (immediate) {
        voice.disconnect();
        if (voice.started) source.stop();
      } else if (!voice.stopping) {
        voice.stopping = true;
        const now = this.#audio.currentTime;
        fade(gain.gain, 0, now, .008);
        source.stop(now + .01);
      }
    }
  }

  async dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#offset = this.time;
    this.playing = this.audible = false;
    this.#cancelLoad();
    if (this.#frame !== null) cancelAnimationFrame(this.#frame);
    this.#silence(true);
    this.#buffers = this.#onFrame = this.#makeTakes = null;
    const audio = this.#audio;
    this.#audio = null;
    if (audio && audio.state !== 'closed') await audio.close();
  }
}
