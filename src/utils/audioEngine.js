const SAMPLE_RATE = 22050;
const audioUrlCache = new Map();

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function writeAscii(view, offset, text) {
  for (let i = 0; i < text.length; i += 1) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

function createWavBlobUrl(samples) {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return null;
  }

  const dataLength = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function synthesizeTrack(song) {
  const synth = song.synth || {
    bpm: 112,
    chords: [
      [57, 60, 64],
      [53, 57, 60],
      [60, 64, 67],
      [55, 59, 62],
    ],
    bass: [45, 41, 48, 43],
    melody: [69, 72, 76, 72, 74, 72, 71, 69],
  };

  const beatDuration = 60 / synth.bpm;
  const barDuration = beatDuration * 4;
  const totalBars = 12;
  const totalDuration = Math.min(30, Math.max(20, Math.round(totalBars * barDuration)));
  const totalSamples = Math.floor(totalDuration * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  const stepDuration = beatDuration / 2; // Corcheas
  const fadeInSamples = Math.floor(0.15 * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(0.8 * SAMPLE_RATE);

  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const barIndex = Math.floor(t / barDuration) % synth.chords.length;
    const barTime = t % barDuration;
    const beatTime = t % beatDuration;
    const stepIndex = Math.floor(t / stepDuration);
    const stepTime = t % stepDuration;

    // 1. Pad armónico suave (acordes)
    const chord = synth.chords[barIndex];
    const chordEnv =
      Math.min(1, barTime / 0.12) * Math.min(1, (barDuration - barTime) / 0.12);
    let pad = 0;
    for (let c = 0; c < chord.length; c += 1) {
      const freq = midiToFreq(chord[c]);
      pad += Math.sin(2 * Math.PI * freq * t) * 0.65;
      pad += Math.sin(2 * Math.PI * (freq * 2) * t) * 0.12;
    }
    pad = (pad / chord.length) * chordEnv * 0.28;

    // 2. Línea de bajo rítmica
    const bassMidi = synth.bass[barIndex];
    const bassFreq = midiToFreq(bassMidi);
    const bassEnv = Math.exp(-beatTime * 4.5);
    const bass =
      (Math.sin(2 * Math.PI * bassFreq * t) * 0.75 +
        Math.sin(2 * Math.PI * bassFreq * 2 * t) * 0.25) *
      bassEnv *
      0.32;

    // 3. Melodía / arpegio principal
    const melodyMidi = synth.melody[stepIndex % synth.melody.length];
    const melodyFreq = midiToFreq(melodyMidi);
    const melodyAttack = Math.min(1, stepTime / 0.015);
    const melodyEnv = melodyAttack * Math.exp(-stepTime * 6.5);
    const melody =
      (Math.sin(2 * Math.PI * melodyFreq * t) * 0.8 +
        Math.sin(2 * Math.PI * melodyFreq * 3 * t) * 0.12) *
      melodyEnv *
      0.26;

    // 4. Bombo suave en cada pulso
    let kick = 0;
    if (beatTime < 0.14) {
      const kickFreq = 46 + 68 * Math.exp(-beatTime * 28);
      const kickEnv = Math.exp(-beatTime * 18);
      kick = Math.sin(2 * Math.PI * kickFreq * beatTime) * kickEnv * 0.28;
    }

    let mix = Math.tanh((pad + bass + melody + kick) * 0.85);

    if (i < fadeInSamples) {
      mix *= i / fadeInSamples;
    } else if (i > totalSamples - fadeOutSamples) {
      mix *= (totalSamples - i) / fadeOutSamples;
    }

    samples[i] = mix;
  }

  return samples;
}

export function getSongAudioUrl(song) {
  if (!song) {
    return null;
  }

  if (song.audioUrl) {
    return song.audioUrl;
  }

  if (audioUrlCache.has(song.id)) {
    return audioUrlCache.get(song.id);
  }

  const samples = synthesizeTrack(song);
  const url = createWavBlobUrl(samples);
  if (url) {
    audioUrlCache.set(song.id, url);
  }
  return url;
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const rounded = Math.floor(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${secs < 10 ? `0${secs}` : secs}`;
}
