(function () {
  window.H130 = window.H130 || {};

  // Cockpit Music Player:
  // - Automatically loads MP3 tracks listed in muzika/playlist.js (e.g. muzika/1.mp3 .. 5.mp3)
  // - Also allows selecting ANY .mp3 files directly via "+ MP3 qo'shish" button
  class MusicPlayer {
    constructor() {
      this.audio = new Audio();
      this.audio.preload = 'metadata';
      this.tracks = []; // { title, url, isLocalFile }
      this.currentIndex = -1;
      this.isPlaying = false;
      this.baseVolume = 0.65;
      this.ducking = false;
      this.onUpdate = null;

      this.audio.volume = this.baseVolume;

      this.audio.addEventListener('ended', () => {
        if (this.tracks.length > 0) this.next(true);
      });

      this.audio.addEventListener('timeupdate', () => {
        if (this.onUpdate) this.onUpdate();
      });

      this.audio.addEventListener('loadedmetadata', () => {
        if (this.onUpdate) this.onUpdate();
      });

      this.audio.addEventListener('error', () => {
        // If a folder track doesn't exist, silently remove it and try next valid one
        if (this.currentIndex >= 0 && this.tracks[this.currentIndex] && !this.tracks[this.currentIndex].isLocalFile) {
          this.tracks.splice(this.currentIndex, 1);
          if (this.tracks.length > 0) {
            this.currentIndex = this.currentIndex % this.tracks.length;
            this.playIndex(this.currentIndex, this.isPlaying);
          } else {
            this.currentIndex = -1;
            this.isPlaying = false;
          }
          if (this.onUpdate) this.onUpdate();
        }
      });

      this.scanFolderPlaylist();
    }

    scanFolderPlaylist() {
      const configured = Array.isArray(window.H130_MUSIC_PLAYLIST) ? window.H130_MUSIC_PLAYLIST : [];
      // Keep any user-picked local files, refresh folder entries
      const picked = this.tracks.filter((t) => t.isLocalFile);
      this.tracks = picked.slice();

      let pending = configured.length;
      if (pending === 0) {
        if (this.onUpdate) this.onUpdate();
        return;
      }

      configured.forEach((item) => {
        const probe = new Audio();
        probe.preload = 'metadata';
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          if (ok) {
            this.tracks.push({
              title: item.title || item.file.split('/').pop(),
              url: item.file,
              isLocalFile: false
            });
            if (this.currentIndex === -1) this.currentIndex = 0;
          }
          pending--;
          if (pending <= 0 && this.onUpdate) this.onUpdate();
        };
        probe.onloadedmetadata = () => done(true);
        probe.onerror = () => done(false);
        probe.src = item.file;
      });
    }

    addLocalFiles(fileList) {
      if (!fileList || fileList.length === 0) return;
      const startAt = this.tracks.length;
      for (let i = 0; i < fileList.length; i++) {
        const f = fileList[i];
        const url = URL.createObjectURL(f);
        const cleanTitle = f.name.replace(/\.[^/.]+$/, '');
        this.tracks.push({ title: cleanTitle, url: url, isLocalFile: true });
      }
      this.playIndex(startAt, true);
      if (this.onUpdate) this.onUpdate();
    }

    playIndex(idx, autoplay) {
      if (idx < 0 || idx >= this.tracks.length) return;
      this.currentIndex = idx;
      const tr = this.tracks[idx];
      if (this.audio.src !== tr.url) {
        this.audio.src = tr.url;
      }
      if (autoplay !== false) {
        const p = this.audio.play();
        this.isPlaying = true;
        if (p && typeof p.catch === 'function') {
          p.catch(() => { this.isPlaying = false; if (this.onUpdate) this.onUpdate(); });
        }
      }
      if (this.onUpdate) this.onUpdate();
    }

    togglePlay() {
      if (this.tracks.length === 0) return false;
      if (this.currentIndex === -1) {
        this.playIndex(0, true);
        return true;
      }
      if (this.isPlaying) {
        this.audio.pause();
        this.isPlaying = false;
      } else {
        if (!this.audio.src) this.audio.src = this.tracks[this.currentIndex].url;
        const p = this.audio.play();
        this.isPlaying = true;
        if (p && typeof p.catch === 'function') {
          p.catch(() => { this.isPlaying = false; if (this.onUpdate) this.onUpdate(); });
        }
      }
      if (this.onUpdate) this.onUpdate();
      return true;
    }

    next(autoplay) {
      if (this.tracks.length === 0) return;
      const nextIdx = (this.currentIndex + 1) % this.tracks.length;
      this.playIndex(nextIdx, autoplay !== undefined ? autoplay : this.isPlaying);
    }

    prev() {
      if (this.tracks.length === 0) return;
      const prevIdx = (this.currentIndex - 1 + this.tracks.length) % this.tracks.length;
      this.playIndex(prevIdx, this.isPlaying);
    }

    seekPercent(pct) {
      if (!this.audio.duration || isNaN(this.audio.duration)) return;
      this.audio.currentTime = (pct / 100) * this.audio.duration;
    }

    setVolume(v) {
      this.baseVolume = Math.max(0, Math.min(1, v));
      this._applyVolume();
    }

    setDucking(isDucking) {
      this.ducking = !!isDucking;
      this._applyVolume();
    }

    _applyVolume() {
      this.audio.volume = this.ducking ? this.baseVolume * 0.25 : this.baseVolume;
    }

    formatTime(sec) {
      if (!sec || isNaN(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return m + ':' + (s < 10 ? '0' : '') + s;
    }
  }

  window.H130.MusicPlayer = MusicPlayer;
})();
