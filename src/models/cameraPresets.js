/**
 * Presets de câmera por modo.
 * `bench` mantém o enquadramento de precisão da bancada;
 * `shop` abre a visão para recepção, fila e porta de entrada.
 */
export const CAMERA_PRESETS = {
  bench: {
    position: [2, 1.7, 2.6],
    target: [0, 1, 0],
  },
  shop: {
    position: [3.8, 3.0, -3.2],
    target: [-0.8, 1.0, 2.0],
  },
};
