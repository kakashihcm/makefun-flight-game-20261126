// Skyline Courier — all sound is synthesised with WebAudio.
// No audio files are loaded; every tone is built from oscillators.

SKY.AudioEngine = function AudioEngine() {
  this.context = null;
  this.engineOsc = null;
  this.engineGain = null;
  this.muted = false;
  this.started = false;
};

SKY.AudioEngine.prototype.ensureContext = function ensureContext() {
  if (this.context) return true;
  try {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return false;
    this.context = new Ctor();
    this.started = true;
    return true;
  } catch (err) {
    return false;
  }
};

SKY.AudioEngine.prototype.startEngine = function startEngine() {
  if (!this.ensureContext() || this.engineOsc) return;
  var ctx = this.context;
  this.engineOsc = ctx.createOscillator();
  this.engineOsc.type = "sawtooth";
  this.engineOsc.frequency.value = 70;
  this.engineGain = ctx.createGain();
  this.engineGain.gain.value = 0.0;
  var filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  this.engineOsc.connect(filter);
  filter.connect(this.engineGain);
  this.engineGain.connect(ctx.destination);
  this.engineOsc.start();
};

SKY.AudioEngine.prototype.setThrottle = function setThrottle(throttle, speedNorm) {
  if (!this.engineOsc || !this.context) return;
  var now = this.context.currentTime;
  var freq = 55 + throttle * 0.9 + speedNorm * 30;
  this.engineOsc.frequency.setTargetAtTime(freq, now, 0.08);
  var level = this.muted ? 0.0 : 0.035 + throttle * 0.00045;
  this.engineGain.gain.setTargetAtTime(level, now, 0.1);
};

SKY.AudioEngine.prototype.tone = function tone(freq, dur, type, vol, when) {
  if (!this.ensureContext()) return;
  var ctx = this.context;
  var osc = ctx.createOscillator();
  var gain = ctx.createGain();
  var start = ctx.currentTime + (when || 0);
  osc.type = type || "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(this.muted ? 0.0001 : vol || 0.12, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
};

SKY.AudioEngine.prototype.ringChime = function ringChime(center) {
  this.tone(880, 0.18, "sine", 0.14, 0);
  this.tone(1318, 0.28, "sine", 0.12, 0.09);
  if (center) this.tone(1760, 0.3, "sine", 0.1, 0.18);
};

SKY.AudioEngine.prototype.fuelChime = function fuelChime() {
  this.tone(523, 0.15, "triangle", 0.12, 0);
  this.tone(784, 0.22, "triangle", 0.12, 0.1);
};

SKY.AudioEngine.prototype.crashSound = function crashSound() {
  if (!this.ensureContext()) return;
  var ctx = this.context;
  var dur = 0.5;
  var buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  var src = ctx.createBufferSource();
  src.buffer = buffer;
  var gain = ctx.createGain();
  gain.gain.value = this.muted ? 0 : 0.25;
  var filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  this.tone(110, 0.5, "sawtooth", 0.14, 0);
};

SKY.AudioEngine.prototype.landingFanfare = function landingFanfare() {
  var notes = [523, 659, 784, 1046];
  for (var i = 0; i < notes.length; i++) {
    this.tone(notes[i], 0.32, "triangle", 0.13, i * 0.13);
  }
};

SKY.AudioEngine.prototype.toggleMute = function toggleMute() {
  this.muted = !this.muted;
  if (this.engineGain && this.context) {
    this.engineGain.gain.setTargetAtTime(this.muted ? 0 : 0.05, this.context.currentTime, 0.05);
  }
  return this.muted;
};
