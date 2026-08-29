// High quality Web Speech API wrapper for elementary English listening

export interface TTSOptions {
  rate?: number; // 0.7 to 1.2
  pitch?: number; // 1.0 to 1.2
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: (charIndex: number) => void;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;

export function playEnglishAudio(text: string, options: TTSOptions = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported');
    options.onEnd?.();
    return;
  }

  stopEnglishAudio();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = options.rate ?? 0.85; // Slightly slower for elementary kids
  utterance.pitch = options.pitch ?? 1.1; // Bright friendly tone

  // Pick natural English voices if available
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(
    (v) => (v.lang.startsWith('en-US') || v.lang.startsWith('en')) && (v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Google') || v.name.includes('Karen') || v.name.includes('Victoria'))
  ) || voices.find((v) => v.lang.startsWith('en'));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onstart = () => {
    options.onStart?.();
  };

  utterance.onend = () => {
    activeUtterance = null;
    options.onEnd?.();
  };

  utterance.onerror = (e) => {
    console.debug('Speech error', e);
    activeUtterance = null;
    options.onEnd?.();
  };

  if (options.onBoundary) {
    utterance.onboundary = (e) => {
      options.onBoundary?.(e.charIndex);
    };
  }

  activeUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function stopEnglishAudio() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    activeUtterance = null;
  }
}
