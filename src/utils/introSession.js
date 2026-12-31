let hasPlayedIntroInSession = false;

/** Intro 3D roda apenas na abertura inicial da página; `resetGame` não afeta. */
export const shouldShowIntro = () => !hasPlayedIntroInSession;

export const markIntroAsShown = () => {
  hasPlayedIntroInSession = true;
};
