(function () {
  window.H130 = window.H130 || {};

  // Pleasant Female Voice Assistant:
  // 1) Automatically plays Uzbek female MP3 from audio/uz/<key>.mp3 if generated
  // 2) Otherwise smoothly speaks in a warm, clear English female voice via Web Speech API
  class FemaleVoiceAssistant {
    constructor(musicPlayer) {
      this.enabled = true;
      this.musicPlayer = musicPlayer || null;
      this.selectedVoice = null;
      this.currentAudio = null;
      this.lastSpokenTime = 0;

      this._loadBestFemaleVoice();
      if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => this._loadBestFemaleVoice();
      }
    }

    setMusicPlayer(mp) {
      this.musicPlayer = mp;
    }

    _loadBestFemaleVoice() {
      if (!window.speechSynthesis) return;
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;

      // Priority list of pleasant natural female English voices across Windows / Chrome / Edge / macOS / Android
      const preferredNames = [
        'Aria', 'Jenny', 'Emma', 'Ava', 'Sonia', 'Libby',
        'Google UK English Female', 'Google US English',
        'Samantha', 'Victoria', 'Karen', 'Moira', 'Tessa',
        'Zira', 'Hazel', 'Susan', 'Female'
      ];

      for (let i = 0; i < preferredNames.length; i++) {
        const needle = preferredNames[i].toLowerCase();
        const found = voices.find((v) =>
          v.lang && v.lang.toLowerCase().startsWith('en') &&
          v.name.toLowerCase().includes(needle)
        );
        if (found) {
          this.selectedVoice = found;
          return;
        }
      }

      // Fallback: any English voice
      this.selectedVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) || voices[0];
    }

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled) this.stop();
      return this.enabled;
    }

    stop() {
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio = null;
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (this.musicPlayer) this.musicPlayer.setDucking(false);
    }

    speak(key, englishText) {
      if (!this.enabled) return;

      const now = performance.now();
      if (now - this.lastSpokenTime < 350) return;
      this.lastSpokenTime = now;

      this.stop();

      // First try local Uzbek female MP3 (if user ran uzbek_ovoz_yaratish.py)
      if (key) {
        const audio = new Audio('audio/uz/' + key + '.mp3');
        audio.volume = 0.95;
        let fellBack = false;
        const doFallback = () => {
          if (fellBack) return;
          fellBack = true;
          this._speakEnglishFemale(englishText);
        };
        audio.onerror = doFallback;
        audio.onplay = () => {
          if (this.musicPlayer) this.musicPlayer.setDucking(true);
        };
        audio.onended = () => {
          if (this.musicPlayer) this.musicPlayer.setDucking(false);
        };
        this.currentAudio = audio;
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(doFallback);
        }
      } else {
        this._speakEnglishFemale(englishText);
      }
    }

    _speakEnglishFemale(text) {
      if (!text || !window.speechSynthesis) return;
      if (!this.selectedVoice) this._loadBestFemaleVoice();

      try {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        if (this.selectedVoice) utt.voice = this.selectedVoice;
        utt.lang = (this.selectedVoice && this.selectedVoice.lang) || 'en-US';
        utt.rate = 0.96;
        utt.pitch = 1.08;
        utt.volume = 0.92;

        utt.onstart = () => {
          if (this.musicPlayer) this.musicPlayer.setDucking(true);
        };
        utt.onend = () => {
          if (this.musicPlayer) this.musicPlayer.setDucking(false);
        };
        utt.onerror = () => {
          if (this.musicPlayer) this.musicPlayer.setDucking(false);
        };

        window.speechSynthesis.speak(utt);
      } catch (err) {
        // Ignore speech synthesis errors on restricted platforms
      }
    }
  }

  window.H130.FemaleVoiceAssistant = FemaleVoiceAssistant;
})();
