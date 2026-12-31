'use strict';

// State machine with an injected clock so countdown behavior can be tested
// without waiting for a real minute to pass.
class SprintTimer {
  constructor(now = () => Date.now()) {
    this.now = now;
    this.minutes = { focus: 25, break: 5 };
    this.mode = 'focus';
    this.status = 'ready';
    this.remaining = this.duration;
    this.deadline = null;
    this.completed = 0;
  }

  get duration() { return this.minutes[this.mode] * 60000; }

  tick() {
    if (this.status === 'running') {
      this.remaining = Math.max(0, Math.min(this.duration, this.deadline - this.now()));
      if (this.remaining === 0) {
        if (this.mode === 'focus') this.completed += 1;
        this.status = 'done';
        this.deadline = null;
      }
    }
    return this.remaining;
  }

  start() {
    this.tick();
    if (this.status === 'running') return;
    if (this.status === 'done') {
      this.mode = this.mode === 'focus' ? 'break' : 'focus';
      this.remaining = this.duration;
    }
    this.deadline = this.now() + this.remaining;
    this.status = 'running';
  }

  pause() {
    this.tick();
    if (this.status === 'running') {
      this.status = 'paused';
      this.deadline = null;
    }
  }

  reset() {
    this.tick();
    this.status = 'ready';
    this.remaining = this.duration;
    this.deadline = null;
  }

  configure(focus, rest) {
    this.tick();
    if (this.status !== 'ready') return false;
    const valid = (v, max) => Number.isInteger(v) && v >= 1 && v <= max;
    if (!valid(focus, 120) || !valid(rest, 60)) return false;
    this.minutes = { focus, break: rest };
    this.remaining = this.duration;
    return true;
  }
}

if (typeof module !== 'undefined') module.exports = SprintTimer;
