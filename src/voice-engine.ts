/**
 * VoiceEngine — wraps the Web Speech API for press-and-hold recording.
 *
 * Usage:
 *   const engine = new VoiceEngine();
 *   engine.onResult = (transcript) => { ... };
 *   engine.onError = (msg) => { ... };
 *   engine.start();   // on keydown
 *   engine.stop();    // on keyup → fires onResult with final transcript
 */

export class VoiceEngine {
  onResult: (transcript: string) => void = () => {};
  onError: (message: string) => void = () => {};
  onStart: () => void = () => {};

  private recognition: SpeechRecognition | null = null;
  private interimTranscript = '';
  private finalTranscript = '';
  private active = false;

  static isSupported(): boolean {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  start(): void {
    if (this.active) return;

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      this.onError('Speech recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    this.interimTranscript = '';
    this.finalTranscript = '';
    this.active = true;

    this.recognition = new SpeechRecognitionAPI();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => {
      this.onStart();
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      this.interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          this.finalTranscript += result[0].transcript;
        } else {
          this.interimTranscript += result[0].transcript;
        }
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      this.active = false;
      if (event.error === 'not-allowed') {
        this.onError('Microphone access denied. Please allow microphone permissions.');
      } else if (event.error === 'no-speech') {
        // silently ignore — user just held the key without speaking
      } else {
        this.onError(`Recording error: ${event.error}`);
      }
    };

    this.recognition.onend = () => {
      this.active = false;
    };

    this.recognition.start();
  }

  stop(): void {
    if (!this.active || !this.recognition) return;
    this.recognition.stop();
    this.active = false;

    const combined = (this.finalTranscript + ' ' + this.interimTranscript).trim();
    if (combined) {
      this.onResult(combined);
    }
  }

  get isActive(): boolean {
    return this.active;
  }
}
