import { useState, useEffect, useCallback, useRef } from 'react';

export function useSpeechSynthesis(language = 'en-IN') {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [rate, setRate] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [enabled, setEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const cancelledRef = useRef(false);

  const loadVoices = useCallback(() => {
    if (!supported) return;
    const all = window.speechSynthesis.getVoices();
    const langPrefix = language.split('-')[0].toLowerCase();
    const filtered = all.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    const list = filtered.length > 0 ? filtered : all;
    setVoices(list);
    if (list.length > 0 && !list.some((v) => v.voiceURI === selectedVoiceURI)) {
      const femaleRegex = /female|zira|samantha|victoria|karen|veena|heera|priya|neerja|aria|jenny|natasha|susan|hazel/i;
      const preferred = list.find((v) => femaleRegex.test(v.name)) || all.find((v) => femaleRegex.test(v.name)) || list[0];
      setSelectedVoiceURI(preferred.voiceURI);
    }
  }, [supported, language, selectedVoiceURI]);

  useEffect(() => {
    if (!supported) return;
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [supported, loadVoices]);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text: string, onDone?: () => void) => {
      if (!supported || !enabled || !text.trim()) {
        onDone?.();
        return;
      }
      cancelledRef.current = false;
      window.speechSynthesis.cancel();

      // Chunk into sentences to avoid browser cut-offs
      const chunks = text.match(/[^.!?]+[.!?]*/g) || [text];
      let idx = 0;

      const speakNext = () => {
        if (cancelledRef.current || idx >= chunks.length) {
          setIsSpeaking(false);
          if (!cancelledRef.current) onDone?.();
          return;
        }
        const utter = new SpeechSynthesisUtterance(chunks[idx].trim());
        const voice = voices.find((v) => v.voiceURI === selectedVoiceURI);
        if (voice) utter.voice = voice;
        utter.lang = language;
        utter.rate = rate;
        utter.volume = volume;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => {
          idx++;
          speakNext();
        };
        utter.onerror = () => {
          setIsSpeaking(false);
          onDone?.();
        };
        window.speechSynthesis.speak(utter);
      };

      speakNext();
    },
    [supported, enabled, voices, selectedVoiceURI, language, rate, volume]
  );

  return {
    supported,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    rate,
    setRate,
    volume,
    setVolume,
    enabled,
    setEnabled,
    isSpeaking,
    speak,
    cancel,
  };
}
