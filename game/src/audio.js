// Synthesized sound effects for The Lantern Keeper of Kampung Senja.
// No audio files: every sound is a tiny WebAudio oscillator/envelope blip,
// created lazily on the first user gesture (browsers require a gesture
// before audio may start). In screenshot mode the game never calls this.

let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  return audioCtx;
}

function blip(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playSfx(name) {
  try {
    if (name === 'ignite') {
      blip(220, 0.25, 'triangle', 0.14);
      blip(330, 0.35, 'sine', 0.12, 0.08);
      blip(440, 0.5, 'sine', 0.1, 0.16);
    } else if (name === 'unlock') {
      blip(520, 0.12, 'square', 0.06);
      blip(780, 0.18, 'square', 0.06, 0.1);
    } else if (name === 'firefly') {
      blip(880, 0.3, 'sine', 0.07);
      blip(1174, 0.3, 'sine', 0.06, 0.12);
      blip(1568, 0.4, 'sine', 0.05, 0.24);
    } else if (name === 'splash') {
      blip(180, 0.3, 'sine', 0.1);
      blip(140, 0.35, 'sine', 0.08, 0.05);
    } else if (name === 'deny') {
      blip(160, 0.18, 'sawtooth', 0.05);
    } else if (name === 'pickup') {
      blip(660, 0.1, 'triangle', 0.08);
    }
  } catch {
    // Audio is decoration; a failure must never break the game.
  }
}

// Resume the audio context on a gesture so the first blip is audible.
export function unlockAudio() {
  const ac = ctx();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}
