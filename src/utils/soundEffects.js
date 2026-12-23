let audioContext = null;
let masterGain = null;
let isMuted = false;

const MASTER_VOLUME = 0.18;

/** Liga/desliga todos os efeitos sem destruir o AudioContext. */
export const setSoundMuted = (muted) => {
  isMuted = Boolean(muted);
};

export const isSoundMuted = () => isMuted;

const getAudioContext = () => {
  if (isMuted || typeof window === 'undefined') return null;

  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    masterGain.gain.value = MASTER_VOLUME;
    masterGain.connect(audioContext.destination);
  }

  // Navegadores suspendem o contexto até o primeiro gesto do usuário.
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  return audioContext;
};

const playTone = ({
  frequency,
  duration,
  type = 'sine',
  gain = 0.3,
  slideTo = null,
  delay = 0,
}) => {
  const context = getAudioContext();
  if (!context) return;

  const startTime = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  if (slideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(slideTo, startTime + duration);
  }

  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(gain, startTime + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(envelope).connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
};

const playNoise = ({ duration, filterFrequency, gain = 0.2 }) => {
  const context = getAudioContext();
  if (!context) return;

  const frameCount = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, frameCount, context.sampleRate);
  const samples = buffer.getChannelData(0);

  for (let index = 0; index < frameCount; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const envelope = context.createGain();
  const startTime = context.currentTime;

  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = filterFrequency;
  filter.Q.value = 0.8;

  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(gain, startTime + 0.01);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  source.connect(filter).connect(envelope).connect(masterGain);
  source.start(startTime);
  source.stop(startTime + duration);
};

/** Clique metálico curto: parafuso sendo removido ou apertado. */
export const playScrewSound = () => {
  playTone({
    frequency: 2400,
    slideTo: 1500,
    duration: 0.06,
    type: 'square',
    gain: 0.16,
  });
  playTone({ frequency: 900, duration: 0.05, type: 'triangle', gain: 0.1, delay: 0.02 });
};

/** Encaixe grave: peça instalada ou tampa fechada. */
export const playInstallSound = () => {
  playTone({ frequency: 190, slideTo: 90, duration: 0.16, type: 'sine', gain: 0.4 });
  playTone({ frequency: 320, duration: 0.08, type: 'triangle', gain: 0.14 });
};

/** Jato de ar: ruído branco filtrado e curto. */
export const playAirSpraySound = () => {
  playNoise({ duration: 0.45, filterFrequency: 3200, gain: 0.22 });
};

/** Acorde ascendente rápido ao receber o pagamento. */
export const playCashSound = () => {
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    playTone({
      frequency,
      duration: 0.18,
      type: 'triangle',
      gain: 0.2,
      delay: index * 0.07,
    });
  });
};
