import { useState, useRef, useEffect, useCallback } from 'react';

// FIX: Add type definitions for the Web Speech API to resolve 'Cannot find name SpeechRecognition' error. These types are not included in standard TS DOM typings.
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: () => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onresult: (event: SpeechRecognitionEvent) => void;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionStatic {
    new(): SpeechRecognition;
}


interface SpeechRecognitionOptions {
  lang?: string;
}

const getSpeechRecognition = (): SpeechRecognitionStatic | undefined => {
  if (typeof window !== 'undefined') {
    // FIX: Cast window to any to access vendor-prefixed SpeechRecognition APIs which are not in standard TS DOM types.
    return ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) as SpeechRecognitionStatic | undefined;
  }
  return undefined;
};

// FIX: Renamed variable to avoid shadowing the global 'SpeechRecognition' type.
const SpeechRecognitionAPI = getSpeechRecognition();

export const useSpeechRecognition = (options: SpeechRecognitionOptions = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (!SpeechRecognitionAPI) {
      setError("Désolé, la reconnaissance vocale n'est pas supportée par votre navigateur. Essayez Chrome ou Safari.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = options.lang || 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        setError("Aucun son n'a été détecté. Assurez-vous que votre microphone est activé.");
      } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError("L'accès au microphone a été refusé. Veuillez l'autoriser dans les paramètres de votre navigateur.");
      } else {
        setError(`Erreur de reconnaissance : ${event.error}`);
      }
      setIsListening(false);
    };
    
    recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }
        setTranscript(finalTranscript || interimTranscript);
    };


    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [options.lang]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      recognitionRef.current.start();
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return { isListening, transcript, error, startListening, stopListening, resetTranscript };
};
