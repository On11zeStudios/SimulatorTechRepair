import { getRadioTrack } from '@/models/radioTracks';

let audioContext = null;
let masterGain = null;
let noiseBuffer = null;
let schedulerId = null;
let currentTrackId = null;
let barIndex = 0;

const MASTER_VOLUME = 0.2;

const midiToFrequency = (note) => 440 * 2 ** ((note - 69) / 12);

const getContext = () => {
  if (typeof window === 'undefined') return null;

  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    masterGain.gain.value = MASTER_VOLUME;
    masterGain.connect(audioContext.destination);

    noiseBuffer = audioContext.createBuffer(
      1,
      Math.floor(audioContext.sampleRate * 0.4),
      audioContext.sampleRate,
    );
    const samples = noiseBuffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = Math.random() * 2 - 1;
    }
  }

  if (audioContext.state === 'suspended') audioContext.resume();

  return audioContext;
};

const playTone = ({
  frequency,
  start,
  duration,
  type = 'triangle',
  gain = 0.05,
  attack = 0.02,
  release = 0.5,
  filterFrequency = 1200,
  detune = 0,
}) => {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();

  oscillator.type = type;
  oscillator.frequency.value = frequency;
  oscillator.detune.value = detune;

  filter.type = 'lowpass';
  filter.frequency.value = filterFrequency;
  filter.Q.value = 0.7;

  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(gain, start + attack);
  envelope.gain.exponentialRampToValueAtTime(
    Math.max(gain * 0.6, 0.0002),
    start + duration * 0.6,
  );
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration + release);

  oscillator.connect(filter).connect(envelope).connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + release + 0.05);
};

const playNoise = ({ start, duration, gain, filterFrequency }) => {
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const envelope = audioContext.createGain();

  source.buffer = noiseBuffer;
  filter.type = 'highpass';
  filter.frequency.value = filterFrequency;

  envelope.gain.setValueAtTime(gain, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  source.connect(filter).connect(envelope).connect(masterGain);
  source.start(start);
  source.stop(start + duration);
};

const playKick = (start) => {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(110, start);
  oscillator.frequency.exponentialRampToValueAtTime(45, start + 0.16);

  envelope.gain.setValueAtTime(0.16, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);

  oscillator.connect(envelope).connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + 0.22);
};

const scheduleBar = () => {
  if (!audioContext) return;

  const track = getRadioTrack(currentTrackId);
  const beat = 60 / track.bpm;
  const barDuration = beat * 4;
  const start = audioContext.currentTime + 0.08;

  const chord = track.chords[barIndex % track.chords.length];
  const bassNote = track.bass[barIndex % track.bass.length];

  chord.forEach((note, index) => {
    playTone({
      frequency: midiToFrequency(note),
      start,
      duration: barDuration * 0.8,
      type: track.waveform,
      gain: 0.03,
      attack: 0.45,
      release: 1.2,
      filterFrequency: track.filter,
      detune: index * 5,
    });
  });

  [0, 2].forEach((beatIndex) => {
    playTone({
      frequency: midiToFrequency(bassNote),
      start: start + beatIndex * beat,
      duration: beat * 0.9,
      type: 'sine',
      gain: 0.11,
      attack: 0.02,
      release: 0.25,
      filterFrequency: 520,
    });
  });

  track.melody.forEach((note, index) => {
    if ((barIndex + index) % 3 === 0) return;

    playTone({
      frequency: midiToFrequency(note),
      start: start + index * (beat / 2),
      duration: beat * 0.35,
      type: 'triangle',
      gain: 0.025,
      attack: 0.01,
      release: 0.35,
      filterFrequency: track.filter,
    });
  });

  [0, 2].forEach((beatIndex) => playKick(start + beatIndex * beat));
  [1, 3].forEach((beatIndex) =>
    playNoise({
      start: start + beatIndex * beat,
      duration: 0.05,
      gain: 0.03,
      filterFrequency: 6500,
    }),
  );

  barIndex += 1;
};

export const startRadio = (trackId) => {
  if (!getContext()) return false;
  if (schedulerId && currentTrackId === trackId) return true;

  stopRadio();

  currentTrackId = trackId;
  barIndex = 0;
  scheduleBar();

  const track = getRadioTrack(trackId);
  const barDuration = (60 / track.bpm) * 4 * 1000;
  schedulerId = setInterval(scheduleBar, barDuration);

  return true;
};

export const stopRadio = () => {
  if (schedulerId) {
    clearInterval(schedulerId);
    schedulerId = null;
  }

  currentTrackId = null;
};

export const isRadioPlaying = () => Boolean(schedulerId);
