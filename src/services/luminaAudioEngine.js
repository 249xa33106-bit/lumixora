/**
 * 🎵 Lumina Audio Synthesis Engine
 * Provides authentic Web Audio API generation for:
 * - Real pitched musical notes & vocal sargam (Sa, Re, Ga, Ma, Pa, Dha, Ni)
 * - 8-Count dance rhythm metronome
 * - Zen meditation bell for yoga & breathing exercises
 */

class LuminaAudioEngine {
  constructor() {
    this.ctx = null;
    this.voices = [];
    this.initSpeech();
    this.noteFrequencies = {
      'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
      'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25,
      // Indian Classical Swaras (Middle Octave - C Natural Key)
      'Sa': 261.63, 'Re': 293.66, 'Ga': 329.63, 'Ma': 349.23,
      'Pa': 392.00, 'Dha': 440.00, 'Ni': 493.88, 'Sa_high': 523.25
    };
  }

  /**
   * Initialize speech synthesis voices
   */
  initSpeech() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    this.voices = window.speechSynthesis.getVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        this.voices = window.speechSynthesis.getVoices();
      };
    }
  }

  getBestVoice(language = 'en') {
    if (!this.voices || this.voices.length === 0) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        this.voices = window.speechSynthesis.getVoices();
      }
    }
    if (!this.voices || this.voices.length === 0) return null;

    if (language === 'te') {
      const teVoice = this.voices.find(v => v.lang.toLowerCase().startsWith('te'));
      if (teVoice) return teVoice;
    }
    if (language === 'hi') {
      const hiVoice = this.voices.find(v => v.lang.toLowerCase().startsWith('hi'));
      if (hiVoice) return hiVoice;
    }

    // Prefer high quality natural female voices (English / Indian English / US / UK)
    const preferredNames = [
      'Microsoft Neerja Online (Natural) - English (India)',
      'Microsoft Heera - English (India)',
      'Microsoft Zira - English (United States)',
      'Microsoft Jenny Online (Natural) - English (United States)',
      'Google UK English Female',
      'Google US English',
      'Samantha',
      'Victoria',
      'Karen'
    ];

    for (const name of preferredNames) {
      const match = this.voices.find(v => v.name.includes(name));
      if (match) return match;
    }

    // Secondary: Any English female voice
    const femaleVoice = this.voices.find(v => 
      v.lang.startsWith('en') && (
        v.name.toLowerCase().includes('female') || 
        v.name.toLowerCase().includes('woman') ||
        v.name.toLowerCase().includes('girl') ||
        v.name.toLowerCase().includes('zira') ||
        v.name.toLowerCase().includes('jenny') ||
        v.name.toLowerCase().includes('natural')
      )
    );
    if (femaleVoice) return femaleVoice;

    // Fallback: Any English voice
    const enVoice = this.voices.find(v => v.lang.startsWith('en'));
    return enVoice || this.voices[0] || null;
  }

  /**
   * Speak aloud using Neural Gemini TTS (/lumina-api/tts when local server active)
   * with immediate browser SpeechSynthesis fallback. Prevents overlapping speech.
   */
  async speak(text, onStart, onEnd, language = 'en') {
    if (typeof window === 'undefined' || !text) return;
    this.init();
    this.stopSpeech();

    this.ttsAbort = new AbortController();

    // 1. Try Neural Female Voice ONLY when local FastAPI server is running
    const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocalHost) {
      try {
        const res = await fetch('/lumina-api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: this.ttsAbort.signal,
          body: JSON.stringify({ text: text.slice(0, 1200), voice: 'Aoede' }),
        });

        const ctype = res.headers.get('content-type') || '';
        if (res.ok && ctype.includes('audio') && this.ctx) {
          const arrayBuf = await res.arrayBuffer();
          if (this.ttsAbort?.signal?.aborted) return;

          const audioBuf = await this.ctx.decodeAudioData(arrayBuf);
          if (this.ttsAbort?.signal?.aborted) return;

          const source = this.ctx.createBufferSource();
          source.buffer = audioBuf;
          source.connect(this.analyser || this.ctx.destination);
          this.activeSource = source;
          this.isPlayingNeural = true;

          source.onended = () => {
            this.isPlayingNeural = false;
            if (this.activeSource === source) this.activeSource = null;
            if (onEnd) onEnd();
          };

          if (onStart) onStart();
          source.start(0);
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // Fall through to browser SpeechSynthesis
      }
    }

    if (!window.speechSynthesis) {
      if (onStart) onStart();
      setTimeout(() => { if (onEnd) onEnd(); }, 2500);
      return;
    }

    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const spoken = String(text)
      .replace(/ax² \+ bx \+ c = 0/gi, 'a x squared, plus b x, plus c, equals zero')
      .replace(/±/g, 'plus or minus ')
      .replace(/√/g, 'square root of ')
      .replace(/²/g, ' squared ')
      .replace(/Δ/g, 'delta ')
      .replace(/[•✦⟶⟹]/g, ' ')
      .replace(/[*_`#]/g, '');

    const utterance = new SpeechSynthesisUtterance(spoken);
    this.currentUtterance = utterance;
    const voice = this.getBestVoice(language);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else if (language === 'te') {
      utterance.lang = 'te-IN';
    } else if (language === 'hi') {
      utterance.lang = 'hi-IN';
    }
    utterance.pitch = 1.05;
    utterance.rate = 0.98;
    utterance.volume = 1.0;

    let hasStarted = false;
    utterance.onstart = () => {
      hasStarted = true;
      if (onStart) onStart();
    };
    utterance.onend = () => { if (onEnd) onEnd(); };
    utterance.onerror = () => { if (onEnd) onEnd(); };

    window.speechSynthesis.speak(utterance);
    setTimeout(() => {
      if (!hasStarted && window.speechSynthesis.speaking && onStart) {
        onStart();
      }
    }, 120);
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.8;
        this.analyser.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  stopSpeech() {
    if (this.ttsAbort) {
      this.ttsAbort.abort();
      this.ttsAbort = null;
    }
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
      } catch {}
      this.activeSource = null;
    }
    this.isPlayingNeural = false;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
    if (this.onBargeInListener) {
      this.onBargeInListener();
    }
  }

  getAmplitude() {
    if (this.analyser && this.isPlayingNeural && this.ctx?.state === 'running') {
      const data = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(data);
      const sum = data.reduce((a, b) => a + b, 0);
      return Math.min(1, sum / (data.length * 140));
    }
    return 0;
  }

  /**
   * Barge-in interruption handler: stops current speech and notifies listeners
   */
  bargeIn() {
    this.stopSpeech();
  }

  /**
   * Start real-time microphone listening with WebRTC echo cancellation,
   * noise suppression, Voice Activity Detection (VAD) for barge-in,
   * and Web SpeechRecognition for live transcription (en-IN / te-IN / hi-IN).
   */
  async startListening({ language = 'en-IN', onTranscript, onVoiceActivity, onError } = {}) {
    if (typeof window === 'undefined') return () => {};
    this.init();

    let stopped = false;
    let micStream = null;
    let vadRaf = null;
    let recognition = null;

    // 1. WebRTC Echo-Cancelled Mic Stream + Real-Time VAD
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (this.ctx) {
          const src = this.ctx.createMediaStreamSource(micStream);
          const vadAnalyser = this.ctx.createAnalyser();
          vadAnalyser.fftSize = 256;
          src.connect(vadAnalyser);

          const data = new Uint8Array(vadAnalyser.frequencyBinCount);
          const checkVad = () => {
            if (stopped) return;
            vadAnalyser.getByteFrequencyData(data);
            const avg = data.reduce((acc, v) => acc + v, 0) / (data.length || 1);
            if (avg > 28) {
              // Real user speech detected -> trigger immediate barge-in if Lumina is speaking
              if (window.speechSynthesis?.speaking) {
                this.bargeIn();
              }
              if (onVoiceActivity) onVoiceActivity(avg / 255);
            }
            vadRaf = requestAnimationFrame(checkVad);
          };
          vadRaf = requestAnimationFrame(checkVad);
        }
      }
    } catch (err) {
      if (onError) onError(err?.message || 'Microphone permission denied');
    }

    // 2. Live SpeechRecognition
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      recognition = new SpeechRec();
      recognition.lang = language;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript?.trim();
          if (text && result.isFinal && onTranscript) {
            onTranscript(text);
          }
        }
      };

      recognition.onerror = (e) => {
        if (e.error !== 'no-speech' && e.error !== 'aborted' && onError) {
          onError(`Speech recognition error: ${e.error}`);
        }
      };

      try {
        recognition.start();
      } catch {
        // Ignore duplicate start
      }
    }

    return () => {
      stopped = true;
      if (vadRaf) cancelAnimationFrame(vadRaf);
      if (recognition) {
        try { recognition.stop(); } catch {}
      }
      if (micStream) {
        micStream.getTracks().forEach((t) => t.stop());
      }
    };
  }

  /**
   * Get real-time audio frequency data for visualizer (0.0 to 1.0)
   */
  getFrequencyData(count = 24) {
    if (this.analyser && this.ctx && this.ctx.state === 'running') {
      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      this.analyser.getByteFrequencyData(dataArray);

      const result = [];
      const step = Math.max(1, Math.floor(bufferLength / count));
      for (let i = 0; i < count; i++) {
        const val = dataArray[i * step] || 0;
        result.push(val / 255.0);
      }
      return result;
    }

    // Fallback simulated spectrum if synthesiser audio is not routed via Web Audio node
    const isSpeaking = typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking;
    const now = Date.now() / 1000;
    const result = [];
    for (let i = 0; i < count; i++) {
      if (isSpeaking) {
        const energy = (Math.sin(now * 8 + i * 0.4) * 0.5 + 0.5) * 
                       (Math.cos(now * 12 + i * 0.8) * 0.4 + 0.6);
        result.push(Math.max(0.15, Math.min(1.0, energy)));
      } else {
        result.push(0.04);
      }
    }
    return result;
  }

  /**
   * Play a pitched musical note / vocal warm-up tone with rich harmonic overtones
   */
  playNote(noteName = 'Sa', duration = 0.8, type = 'sine') {
    this.init();
    if (!this.ctx) return;

    const freq = this.noteFrequencies[noteName] || 440;
    const now = this.ctx.currentTime;

    // Primary Oscillator (Fundamental Pitch)
    const osc1 = this.ctx.createOscillator();
    osc1.type = type; // 'sine' or 'triangle' for warm vocal/piano timbre
    osc1.frequency.setValueAtTime(freq, now);

    // Secondary Harmonic Oscillator (Warm overtone)
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    // Gain Envelope (Attack -> Decay -> Sustain -> Release)
    const gainNode1 = this.ctx.createGain();
    const gainNode2 = this.ctx.createGain();

    gainNode1.gain.setValueAtTime(0, now);
    gainNode1.gain.linearRampToValueAtTime(0.4, now + 0.05); // Attack
    gainNode1.gain.exponentialRampToValueAtTime(0.001, now + duration); // Release

    gainNode2.gain.setValueAtTime(0, now);
    gainNode2.gain.linearRampToValueAtTime(0.12, now + 0.05);
    gainNode2.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(gainNode1);
    osc2.connect(gainNode2);
    const dest = this.analyser || this.ctx.destination;
    gainNode1.connect(dest);
    gainNode2.connect(dest);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
  }

  /**
   * Play an authentic 8-count dance beat click
   * @param {number} beatNum (1 to 8, with beat 1 and 5 accented)
   */
  playDanceBeat(beatNum = 1) {
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Accent beats 1 and 5 (higher pitch & punchier kick)
    const isAccented = beatNum === 1 || beatNum === 5;
    const freq = isAccented ? 650 : 380;
    const vol = isAccented ? 0.5 : 0.28;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.analyser || this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  /**
   * Calming Tibetan Singing Bowl / Zen Bell for Yoga & Pranayama
   */
  playZenChime() {
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [432, 864, 1296].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const initialGain = 0.25 / (idx + 1);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(initialGain, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

      osc.connect(gain);
      gain.connect(this.analyser || this.ctx.destination);

      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  /**
   * Play authentic chalk writing sound effect (friction & scraping on slate chalkboard)
   */
  playChalkSound(duration = 2.0) {
    this.init();
    if (!this.ctx) return;

    try {
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Generate modulated granular chalk friction noise
      for (let i = 0; i < bufferSize; i++) {
        const t = i / this.ctx.sampleRate;
        const scratch = Math.sin(t * 80) * Math.cos(t * 190);
        const burst = (Math.sin(t * 12) > 0.15) ? 1.0 : 0.2;
        data[i] = (Math.random() * 2 - 1) * 0.4 * burst * (1 + 0.5 * scratch);
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      // Bandpass filter to match chalk scraping frequencies (1800Hz - 3600Hz)
      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(2400, this.ctx.currentTime);
      bandpass.Q.setValueAtTime(3.0, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.22, this.ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(this.analyser || this.ctx.destination);

      noise.start();
    } catch (err) {
      console.warn('Chalk sound synthesis error:', err);
    }
  }

  /**
   * Warm attention chime before teaching or explaining
   */
  playAttentionChime() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.8);

      osc.connect(gain);
      gain.connect(this.analyser || this.ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.8);
    });
  }
}

export const luminaAudio = new LuminaAudioEngine();
