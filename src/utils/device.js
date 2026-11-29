import { Capacitor } from '@capacitor/core';

// PC = navegador (no APK) con mouse como puntero principal
export const IS_DESKTOP =
  !Capacitor.isNativePlatform() &&
  typeof window !== 'undefined' &&
  window.matchMedia('(pointer: fine)').matches;
