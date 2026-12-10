/** Faixas do rádio ambiente (síntese procedural em utils/ambientRadio.js). */
export const RADIO_TRACKS = [
  {
    id: 'lofi-bench',
    name: 'Lo-Fi Bancada',
    bpm: 72,
    waveform: 'triangle',
    filter: 1100,
    chords: [
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [55, 59, 62, 65],
      [52, 55, 59, 62],
    ],
    bass: [33, 29, 31, 28],
    melody: [69, 72, 67, 64, 67, 69, 64, 62],
  },
  {
    id: 'synth-night',
    name: 'Synth Noturno',
    bpm: 62,
    waveform: 'sawtooth',
    filter: 780,
    chords: [
      [50, 53, 57, 60],
      [48, 52, 55, 59],
      [46, 50, 53, 57],
      [45, 49, 52, 56],
    ],
    bass: [26, 24, 22, 21],
    melody: [62, 65, 69, 72, 69, 65, 64, 60],
  },
  {
    id: 'workshop-jazz',
    name: 'Jazz da Oficina',
    bpm: 88,
    waveform: 'sine',
    filter: 1400,
    chords: [
      [55, 58, 62, 65],
      [51, 55, 58, 61],
      [53, 57, 60, 64],
      [50, 53, 57, 60],
    ],
    bass: [31, 27, 29, 26],
    melody: [67, 70, 74, 70, 65, 69, 72, 69],
  },
];

export const getRadioTrack = (trackId) =>
  RADIO_TRACKS.find((track) => track.id === trackId) ?? RADIO_TRACKS[0];
