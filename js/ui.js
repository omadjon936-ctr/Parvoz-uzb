(function () {
  window.H130 = window.H130 || {};

  function lonToTileFloat(lon, z) {
    return ((lon + 180) / 360) * Math.pow(2, z);
  }
  function latToTileFloat(lat, z) {
    const rad = lat * Math.PI / 180;
    return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, z);
  }
  function tileFloatToLon(tx, z) {
    return (tx / Math.pow(2, z)) * 360 - 180;
  }
  function tileFloatToLat(ty, z) {
    const n = Math.PI - (2 * Math.PI * ty) / Math.pow(2, z);
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  class SimulatorUI {
    constructor(app) {
      this.app = app;
      this.tileCache = {};
      this.toastTimeout = null;

      // Live Mini Navigator state
      this.navHeadingUp = true;
      this.navZoom = 15; // Sharp street/building detail on mini navigator

      // Fullscreen Interactive Navigator Map state
      this.fullMapZoom = 14;
      this.fullMapStyle = 'sat'; // 'sat' | 'streets'
      this.fullCenterLat = app.world.originLat;
      this.fullCenterLon = app.world.originLon;
      this.pendingPin = null; // { lat, lon, name } before user clicks "Yo'lni boshlash"

      // Map pan/drag state
      this.mapDragging = false;
      this.mapDragMoved = false;
      this.mapLastX = 0;
      this.mapLastY = 0;

      this.touchInput = {
        joyX: 0, joyY: 0,
        liftUp: false, liftDown: false
      };

      this._projVec = new THREE.Vector3();

      this._cacheElements();
      this._bindEvents();
      this._setupMobileControls();
      this._bindMusicUI();
    }

    _cacheElements() {
      this.el = {
        startScreen: document.getElementById('start-screen'),
        startLocName: document.getElementById('start-loc-name'),
        startLocCoords: document.getElementById('start-loc-coords'),
        hud: document.getElementById('hud'),
        crosshair: document.getElementById('crosshair'),
        interactPrompt: document.getElementById('interact-prompt'),
        interactBtn: document.getElementById('interact-btn'),
        interactText: document.getElementById('interact-text'),
        enterBtn: document.getElementById('enter-btn'),

        targetMarker: document.getElementById('target-marker'),
        tmArrow: document.getElementById('tm-arrow'),
        tmName: document.getElementById('tm-name'),
        tmDist: document.getElementById('tm-dist'),

        modeBadge: document.getElementById('mode-badge'),
        apBadge: document.getElementById('ap-badge'),
        routeSummary: document.getElementById('route-summary'),
        compassCanvas: document.getElementById('compass-canvas'),
        hudHdg: document.getElementById('hud-hdg'),
        camLabel: document.getElementById('cam-label'),
        btnEngineQuick: document.getElementById('btn-engine-quick'),
        lblEngineQuick: document.getElementById('lbl-engine-quick'),
        btnHoverView: document.getElementById('btn-hover-view'),
        lblHoverView: document.getElementById('lbl-hover-view'),
        btnAutopilot: document.getElementById('btn-autopilot'),
        btnSpeedMult: document.getElementById('btn-speed-mult'),
        lblSpeedMult: document.getElementById('lbl-speed-mult'),
        sightBar: document.getElementById('sight-bar'),
        btnExitHeli: document.getElementById('btn-exit-heli'),

        atcToast: document.getElementById('atc-toast'),
        atcText: document.getElementById('atc-text'),
        warningBanner: document.getElementById('warning-banner'),

        hudTop: document.querySelector('.hud-top'),
        flightHud: document.getElementById('flight-hud'),
        navPanel: document.getElementById('navigator-panel'),
        cockpitDrawer: document.getElementById('cockpit-drawer'),
        musicDrawer: document.getElementById('music-drawer'),

        hudAlt: document.getElementById('hud-alt'),
        hudSpd: document.getElementById('hud-spd'),
        hudVsi: document.getElementById('hud-vsi'),
        hudNr: document.getElementById('hud-nr'),
        hudN1: document.getElementById('hud-n1'),
        hudTrq: document.getElementById('hud-trq'),
        hudFuel: document.getElementById('hud-fuel'),
        barNr: document.getElementById('bar-nr'),
        barN1: document.getElementById('bar-n1'),
        barTrq: document.getElementById('bar-trq'),
        barFuel: document.getElementById('bar-fuel'),

        stWiper: document.getElementById('st-wiper'),
        stWeather: document.getElementById('st-weather'),
        stHover: document.getElementById('st-hover'),
        stWind: document.getElementById('st-wind'),

        swBatt: document.getElementById('sw-batt'),
        swAvionics: document.getElementById('sw-avionics'),
        swFadec: document.getElementById('sw-fadec'),
        lblFadec: document.getElementById('lbl-fadec'),
        swDoor: document.getElementById('sw-door'),
        lblDoor: document.getElementById('lbl-door'),
        swLanding: document.getElementById('sw-landing'),
        swRotorSound: document.getElementById('sw-rotor-sound'),
        lblSwRotor: document.getElementById('lbl-sw-rotor'),
        btnRotorSound: document.getElementById('btn-rotor-sound'),
        lblRotorSound: document.getElementById('lbl-rotor-sound'),
        btnSettingsRotorSound: document.getElementById('btn-settings-rotor-sound'),
        swWiper: document.getElementById('sw-wiper'),
        lblWiper: document.getElementById('lbl-wiper'),
        swHover: document.getElementById('sw-hover'),
        lblHover: document.getElementById('lbl-hover'),
        swWaypoints: document.getElementById('sw-waypoints'),
        lblWp: document.getElementById('lbl-wp'),

        // Live Navigator Panel
        navDirArrow: document.getElementById('nav-dir-arrow'),
        navInstruction: document.getElementById('nav-instruction'),
        navDist: document.getElementById('nav-dist'),
        navEta: document.getElementById('nav-eta'),
        navDestShort: document.getElementById('nav-dest-short'),
        minimapCanvas: document.getElementById('minimap-canvas'),
        btnNavMode: document.getElementById('btn-nav-mode'),
        btnNavAp: document.getElementById('btn-nav-ap'),

        // Fullscreen Map Modal (Auto-Locate + Search + Click Pin + Start Route)
        mapModal: document.getElementById('map-modal'),
        fullmapCanvas: document.getElementById('fullmap-canvas'),
        mapCoords: document.getElementById('map-coords'),
        btnMapStyle: document.getElementById('btn-map-style'),
        mapSearchForm: document.getElementById('map-search-form'),
        mapSearchInput: document.getElementById('map-search-input'),
        mapSearchResults: document.getElementById('map-search-results'),
        mapSelTitle: document.getElementById('map-sel-title'),
        mapSelMeta: document.getElementById('map-sel-meta'),
        btnMapClear: document.getElementById('btn-map-clear'),
        btnMapTeleport: document.getElementById('btn-map-teleport'),
        btnMapStartNav: document.getElementById('btn-map-start-nav'),
        btnMapFlyAp: document.getElementById('btn-map-fly-ap'),

        guideModal: document.getElementById('guide-modal'),
        settingsModal: document.getElementById('settings-modal'),
        btnVoiceToggle: document.getElementById('btn-voice-toggle'),
        mobileControls: document.getElementById('mobile-controls'),
        joyHint: document.getElementById('joy-hint'),

        musicTrackName: document.getElementById('music-track-name'),
        musicCur: document.getElementById('music-cur'),
        musicDur: document.getElementById('music-dur'),
        musicSeek: document.getElementById('music-seek'),
        btnMusicPlay: document.getElementById('btn-music-play'),
        musicList: document.getElementById('music-playlist-list')
      };

      this.compassCtx = this.el.compassCanvas.getContext('2d');
      this.miniCtx = this.el.minimapCanvas.getContext('2d');
      this.fullCtx = this.el.fullmapCanvas.getContext('2d');
    }

    _bindEvents() {
      const app = this.app;

      // CRITICAL FIX: Blur ANY clicked button immediately so pressing Space for lift NEVER triggers Kamera/Kabina/HUD buttons!
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (btn) btn.blur();
      });

      document.getElementById('btn-start-flight').addEventListener('click', () => app.startGame());

      ['start-quality', 'settings-quality'].forEach((id) => {
        const container = document.getElementById(id);
        container.querySelectorAll('button').forEach((btn) => {
          btn.addEventListener('click', () => {
            const q = btn.dataset.q;
            app.setQuality(q);
            document.querySelectorAll('#start-quality button, #settings-quality button').forEach((b) => {
              b.classList.toggle('active', b.dataset.q === q);
            });
          });
        });
      });

      // Top HUD buttons
      this.el.btnEngineQuick.addEventListener('click', () => app.toggleEngineQuick());
      this.el.btnHoverView.addEventListener('click', () => app.toggleHoverSightseeing());
      this.el.btnAutopilot.addEventListener('click', () => app.toggleAutopilot());
      this.el.btnSpeedMult.addEventListener('click', () => app.cycleSpeedMult());
      document.getElementById('btn-sight-down').addEventListener('click', () => app.setSightAngle(-1.48));
      document.getElementById('btn-sight-horizon').addEventListener('click', () => app.setSightAngle(-0.22));
      document.getElementById('btn-sight-zin').addEventListener('click', () => app.adjustSightZoom(-10));
      document.getElementById('btn-sight-zout').addEventListener('click', () => app.adjustSightZoom(10));
      document.getElementById('btn-sight-exit').addEventListener('click', () => app.toggleHoverSightseeing());
      document.getElementById('btn-camera').addEventListener('click', () => app.cycleCamera());
      document.getElementById('btn-cockpit').addEventListener('click', () => this.toggleCockpitDrawer());
      document.getElementById('btn-close-cockpit').addEventListener('click', () => this.el.cockpitDrawer.classList.add('hidden'));
      document.getElementById('btn-music').addEventListener('click', () => this.toggleMusicDrawer());
      document.getElementById('btn-close-music').addEventListener('click', () => this.el.musicDrawer.classList.add('hidden'));
      document.getElementById('btn-map').addEventListener('click', () => this.toggleMapModal(true));

      // Live Navigator Panel Controls
      this.el.minimapCanvas.addEventListener('click', () => this.toggleMapModal(true));
      document.getElementById('btn-nav-expand').addEventListener('click', () => this.toggleMapModal(true));
      this.el.btnNavAp.addEventListener('click', () => app.toggleAutopilot());
      this.el.btnNavMode.addEventListener('click', (e) => {
        e.stopPropagation();
        this.navHeadingUp = !this.navHeadingUp;
        this.el.btnNavMode.innerHTML = this.navHeadingUp ? '&#8593;' : 'N';
        this.showToast(this.navHeadingUp ? 'Navigator: Yo‘nalish bo‘yicha (Heading-Up)' : 'Navigator: Shimolga qarab (North-Up)');
      });
      document.getElementById('btn-nav-zin').addEventListener('click', (e) => {
        e.stopPropagation();
        this.navZoom = Math.min(17, this.navZoom + 1);
      });
      document.getElementById('btn-nav-zout').addEventListener('click', (e) => {
        e.stopPropagation();
        this.navZoom = Math.max(10, this.navZoom - 1);
      });

      // Fullscreen Map Controls
      document.getElementById('btn-close-map').addEventListener('click', () => this.toggleMapModal(false));
      document.getElementById('btn-map-uzb').addEventListener('click', () => {
        this.fullCenterLat = 41.25;
        this.fullCenterLon = 65.20;
        this.fullMapZoom = 6;
        this.showToast('Butun O‘zbekiston xaritasi — istalgan viloyat yoki shaharga bosing.');
      });
      document.getElementById('btn-map-locate').addEventListener('click', () => {
        app.detectRealLocation(true);
      });
      this.el.btnMapStyle.addEventListener('click', () => {
        this.fullMapStyle = this.fullMapStyle === 'sat' ? 'streets' : 'sat';
        this.el.btnMapStyle.textContent = this.fullMapStyle === 'sat' ? 'Ko‘chalar xaritasi' : 'Sun’iy yo‘ldosh';
      });
      document.getElementById('btn-map-zin').addEventListener('click', () => {
        this.fullMapZoom = Math.min(17, this.fullMapZoom + 1);
      });
      document.getElementById('btn-map-zout').addEventListener('click', () => {
        this.fullMapZoom = Math.max(6, this.fullMapZoom - 1);
      });

      // Search any place via OpenStreetMap Nominatim
      this.el.mapSearchInput.addEventListener('input', () => {
        const q = this.el.mapSearchInput.value.trim();
        if (q.length >= 2) this._searchLocalInstant(q);
        else this.el.mapSearchResults.classList.add('hidden');
      });
      this.el.mapSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this._searchPlace(this.el.mapSearchInput.value.trim());
      });

      // Confirm Selected Pin -> Start Navigation or Autopilot
      this.el.btnMapTeleport.addEventListener('click', () => {
        if (!this.pendingPin) return;
        const p = this.pendingPin;
        this.toggleMapModal(false);
        app.teleportToLocation(p.lat, p.lon, p.name);
      });

      this.el.btnMapStartNav.addEventListener('click', () => {
        if (!this.pendingPin) return;
        const p = this.pendingPin;
        app.world.setDestination(p.lat, p.lon, p.name, app.heli.group.position);
        this.toggleMapModal(false);
        app.announce('route_set', 'Navigator yo‘lni boshladi: ' + p.name, 'Navigation started. Follow the route to your destination.');
      });

      this.el.btnMapFlyAp.addEventListener('click', () => {
        if (!this.pendingPin) return;
        const p = this.pendingPin;
        app.world.setDestination(p.lat, p.lon, p.name, app.heli.group.position);
        this.toggleMapModal(false);
        app.flyToActiveDestinationAutopilot();
      });

      this.el.btnMapClear.addEventListener('click', () => {
        this.pendingPin = null;
        app.world.clearDestination();
        app.physics.state.autopilot = false;
        this._updateMapSelectionBar();
        this.showToast('Marshrut bekor qilindi.');
      });

      // Interactive Pan/Drag + Wheel Zoom + Click-to-Pin on Full Map Canvas
      const mc = this.el.fullmapCanvas;
      mc.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.deltaY < 0) this.fullMapZoom = Math.min(17, this.fullMapZoom + 1);
        else this.fullMapZoom = Math.max(6, this.fullMapZoom - 1);
      }, { passive: false });

      mc.addEventListener('mousedown', (e) => {
        this.mapDragging = true;
        this.mapDragMoved = false;
        this.mapLastX = e.clientX;
        this.mapLastY = e.clientY;
      });
      window.addEventListener('mousemove', (e) => {
        if (!this.mapDragging) return;
        const dx = e.clientX - this.mapLastX;
        const dy = e.clientY - this.mapLastY;
        if (Math.hypot(dx, dy) > 4) this.mapDragMoved = true;
        this.mapLastX = e.clientX;
        this.mapLastY = e.clientY;
        this._panFullMap(dx, dy);
      });
      window.addEventListener('mouseup', (e) => {
        if (!this.mapDragging) return;
        this.mapDragging = false;
        if (!this.mapDragMoved && e.target === mc) {
          this._dropPinAtClientPos(e.clientX, e.clientY);
        }
      });

      // Touch drag + tap pin on full map
      mc.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        this.mapDragging = true;
        this.mapDragMoved = false;
        this.mapLastX = e.touches[0].clientX;
        this.mapLastY = e.touches[0].clientY;
      }, { passive: true });
      mc.addEventListener('touchmove', (e) => {
        if (!this.mapDragging || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - this.mapLastX;
        const dy = e.touches[0].clientY - this.mapLastY;
        if (Math.hypot(dx, dy) > 5) this.mapDragMoved = true;
        this.mapLastX = e.touches[0].clientX;
        this.mapLastY = e.touches[0].clientY;
        this._panFullMap(dx, dy);
      }, { passive: true });
      mc.addEventListener('touchend', (e) => {
        if (!this.mapDragging) return;
        this.mapDragging = false;
        if (!this.mapDragMoved && e.changedTouches.length > 0) {
          this._dropPinAtClientPos(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
      });

      this.el.btnExitHeli.addEventListener('click', () => app.tryExitHelicopter());
      document.getElementById('btn-touch-toggle').addEventListener('click', () => this.el.mobileControls.classList.toggle('hidden'));
      document.getElementById('btn-menu').addEventListener('click', () => this.el.settingsModal.classList.toggle('hidden'));
      document.getElementById('btn-close-settings').addEventListener('click', () => this.el.settingsModal.classList.add('hidden'));

      // Guide Modal
      const openGuide = () => {
        this.el.settingsModal.classList.add('hidden');
        this.el.guideModal.classList.remove('hidden');
      };
      const closeGuide = () => this.el.guideModal.classList.add('hidden');
      document.getElementById('btn-open-guide').addEventListener('click', openGuide);
      document.getElementById('btn-hud-guide').addEventListener('click', openGuide);
      document.getElementById('btn-close-guide').addEventListener('click', closeGuide);
      document.getElementById('btn-guide-done').addEventListener('click', closeGuide);

      document.querySelectorAll('.guide-tab').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          const target = tabBtn.dataset.tab;
          document.querySelectorAll('.guide-tab').forEach((b) => b.classList.toggle('active', b === tabBtn));
          document.querySelectorAll('.guide-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === target));
        });
      });

      [this.el.guideModal, this.el.mapModal, this.el.settingsModal].forEach((backdrop) => {
        let downOnBackdrop = false;
        backdrop.addEventListener('mousedown', (ev) => {
          downOnBackdrop = (ev.target === backdrop);
        });
        backdrop.addEventListener('click', (ev) => {
          if (downOnBackdrop && ev.target === backdrop && !this.mapDragMoved) {
            backdrop.classList.add('hidden');
          }
          downOnBackdrop = false;
        });
      });

      this.el.interactBtn.addEventListener('click', () => app.toggleDoorAction());
      this.el.enterBtn.addEventListener('click', () => app.tryEnterHelicopter());

      // Cockpit switches
      this.el.swBatt.addEventListener('click', () => app.toggleSystem('battery'));
      this.el.swAvionics.addEventListener('click', () => app.toggleSystem('avionics'));
      this.el.swFadec.addEventListener('click', () => app.toggleEngineQuick());
      this.el.swDoor.addEventListener('click', () => app.toggleDoorAction());
      this.el.swLanding.addEventListener('click', () => app.toggleSystem('landingLight'));
      this.el.swRotorSound.addEventListener('click', () => app.toggleRotorSound());
      this.el.btnRotorSound.addEventListener('click', () => app.toggleRotorSound());
      this.el.btnSettingsRotorSound.addEventListener('click', () => app.toggleRotorSound());
      this.el.swWiper.addEventListener('click', () => app.cycleWiper());
      this.el.swHover.addEventListener('click', () => app.toggleSystem('autoHover'));
      this.el.swWaypoints.addEventListener('click', () => app.toggleWaypoints());

      document.querySelectorAll('#weather-pills button').forEach((btn) => {
        btn.addEventListener('click', () => {
          app.setWeather(btn.dataset.weather);
          document.querySelectorAll('#weather-pills button').forEach((b) => b.classList.toggle('active', b === btn));
        });
      });
      document.querySelectorAll('#time-pills button').forEach((btn) => {
        btn.addEventListener('click', () => {
          app.setTimeOfDay(btn.dataset.time);
          document.querySelectorAll('#time-pills button').forEach((b) => b.classList.toggle('active', b === btn));
        });
      });

      // Settings controls
      document.getElementById('volume-slider').addEventListener('input', (e) => {
        app.audio.setVolume(Number(e.target.value) / 100);
      });
      this.el.btnVoiceToggle.addEventListener('click', () => {
        const on = app.voice.toggle();
        this.el.btnVoiceToggle.textContent = on ? 'Yoqiq' : 'O‘chiq';
        this.el.btnVoiceToggle.classList.toggle('primary', on);
      });
      document.getElementById('btn-settings-touch').addEventListener('click', () => {
        this.el.mobileControls.classList.toggle('hidden');
      });
      document.getElementById('btn-reset-pos').addEventListener('click', () => {
        app.physics.resetToAirport();
        this.el.settingsModal.classList.add('hidden');
        app.announce('', 'Boshlang‘ich joylashuvga qaytarildi.', 'Returned to starting position.');
      });
      document.getElementById('btn-back-start').addEventListener('click', () => {
        this.el.settingsModal.classList.add('hidden');
        this.el.startScreen.classList.remove('hidden');
        this.el.hud.classList.add('hidden');
        this.el.targetMarker.classList.add('hidden');
      });
    }

    _panFullMap(dxScreen, dyScreen) {
      const rect = this.el.fullmapCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scaleX = this.el.fullmapCanvas.width / rect.width;
      const scaleY = this.el.fullmapCanvas.height / rect.height;
      const z = this.fullMapZoom;
      const tilePx = 256;
      const cxTile = lonToTileFloat(this.fullCenterLon, z) - (dxScreen * scaleX) / tilePx;
      const cyTile = latToTileFloat(this.fullCenterLat, z) - (dyScreen * scaleY) / tilePx;
      this.fullCenterLon = Math.max(-179, Math.min(179, tileFloatToLon(cxTile, z)));
      this.fullCenterLat = Math.max(-80, Math.min(80, tileFloatToLat(cyTile, z)));
    }

    _dropPinAtClientPos(clientX, clientY) {
      const rect = this.el.fullmapCanvas.getBoundingClientRect();
      const px = ((clientX - rect.left) / rect.width) * this.el.fullmapCanvas.width;
      const py = ((clientY - rect.top) / rect.height) * this.el.fullmapCanvas.height;
      const w = this.el.fullmapCanvas.width, h = this.el.fullmapCanvas.height;
      const z = this.fullMapZoom;
      const cxTile = lonToTileFloat(this.fullCenterLon, z);
      const cyTile = latToTileFloat(this.fullCenterLat, z);
      const clickedTx = cxTile + (px - w / 2) / 256;
      const clickedTy = cyTile + (py - h / 2) / 256;
      const lon = tileFloatToLon(clickedTx, z);
      const lat = tileFloatToLat(clickedTy, z);

      this.pendingPin = {
        lat: lat,
        lon: lon,
        name: lat.toFixed(4) + '° N, ' + lon.toFixed(4) + '° E'
      };
      this.app.audio.playBeep(940, 0.08, 0.11);
      this._updateMapSelectionBar();

      // Gently reverse-geocode the tapped spot so user sees real street/place name if online
      fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + lat + '&lon=' + lon + '&zoom=16&accept-language=uz,en')
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data && data.display_name && this.pendingPin && Math.abs(this.pendingPin.lat - lat) < 0.0001) {
            const shortName = data.display_name.split(',').slice(0, 2).join(', ');
            this.pendingPin.name = shortName;
            this._updateMapSelectionBar();
          }
        })
        .catch(() => {});
    }

    _normalizeSearch(str) {
      if (!str) return '';
      const cyrMap = {
        'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y',
        'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f',
        'х':'x','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':'','ы':'i','ь':'','э':'e','ю':'yu','я':'ya',
        'ў':'o','қ':'q','ғ':'g','ҳ':'h'
      };
      let s = str.toLowerCase();
      let out = '';
      for (let i = 0; i < s.length; i++) {
        out += (cyrMap[s[i]] !== undefined) ? cyrMap[s[i]] : s[i];
      }
      return out.replace(new RegExp('[\\x27\\u2018\\u2019\\x60\\u02BB\\u02BC\\-_.,]', 'g'), '').replace(/\s+/g, ' ').trim();
    }

    _matchLocalPlaces(query) {
      const qn = this._normalizeSearch(query);
      if (!qn) return [];
      const list = window.H130.UZB_PLACES || [];
      const scored = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const nameN = this._normalizeSearch(p.name);
        const regN = this._normalizeSearch(p.region);
        const aliases = (p.aliases || []).map((a) => this._normalizeSearch(a));
        let score = 0;
        if (nameN === qn || aliases.includes(qn)) score = 100;
        else if (nameN.startsWith(qn) || aliases.some((a) => a.startsWith(qn))) score = 80;
        else if (nameN.includes(qn) || aliases.some((a) => a.includes(qn))) score = 60;
        else if (regN.includes(qn)) score = 35;
        if (score > 0) scored.push({ item: p, score: score });
      }
      scored.sort((a, b) => b.score - a.score);
      return scored.slice(0, 6).map((s) => ({
        name: s.item.name,
        region: s.item.region,
        lat: s.item.lat,
        lon: s.item.lon
      }));
    }

    _renderSearchResults(results, statusMsg) {
      const resBox = this.el.mapSearchResults;
      resBox.innerHTML = '';
      if (!results || results.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'search-res-item';
        emptyDiv.textContent = statusMsg || 'Joy topilmadi. Xaritadan bosib belgilashingiz mumkin.';
        resBox.appendChild(emptyDiv);
        resBox.classList.remove('hidden');
        return;
      }

      const pos = this.app.heli.group.position;
      results.forEach((it) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-res-item';
        const tw = this.app.world.latLonToWorld(it.lat, it.lon);
        const distM = Math.hypot(tw.x - pos.x, tw.z - pos.z);

        const mainSpan = document.createElement('span');
        mainSpan.className = 'search-res-main';
        const bEl = document.createElement('b');
        bEl.textContent = it.name || '';
        mainSpan.appendChild(bEl);
        if (it.region) {
          const smEl = document.createElement('small');
          smEl.textContent = it.region;
          mainSpan.appendChild(smEl);
        }
        const distSpan = document.createElement('span');
        distSpan.className = 'search-res-dist';
        distSpan.textContent = this._formatDist(distM);

        btn.appendChild(mainSpan);
        btn.appendChild(distSpan);
        btn.addEventListener('click', () => {
          this.fullCenterLat = it.lat;
          this.fullCenterLon = it.lon;
          this.fullMapZoom = 14;
          this.pendingPin = { lat: it.lat, lon: it.lon, name: it.name };
          this.el.mapSearchInput.value = it.name;
          resBox.classList.add('hidden');
          this._updateMapSelectionBar();
          this.app.audio.playBeep(960, 0.08, 0.11);
        });
        resBox.appendChild(btn);
      });
      resBox.classList.remove('hidden');
    }

    _searchLocalInstant(query) {
      const local = this._matchLocalPlaces(query);
      if (local.length > 0) {
        this._renderSearchResults(local);
      } else {
        this.el.mapSearchResults.classList.add('hidden');
      }
    }

    _searchPlace(query) {
      if (!query) return;
      const local = this._matchLocalPlaces(query);
      if (local.length > 0) {
        this._renderSearchResults(local);
      } else {
        this._renderSearchResults([], 'Qidirilmoqda...');
      }

      // Parallel online search: Photon (Komoot, CORS-friendly) + Nominatim (Uzbekistan bias)
      const heliGps = this.app.world.worldToLatLon(this.app.heli.group.position.x, this.app.heli.group.position.z);
      const photonUrl = 'https://photon.komoot.io/api/?q=' + encodeURIComponent(query) + '&lat=' + heliGps.lat.toFixed(4) + '&lon=' + heliGps.lon.toFixed(4) + '&limit=6';
      const nomUrl = 'https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=uz,en&q=' + encodeURIComponent(query + ', Uzbekistan');

      const fetchPhoton = fetch(photonUrl)
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (!data || !Array.isArray(data.features)) return [];
          return data.features.map((f) => {
            const p = f.properties || {};
            const c = f.geometry && f.geometry.coordinates;
            if (!c) return null;
            const title = p.name || p.city || p.street || query;
            const reg = [p.district || p.city || p.county, p.state, p.country].filter(Boolean).join(', ');
            return { name: title, region: reg, lat: c[1], lon: c[0] };
          }).filter(Boolean);
        })
        .catch(() => []);

      const fetchNom = fetch(nomUrl)
        .then((r) => r.ok ? r.json() : null)
        .then((items) => {
          if (!Array.isArray(items)) return [];
          return items.map((it) => {
            const parts = (it.display_name || '').split(',').map((x) => x.trim());
            return {
              name: parts[0] || query,
              region: parts.slice(1, 3).join(', '),
              lat: parseFloat(it.lat),
              lon: parseFloat(it.lon)
            };
          });
        })
        .catch(() => []);

      Promise.all([fetchPhoton, fetchNom]).then(([pRes, nRes]) => {
        const merged = local.slice();
        const addIfUnique = (cand) => {
          if (isNaN(cand.lat) || isNaN(cand.lon)) return;
          const dup = merged.some((m) => Math.abs(m.lat - cand.lat) < 0.015 && Math.abs(m.lon - cand.lon) < 0.015);
          if (!dup) merged.push(cand);
        };
        pRes.forEach(addIfUnique);
        nRes.forEach(addIfUnique);

        if (merged.length > 0) {
          this._renderSearchResults(merged.slice(0, 8));
        } else {
          this._renderSearchResults([], 'Topilmadi. Boshqa nom kiriting yoki xaritadan bosib belgilang.');
        }
      });
    }

    _updateMapSelectionBar() {
      const pin = this.pendingPin;
      if (!pin) {
        this.el.mapSelTitle.textContent = 'Boradigan joy hali tanlanmadi';
        this.el.mapSelMeta.textContent = 'Xaritada istalgan joyni bosing yoki yuqoridan qidiring';
        this.el.btnMapTeleport.disabled = true;
        this.el.btnMapStartNav.disabled = true;
        this.el.btnMapFlyAp.disabled = true;
        this.el.btnMapClear.classList.toggle('hidden', !this.app.world.activeDestination);
        return;
      }

      const pos = this.app.heli.group.position;
      const targetWorld = this.app.world.latLonToWorld(pin.lat, pin.lon);
      const distM = Math.hypot(targetWorld.x - pos.x, targetWorld.z - pos.z);
      this.el.mapSelTitle.textContent = 'Tanlangan manzil: ' + pin.name;
      this.el.mapSelMeta.textContent = 'Masofa: ' + this._formatDist(distM) + ' • ' + pin.lat.toFixed(4) + '° N, ' + pin.lon.toFixed(4) + '° E';
      this.el.btnMapTeleport.disabled = false;
      this.el.btnMapStartNav.disabled = false;
      this.el.btnMapFlyAp.disabled = false;
      this.el.btnMapClear.classList.remove('hidden');
    }

    _bindMusicUI() {
      const mp = this.app.music;
      mp.onUpdate = () => this._renderMusicUI();

      this.el.btnMusicPlay.addEventListener('click', () => {
        if (!mp.togglePlay()) {
          this.showToast('Muzika topilmadi: muzika/ papkasiga 1.mp3 qo‘ying yoki "+ MP3 qo‘shish" tugmasini bosing.');
        }
      });
      document.getElementById('btn-music-next').addEventListener('click', () => mp.next(true));
      document.getElementById('btn-music-prev').addEventListener('click', () => mp.prev());
      document.getElementById('btn-music-rescan').addEventListener('click', () => {
        mp.scanFolderPlaylist();
        this.showToast('muzika/ papkasi tekshirildi.');
      });
      document.getElementById('music-volume').addEventListener('input', (e) => mp.setVolume(Number(e.target.value) / 100));
      this.el.musicSeek.addEventListener('input', (e) => mp.seekPercent(Number(e.target.value)));
      document.getElementById('music-file-input').addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
          mp.addLocalFiles(e.target.files);
          this.showToast(e.target.files.length + ' ta MP3 qo‘shiq pleyerga qo‘shildi.');
        }
      });
      this._renderMusicUI();
    }

    _renderMusicUI() {
      const mp = this.app.music;
      const cur = mp.tracks[mp.currentIndex];
      this.el.musicTrackName.textContent = cur ? cur.title : 'MP3 fayl qo‘shilmagan';
      this.el.btnMusicPlay.textContent = mp.isPlaying ? 'Pauza' : 'Ijro etish';
      this.el.musicCur.textContent = mp.formatTime(mp.audio.currentTime);
      this.el.musicDur.textContent = mp.formatTime(mp.audio.duration);
      this.el.musicSeek.value = (mp.audio.duration && !isNaN(mp.audio.duration))
        ? String((mp.audio.currentTime / mp.audio.duration) * 100) : '0';

      const listEl = this.el.musicList;
      if (mp.tracks.length === 0) {
        listEl.innerHTML = '<div class="music-empty"><b>muzika/</b> papkasiga <code>1.mp3, 2.mp3...</code> joylang yoki yuqoridagi <b>+ MP3 qo‘shish</b> tugmasi orqali qo‘shiq tanlang.</div>';
        return;
      }
      if (listEl.childElementCount !== mp.tracks.length || listEl.querySelector('.music-empty')) {
        listEl.innerHTML = '';
        mp.tracks.forEach((tr, idx) => {
          const btn = document.createElement('button');
          btn.className = 'music-track-item' + (idx === mp.currentIndex ? ' active' : '');
          const sp = document.createElement('span');
          sp.textContent = (idx + 1) + '. ' + (tr.title || 'Muzika');
          const sm = document.createElement('small');
          sm.textContent = tr.isLocalFile ? 'MP3' : 'muzika/';
          btn.appendChild(sp);
          btn.appendChild(sm);
          btn.addEventListener('click', () => mp.playIndex(idx, true));
          listEl.appendChild(btn);
        });
      } else {
        Array.from(listEl.children).forEach((el, idx) => el.classList.toggle('active', idx === mp.currentIndex));
      }
    }

    _setupMobileControls() {
      const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
      if (isTouch) this.el.mobileControls.classList.remove('hidden');

      const base = document.getElementById('joy-base');
      const stick = document.getElementById('joy-stick');
      let joyTouchId = null;

      const updateStick = (clientX, clientY) => {
        const rect = base.getBoundingClientRect();
        const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        const maxR = rect.width * 0.38;
        let dx = clientX - cx, dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
        stick.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
        this.touchInput.joyX = dx / maxR;
        this.touchInput.joyY = -dy / maxR;
      };

      base.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.changedTouches[0];
        joyTouchId = t.identifier;
        updateStick(t.clientX, t.clientY);
      }, { passive: false });

      window.addEventListener('touchmove', (e) => {
        if (joyTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === joyTouchId) {
            updateStick(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
          }
        }
      }, { passive: true });

      const endJoy = (e) => {
        if (joyTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === joyTouchId) {
            joyTouchId = null; this.touchInput.joyX = 0; this.touchInput.joyY = 0;
            stick.style.transform = 'translate(-50%, -50%)';
          }
        }
      };
      window.addEventListener('touchend', endJoy);
      window.addEventListener('touchcancel', endJoy);

      const bindHold = (id, key) => {
        const btn = document.getElementById(id);
        const on = (e) => { e.preventDefault(); this.touchInput[key] = true; btn.classList.add('pressed'); };
        const off = () => { this.touchInput[key] = false; btn.classList.remove('pressed'); };
        btn.addEventListener('touchstart', on, { passive: false });
        btn.addEventListener('touchend', off);
        btn.addEventListener('touchcancel', off);
        btn.addEventListener('mousedown', on);
        window.addEventListener('mouseup', off);
      };
      bindHold('m-up', 'liftUp');
      bindHold('m-down', 'liftDown');
    }

    toggleCockpitDrawer() {
      this.el.musicDrawer.classList.add('hidden');
      this.el.cockpitDrawer.classList.toggle('hidden');
    }

    toggleMusicDrawer() {
      this.el.cockpitDrawer.classList.add('hidden');
      this.el.musicDrawer.classList.toggle('hidden');
      this._renderMusicUI();
    }

    toggleGuideModal() { this.el.guideModal.classList.toggle('hidden'); }

    toggleMapModal(show) {
      const willShow = typeof show === 'boolean' ? show : this.el.mapModal.classList.contains('hidden');
      this.el.mapModal.classList.toggle('hidden', !willShow);
      this.el.mapSearchResults.classList.add('hidden');
      if (willShow) {
        const pos = this.app.heli.group.position;
        const gps = this.app.world.worldToLatLon(pos.x, pos.z);
        this.fullCenterLat = gps.lat;
        this.fullCenterLon = gps.lon;
        if (this.app.world.activeDestination) {
          const d = this.app.world.activeDestination;
          this.pendingPin = { lat: d.lat, lon: d.lon, name: d.name };
        } else {
          this.pendingPin = null;
        }
        this._updateMapSelectionBar();
        if (!this.app.gpsDetectedOnce) {
          this.app.detectRealLocation(false);
        }
      }
    }

    centerFullMapOn(lat, lon) {
      this.fullCenterLat = lat;
      this.fullCenterLon = lon;
    }

    showToast(msg) {
      this.el.atcText.textContent = msg;
      this.el.atcToast.classList.remove('hidden');
      clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => this.el.atcToast.classList.add('hidden'), 5200);
    }

    _formatDist(meters) {
      if (meters < 1000) return Math.round(meters) + ' m';
      return (meters / 1000).toFixed(2) + ' km';
    }

    _formatEta(distMeters, speedKmh) {
      const spdMs = Math.max(18, speedKmh / 3.6);
      const secs = Math.round(distMeters / spdMs);
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }

    updateHUD(state, weather, world, camMode, walkNearDoor, camera) {
      const e = this.el;
      const camNames = { walk: 'Piyoda', cockpit: 'Kabina', chase: 'Tashqi', sight: 'Manzara', orbit: '360°' };
      e.camLabel.textContent = camNames[camMode] || 'Kabina';
      e.modeBadge.textContent = camMode === 'walk' ? 'PIYODA' : (state.onGround ? 'YERDA' : 'PARVOZDA');
      e.apBadge.classList.toggle('hidden', !state.autopilot);
      e.btnExitHeli.classList.toggle('hidden', camMode === 'walk' || !state.onGround);
      e.crosshair.classList.toggle('hidden', camMode !== 'walk');
      e.joyHint.textContent = camMode === 'walk' ? 'PIYODA YURISH' : 'UCHISH / BURILISH';

      e.lblEngineQuick.textContent = state.engineOn ? 'Dvigatel ON' : 'Start';
      e.btnHoverView.classList.toggle('active-green', state.hoverHold || camMode === 'sight');
      e.lblHoverView.textContent = (state.hoverHold || camMode === 'sight') ? 'Parvoz' : 'Manzara';
      e.lblSpeedMult.textContent = (state.speedMult || 1) + 'x';
      e.btnSpeedMult.classList.toggle('active-green', (state.speedMult || 1) > 1);
      e.sightBar.classList.toggle('hidden', camMode !== 'sight');
      e.btnEngineQuick.classList.toggle('active-green', state.engineOn);
      e.btnAutopilot.classList.toggle('active-green', state.autopilot);
      e.btnNavAp.classList.toggle('active-green', state.autopilot);
      e.btnNavAp.textContent = state.autopilot ? 'Avtopilot: ON' : 'Avtopilot';

      if (camMode === 'walk' && walkNearDoor) {
        e.interactPrompt.classList.remove('hidden');
        e.interactText.textContent = state.doorOpen ? 'Eshikni yopish' : 'Eshikni ochish';
      } else {
        e.interactPrompt.classList.add('hidden');
      }

      // Telemetry
      e.hudAlt.textContent = Math.round(state.altAgl);
      e.hudSpd.textContent = Math.round(state.speedKmh);
      e.hudVsi.textContent = (state.vsi >= 0 ? '+' : '') + state.vsi.toFixed(1);
      e.hudNr.textContent = Math.round(state.nr) + '%';
      e.hudN1.textContent = Math.round(state.n1) + '%';
      e.hudTrq.textContent = Math.round(state.trq) + '%';
      e.hudFuel.textContent = Math.round(state.fuel) + '%';

      e.barNr.style.width = Math.min(100, state.nr) + '%';
      e.barN1.style.width = Math.min(100, state.n1) + '%';
      e.barTrq.style.width = Math.min(100, state.trq) + '%';
      e.barFuel.style.width = Math.min(100, state.fuel) + '%';

      // Switches
      e.swBatt.classList.toggle('active', state.battery);
      e.swAvionics.classList.toggle('active', state.avionics);
      e.swFadec.classList.toggle('active', state.engineOn);
      e.lblFadec.textContent = state.engineOn ? 'YOQIQ' : 'O‘CHIQ';
      e.swDoor.classList.toggle('warn', state.doorOpen);
      e.swDoor.classList.toggle('active', !state.doorOpen);
      e.lblDoor.textContent = state.doorOpen ? 'OCHIQ' : 'YOPIQ';
      e.swLanding.classList.toggle('active', state.landingLight);
      const soundOn = !this.app.audio.rotorMuted;
      e.swRotorSound.classList.toggle('active', soundOn);
      e.lblSwRotor.textContent = soundOn ? 'YOQIQ' : 'O‘CHIQ';
      e.btnRotorSound.classList.toggle('active-green', soundOn);
      e.lblRotorSound.textContent = soundOn ? 'Parrak' : 'Jim';
      e.btnSettingsRotorSound.textContent = soundOn ? 'Yoqiq' : 'O‘chiq';
      e.btnSettingsRotorSound.classList.toggle('primary', soundOn);
      const wLbl = ['O‘CHIQ', 'SEKIN', 'TEZ'];
      e.swWiper.classList.toggle('active', weather.wiperMode > 0);
      e.lblWiper.textContent = wLbl[weather.wiperMode];
      e.stWiper.textContent = 'Dvornik: ' + wLbl[weather.wiperMode];
      e.swHover.classList.toggle('active', state.autoHover);
      e.lblHover.textContent = state.autoHover ? 'YOQIQ' : 'O‘CHIQ';
      e.stHover.textContent = 'Tekis: ' + (state.autoHover ? 'Yoqiq' : 'Yo‘q');
      e.swWaypoints.classList.toggle('active', world.showWaypoints);
      e.lblWp.textContent = world.showWaypoints ? 'YOQIQ' : 'O‘CHIQ';

      const wNames = { clear: 'Quyosh', fog: 'Tuman', rain: 'Yomg‘ir', storm: 'Bo‘ron' };
      e.stWeather.textContent = wNames[weather.weather] || 'Quyosh';
      e.stWind.textContent = 'Shamol: ' + weather.windSpeed + ' km/s';

      if (state.warningActive) {
        e.warningBanner.textContent = state.warningText;
        e.warningBanner.classList.remove('hidden');
      } else {
        e.warningBanner.classList.add('hidden');
      }

      const pos = this.app.heli.group.position;
      let destBrg = null;
      if (world.activeDestination) {
        const d = world.activeDestination;
        const distM = Math.hypot(d.x - pos.x, d.z - pos.z);
        let brg = Math.atan2(d.x - pos.x, -(d.z - pos.z)) * 180 / Math.PI;
        if (brg < 0) brg += 360;
        destBrg = brg;

        let rel = ((brg - state.heading + 540) % 360) - 180;
        let arrow = '↑', instr = 'To‘g‘ri uching', arrowBg = '#22c55e';
        if (distM < 75) {
          arrow = '↓'; instr = 'Manzildasiz — qo‘ning (C)'; arrowBg = '#38bdf8';
        } else if (Math.abs(rel) <= 15) {
          arrow = '↑'; instr = 'To‘g‘ri uching';
        } else if (rel > 15 && rel <= 55) {
          arrow = '↗'; instr = 'Biroz o‘ngga (' + Math.round(rel) + '°)'; arrowBg = '#38bdf8';
        } else if (rel > 55 && rel <= 130) {
          arrow = '→'; instr = 'O‘ngga buriling'; arrowBg = '#f59e0b';
        } else if (rel < -15 && rel >= -55) {
          arrow = '↖'; instr = 'Biroz chapga (' + Math.round(-rel) + '°)'; arrowBg = '#38bdf8';
        } else if (rel < -55 && rel >= -130) {
          arrow = '←'; instr = 'Chapga buriling'; arrowBg = '#f59e0b';
        } else {
          arrow = '↻'; instr = 'Ortga qayriling'; arrowBg = '#f59e0b';
        }

        e.navDirArrow.textContent = arrow;
        e.navDirArrow.style.background = arrowBg;
        e.navInstruction.textContent = instr;
        e.navDist.textContent = this._formatDist(distM);
        e.navEta.textContent = distM < 75 ? '• YETIB KELDIK' : ('• ETA ' + this._formatEta(distM, state.speedKmh));
        e.navDestShort.textContent = '• ' + d.name.split(',')[0];

        e.routeSummary.textContent = 'Manzil: ' + d.name.split(',')[0] + ' • ' + this._formatDist(distM) + ' (' + Math.round(brg) + '°)';
        this._updateFloatingMarker(d, distM, camera, camMode);
      } else {
        e.navDirArrow.textContent = '⌖';
        e.navDirArrow.style.background = '#38bdf8';
        e.navInstruction.textContent = 'Manzil tanlanmagan';
        e.navDist.textContent = 'Xaritani oching (M)';
        e.navEta.textContent = '';
        e.navDestShort.textContent = '';
        e.routeSummary.textContent = world.originLabel + ' • Manzil tanlash uchun M bosing';
        e.targetMarker.classList.add('hidden');
      }

      this._drawCompass(state.heading, destBrg);
      this._drawLiveNavigatorMap(pos, state.heading, world);

      if (!e.mapModal.classList.contains('hidden')) {
        const gps = world.worldToLatLon(pos.x, pos.z);
        e.mapCoords.textContent = 'Turgan joyingiz: ' + gps.lat.toFixed(5) + '° N, ' + gps.lon.toFixed(5) + '° E • Balandlik: ' + Math.round(state.altAgl) + ' m';
        this._drawFullMap(pos, state.heading, world);
      }
    }

    _updateFloatingMarker(dest, distM, camera, camMode) {
      const m = this.el.targetMarker;
      if (!camera || camMode === 'walk' || distM < 65) {
        m.classList.add('hidden');
        return;
      }

      this._projVec.set(dest.x, 42, dest.z);
      this._projVec.project(camera);

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isBehind = this._projVec.z > 1;
      let sx = (this._projVec.x * 0.5 + 0.5) * vw;
      let sy = (-this._projVec.y * 0.5 + 0.5) * vh;

      if (isBehind) {
        // Mirror X cleanly and place near lower-middle clear sky zone
        sx = vw - sx;
        sy = vh * 0.62;
      }

      // Compute dynamic safe area from real HUD bounding boxes (Desktop + Mobile)
      const topRect = this.el.hudTop ? this.el.hudTop.getBoundingClientRect() : { bottom: 72 };
      const hudRect = this.el.flightHud ? this.el.flightHud.getBoundingClientRect() : null;
      const navRect = this.el.navPanel ? this.el.navPanel.getBoundingClientRect() : null;

      const halfW = Math.max(82, (m.offsetWidth || 180) * 0.5 + 10);
      const halfH = Math.max(20, (m.offsetHeight || 36) * 0.5 + 8);
      const minX = Math.min(vw * 0.45, halfW + 8);
      const maxX = Math.max(vw * 0.55, vw - halfW - 8);
      let minY = Math.max(76, topRect.bottom + halfH + 10);
      let maxY = vh - halfH - 20;

      // On mobile where top-left & top-right panels sit below .hud-top, keep marker cleanly below them
      if (hudRect && hudRect.top < vh * 0.45) {
        minY = Math.max(minY, hudRect.bottom + halfH + 10);
      }
      if (navRect && navRect.top < vh * 0.45) {
        minY = Math.max(minY, navRect.bottom + halfH + 10);
      }

      const rawClamped = isBehind || sx < minX || sx > maxX || sy < minY || sy > maxY;
      sx = Math.max(minX, Math.min(maxX, sx));
      sy = Math.max(minY, Math.min(maxY, sy));

      // Prevent ANY overlap with bottom-left #flight-hud or bottom-right #navigator-panel!
      const avoidBottomCard = (rect) => {
        if (!rect || rect.width === 0 || rect.top < vh * 0.45) return;
        const hitsX = (sx + halfW > rect.left - 8) && (sx - halfW < rect.right + 8);
        const hitsY = (sy + halfH > rect.top - 8) && (sy - halfH < rect.bottom + 8);
        if (hitsX && hitsY) {
          sy = Math.max(minY, rect.top - halfH - 12);
        }
      };
      avoidBottomCard(hudRect);
      avoidBottomCard(navRect);

      m.style.left = Math.round(sx) + 'px';
      m.style.top = Math.round(sy) + 'px';

      let sym = '◆';
      if (isBehind) sym = '↺';
      else if (rawClamped) sym = (sx <= minX + 4 ? '◄' : (sx >= maxX - 4 ? '►' : (sy <= minY + 4 ? '▲' : '▼')));

      this.el.tmArrow.textContent = sym;
      this.el.tmName.textContent = dest.name.split(',')[0];
      this.el.tmDist.textContent = this._formatDist(distM);
      m.classList.remove('hidden');
    }

    _drawCompass(heading, destBearing) {
      const ctx = this.compassCtx;
      const w = this.el.compassCanvas.width, h = this.el.compassCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const pxPerDeg = 2.8, cx = w / 2;
      ctx.strokeStyle = 'rgba(205, 232, 255, 0.65)';
      ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      const labels = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };

      for (let d = Math.floor(heading - 65); d <= Math.ceil(heading + 65); d++) {
        if (d % 5 !== 0) continue;
        const norm = ((d % 360) + 360) % 360;
        const x = cx + (d - heading) * pxPerDeg;
        ctx.beginPath(); ctx.moveTo(x, h - 4); ctx.lineTo(x, h - (norm % 15 === 0 ? 15 : 9)); ctx.stroke();
        if (norm % 30 === 0) {
          ctx.fillStyle = labels[norm] ? '#38bdf8' : '#e2e8f0';
          ctx.fillText(labels[norm] || String(norm), x, 18);
        }
      }

      if (destBearing !== null) {
        const diff = ((destBearing - heading + 540) % 360) - 180;
        const bx = Math.max(12, Math.min(w - 12, cx + diff * pxPerDeg));
        ctx.fillStyle = '#ec4899';
        ctx.beginPath(); ctx.moveTo(bx, 22); ctx.lineTo(bx + 7, 30); ctx.lineTo(bx, 38); ctx.lineTo(bx - 7, 30); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(cx, h - 1); ctx.lineTo(cx - 6, h - 10); ctx.lineTo(cx + 6, h - 10); ctx.closePath(); ctx.fill();
      this.el.hudHdg.textContent = String(Math.round(heading)).padStart(3, '0') + '°';
    }

    _getTileImg(kind, z, tx, ty) {
      const key = kind + '/' + z + '/' + tx + '/' + ty;
      if (!this.tileCache[key]) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        if (kind === 'sat') {
          img.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + ty + '/' + tx;
        } else if (kind === 'streets') {
          img.src = 'https://a.basemaps.cartocdn.com/rastertiles/voyager/' + z + '/' + tx + '/' + ty + '.png';
        } else {
          img.src = 'https://a.basemaps.cartocdn.com/rastertiles/voyager_only_labels/' + z + '/' + tx + '/' + ty + '.png';
        }
        this.tileCache[key] = img;
      }
      return this.tileCache[key];
    }

    _drawLiveNavigatorMap(pos, heading, world) {
      const ctx = this.miniCtx;
      const w = this.el.minimapCanvas.width, h = this.el.minimapCanvas.height;
      const cx = w / 2, cy = this.navHeadingUp ? h * 0.62 : h * 0.5;
      const z = this.navZoom, tilePx = 256;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0c1a2c'; ctx.fillRect(0, 0, w, h);

      const heliGps = world.worldToLatLon(pos.x, pos.z);
      const hTx = lonToTileFloat(heliGps.lon, z);
      const hTy = latToTileFloat(heliGps.lat, z);

      ctx.save();
      ctx.translate(cx, cy);
      if (this.navHeadingUp) ctx.rotate(-heading * Math.PI / 180);

      const baseTx = Math.floor(hTx), baseTy = Math.floor(hTy);
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          const tx = baseTx + dx, ty = baseTy + dy;
          const drawX = (tx - hTx) * tilePx, drawY = (ty - hTy) * tilePx;
          const sat = this._getTileImg('sat', z, tx, ty);
          if (sat.complete && sat.naturalWidth > 0) ctx.drawImage(sat, drawX, drawY, tilePx + 1, tilePx + 1);
          const lbl = this._getTileImg('lbl', z, tx, ty);
          if (lbl.complete && lbl.naturalWidth > 0) ctx.drawImage(lbl, drawX, drawY, tilePx + 1, tilePx + 1);
        }
      }

      if (world.activeDestination) {
        const d = world.activeDestination;
        const dpx = (lonToTileFloat(d.lon, z) - hTx) * tilePx;
        const dpy = (latToTileFloat(d.lat, z) - hTy) * tilePx;

        ctx.strokeStyle = 'rgba(236, 72, 153, 0.38)';
        ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dpx, dpy); ctx.stroke();

        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dpx, dpy); ctx.stroke();

        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(dpx, dpy, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();

      // Helicopter Pointer
      ctx.save(); ctx.translate(cx, cy);
      if (!this.navHeadingUp) ctx.rotate(heading * Math.PI / 180);
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(9, 10); ctx.lineTo(0, 5); ctx.lineTo(-9, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    _drawFullMap(pos, heading, world) {
      const ctx = this.fullCtx;
      const w = this.el.fullmapCanvas.width, h = this.el.fullmapCanvas.height;
      const z = this.fullMapZoom, tilePx = 256;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0e1d2e'; ctx.fillRect(0, 0, w, h);

      const cxTile = lonToTileFloat(this.fullCenterLon, z);
      const cyTile = latToTileFloat(this.fullCenterLat, z);
      const halfX = Math.ceil(w / (2 * tilePx)) + 1;
      const halfY = Math.ceil(h / (2 * tilePx)) + 1;
      const baseTx = Math.floor(cxTile), baseTy = Math.floor(cyTile);

      for (let dx = -halfX; dx <= halfX; dx++) {
        for (let dy = -halfY; dy <= halfY; dy++) {
          const tx = baseTx + dx, ty = baseTy + dy;
          const x0 = w / 2 + (tx - cxTile) * tilePx;
          const y0 = h / 2 + (ty - cyTile) * tilePx;

          if (this.fullMapStyle === 'streets') {
            const st = this._getTileImg('streets', z, tx, ty);
            if (st.complete && st.naturalWidth > 0) ctx.drawImage(st, x0, y0, tilePx + 1, tilePx + 1);
          } else {
            const sat = this._getTileImg('sat', z, tx, ty);
            if (sat.complete && sat.naturalWidth > 0) ctx.drawImage(sat, x0, y0, tilePx + 1, tilePx + 1);
            const lbl = this._getTileImg('lbl', z, tx, ty);
            if (lbl.complete && lbl.naturalWidth > 0) ctx.drawImage(lbl, x0, y0, tilePx + 1, tilePx + 1);
          }
        }
      }

      const toXY = (lat, lon) => ({
        x: w / 2 + (lonToTileFloat(lon, z) - cxTile) * tilePx,
        y: h / 2 + (latToTileFloat(lat, z) - cyTile) * tilePx
      });

      const heliGps = world.worldToLatLon(pos.x, pos.z);
      const hp = toXY(heliGps.lat, heliGps.lon);

      // Draw route preview to pendingPin (or activeDestination)
      const pin = this.pendingPin || world.activeDestination;
      if (pin) {
        const dp = toXY(pin.lat, pin.lon);
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.35)';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.lineTo(dp.x, dp.y); ctx.stroke();

        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([10, 6]);
        ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.lineTo(dp.x, dp.y); ctx.stroke();
        ctx.setLineDash([]);

        // Destination Pin
        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();

        const lblTxt = pin.name.split(',')[0];
        ctx.fillStyle = 'rgba(7, 13, 22, 0.92)';
        ctx.fillRect(dp.x + 13, dp.y - 12, Math.min(220, lblTxt.length * 8 + 18), 24);
        ctx.fillStyle = '#4ade80'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText(lblTxt.slice(0, 26), dp.x + 20, dp.y + 4);
      }

      // When viewing Whole Uzbekistan (zoom <= 9), highlight major regional cities cleanly!
      if (z <= 9 && window.H130.UZB_PLACES) {
        const major = ['Toshkent', 'Samarqand', 'Urgut', 'Buxoro', 'Xiva', 'Nukus', 'Termiz', 'Qarshi', 'Navoiy', 'Jizzax', 'Guliston', 'Andijon', 'Farg‘ona', 'Namangan'];
        window.H130.UZB_PLACES.forEach((pl) => {
          const shortN = pl.name.split(' ')[0];
          if (!major.includes(shortN)) return;
          if (pl.name.includes('Aeroport') || pl.name.includes('Vokzal') || pl.name.includes('Teleminora') || pl.name.includes('Chor Chinor')) return;
          const pt = toXY(pl.lat, pl.lon);
          if (pt.x < 10 || pt.x > w - 10 || pt.y < 10 || pt.y > h - 10) return;
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#070d16'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = 'rgba(7, 13, 22, 0.82)';
          ctx.fillRect(pt.x + 7, pt.y - 9, shortN.length * 7 + 10, 17);
          ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 11px sans-serif';
          ctx.fillText(shortN, pt.x + 11, pt.y + 3);
        });
      }

      // Current Position Pulsing Halo + Helicopter Icon
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath(); ctx.arc(hp.x, hp.y, 20, 0, Math.PI * 2); ctx.fill();

      ctx.save(); ctx.translate(hp.x, hp.y); ctx.rotate(heading * Math.PI / 180);
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(10, 11); ctx.lineTo(0, 6); ctx.lineTo(-10, 11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  window.H130.SimulatorUI = SimulatorUI;
})();
