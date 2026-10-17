/**
 * True only in the dev server and in a `--mode device` build (npm run build:device, a throwaway
 * bundle for measuring on a phone, never deployed). The default production build folds this to
 * `false`, so the style guide, the leak probe and the FPS meter are removed from it; the
 * `check:bundle` gate fails if any of them survives.
 */
export const devTools = import.meta.env.DEV || import.meta.env.MODE === 'device'
