/* ==========================================================================
   RPG OS 98 — Sintetizador de Sons Retrô (Web Audio API, zero dependências)
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  let audioCtx = null;
  let muted = false;

  function getCtx() {
    if (muted) return null;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, startOffset, duration, type, volume) {
    const ctx = getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
      gain.gain.setValueAtTime(volume || 0.05, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + duration + 0.02);
    } catch (_) {}
  }

  const Sound = {
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    playStartup: function () {
      tone(329.63, 0.00, 0.25, 'triangle', 0.06);
      tone(440.00, 0.14, 0.28, 'triangle', 0.06);
      tone(554.37, 0.28, 0.32, 'triangle', 0.055);
      tone(659.25, 0.42, 0.55, 'sine', 0.07);
    },
    playClick: function () {
      tone(780, 0, 0.035, 'square', 0.025);
    },
    playOpen: function () {
      tone(520, 0, 0.06, 'triangle', 0.035);
      tone(680, 0.05, 0.08, 'triangle', 0.035);
    },
    playError: function () {
      tone(220, 0, 0.14, 'sawtooth', 0.05);
      tone(185, 0.14, 0.20, 'sawtooth', 0.05);
    }
  };

  global.RetroOS.Sound = Sound;
})(window);
