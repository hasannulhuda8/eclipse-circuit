// Tiny WebAudio blips, generated locally — no sound files, no network.
let audioContext = null;

export function playTone(state, frequency, seconds, type = 'triangle', gain = 0.08) {
  if (state.muted || typeof window === 'undefined') return;
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(gain, audioContext.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + seconds);
    oscillator.connect(volume).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + seconds);
  } catch {
    // Audio is decoration; never let it break a turn.
  }
}
