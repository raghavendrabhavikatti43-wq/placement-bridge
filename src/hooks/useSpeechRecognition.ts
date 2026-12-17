import { useState, useRef, useCallback, useEffect } from 'react';

export function useSpeechRecognition(language = 'en-IN') {
  const SpeechRec =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const supported = Boolean(SpeechRec);
  const [isListening, setIsListening] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recRef = useRef<any>(null);
  const shouldListenRef = useRef(false);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    setIsListening(false);
    setInterimTranscript('');
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
  }, []);

  const reset = useCallback(() => {
    setFinalTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  const start = useCallback(() => {
    if (!SpeechRec) {
      setError('Speech recognition is not supported in this browser. Please type your answer.');
      return;
    }
    setError(null);
    shouldListenRef.current = true;

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = language;

    rec.onstart = () => setIsListening(true);
    rec.onresult = (event: any) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) finalChunk += res[0].transcript + ' ';
        else interim += res[0].transcript;
      }
      if (finalChunk) {
        setFinalTranscript((prev) => (prev + ' ' + finalChunk).trim());
      }
      setInterimTranscript(interim);
    };

    rec.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        shouldListenRef.current = false;
        setIsListening(false);
        setError('Microphone speech recognition was blocked. Please type your answer.');
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
        setError(`Speech recognition issue (${e.error}). You can continue typing.`);
      }
    };

    rec.onend = () => {
      if (shouldListenRef.current) {
        try {
          rec.start();
        } catch {
          setIsListening(false);
        }
      } else {
        setIsListening(false);
      }
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [SpeechRec, language]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    supported,
    isListening,
    finalTranscript,
    setFinalTranscript,
    interimTranscript,
    error,
    start,
    stop,
    reset,
  };
}
