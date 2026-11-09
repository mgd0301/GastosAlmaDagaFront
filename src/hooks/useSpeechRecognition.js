import { useState, useRef, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';

const IS_NATIVE = Capacitor.isNativePlatform();
const WebSR     = window.SpeechRecognition || window.webkitSpeechRecognition;

// ── Web Speech API (navegador de escritorio / PC) ───────────
function useWebSpeech(onResult) {
  const [listening,  setListening]  = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error,      setError]      = useState(null);
  const srRef = useRef(null);

  const start = useCallback(() => {
    if (!WebSR) { setError('not-supported'); return; }
    if (!onResult) return;
    setError(null); setTranscript('');
    const sr = new WebSR();
    sr.lang = 'es-AR'; sr.continuous = false; sr.interimResults = true;
    sr.onstart  = () => setListening(true);
    sr.onend    = () => setListening(false);
    sr.onerror  = (e) => { setListening(false); setError(e.error); };
    sr.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join(' ');
      setTranscript(t);
      if (e.results[e.results.length - 1].isFinal) onResult(t);
    };
    srRef.current = sr;
    try { sr.start(); } catch (e) { setError(e.message); }
  }, [onResult]);

  const stop = useCallback(() => { srRef.current?.stop(); setListening(false); }, []);

  return { listening, transcript, error, supported: !!WebSR, start, stop };
}

// ── Capacitor Native (Android) ──────────────────────────────
function useNativeSpeech(onResult) {
  const [listening,  setListening]  = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error,      setError]      = useState(null);
  const latestRef   = useRef(''); // ref para capturar el texto sin depender del closure

  const start = useCallback(async () => {
    if (!onResult) return;
    setError(null); setTranscript(''); latestRef.current = '';
    try {
      const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');

      const check = await SpeechRecognition.available();
      if (!check.available) {
        setError('Reconocimiento de voz no disponible en este dispositivo');
        return;
      }

      // Pedir permiso en runtime (Android 6+)
      try {
        const permResult = await SpeechRecognition.requestPermissions();
        if (permResult.speechRecognition === 'denied') {
          setError('Permiso de micrófono denegado. Habilitalo en Ajustes > Aplicaciones.');
          return;
        }
      } catch {
        // Algunos builds no implementan requestPermissions, continuar igual
      }

      setListening(true);

      // Capturar resultados parciales en ref (no depende del estado)
      const listener = await SpeechRecognition.addListener('partialResults', (data) => {
        const t = data.matches?.[0] ?? '';
        if (t) { latestRef.current = t; setTranscript(t); }
      });

      // Iniciar reconocimiento (popup nativo de Android)
      const result = await SpeechRecognition.start({
        language:       'es-AR',
        maxResults:     2,
        partialResults: true,
        popup:          true,
      });

      listener.remove();
      setListening(false);

      // El resultado puede venir de start() directamente o del listener
      const finalT = result?.matches?.[0] ?? latestRef.current;
      if (finalT) {
        setTranscript(finalT);
        onResult(finalT);
      } else {
        setError('No se entendió nada, intentá de nuevo');
      }

    } catch (e) {
      setListening(false);
      const msg = e?.message ?? String(e);
      setError(msg.includes('cancelled') ? null : msg);
    }
  }, [onResult]);

  const stop = useCallback(async () => {
    try {
      const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');
      await SpeechRecognition.stop();
    } catch {}
    setListening(false);
  }, []);

  return { listening, transcript, error, supported: true, start, stop };
}

// ── Exporta según plataforma ────────────────────────────────
export function useSpeechRecognition(onResult) {
  const web    = useWebSpeech(IS_NATIVE ? null : onResult);
  const native = useNativeSpeech(IS_NATIVE ? onResult : null);
  return IS_NATIVE ? native : web;
}
