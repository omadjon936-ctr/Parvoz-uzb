(function () {
  window.H130 = window.H130 || {};

  class SimulatorApp {
    constructor() {
      this.started = false;
      this.camMode = 'orbit';
      this.quality = 'medium';
      this.gpsDetectedOnce = false;

      this.playerPos = new THREE.Vector3(0, 0, 0);
      this.playerYaw = -1.0;
      this.playerPitch = -0.02;

      this.cockpitLookYaw = 0;
      this.cockpitLookPitch = -0.05;
      this.orbitYaw = 0.65;
      this.orbitPitch = 0.24;
      this.orbitDist = 14.5;
      this.chaseLookYaw = 0;
      this.chaseLookPitch = 0.14;
      this.sightYaw = 0;
      this.sightPitch = -0.95;
      this.sightFov = 60;
      this.prevCamBeforeSight = 'chase';
      this.wasAutopilotBeforeSight = false;

      this.keys = {};
      this.isDragging = false;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.dragMoved = false;
      this.lookTouchId = null;
      this.lastTouchX = 0;
      this.lastTouchY = 0;

      // Three.js Renderer (Crisp PixelRatio + High-Anisotropy)
      this.container = document.getElementById('canvas-container');
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.25, 85000);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.container.appendChild(this.renderer.domElement);

      this.raycaster = new THREE.Raycaster();
      this.clock = new THREE.Clock();

      // Core Subsystems
      this.audio = new window.H130.AudioEngine();
      this.music = new window.H130.MusicPlayer();
      this.voice = new window.H130.FemaleVoiceAssistant(this.music);
      this.weather = new window.H130.WeatherSystem(this.scene);
      this.world = new window.H130.UzbekistanWorld(this.scene, this.renderer);
      this.heli = new window.H130.AirbusH130(this.scene);
      this.physics = new window.H130.FlightPhysics(this.heli, this.world);
      this.ui = new window.H130.SimulatorUI(this);

      window.H130.onWaypointPassed = (idx) => {
        this.audio.playBeep(1040, 0.12, 0.12);
        this.ui.showToast('Nazorat nuqtasi ' + idx + ' o‘tildi.');
      };

      this._bindInputs();
      this.setQuality('medium');

      // Silently request user's real GPS right on launch so the real map loads their actual city!
      this.detectRealLocation(false);

      this._animate();
    }

    // Automatically detect user's REAL GPS location via Browser Geolocation API
    detectRealLocation(userTriggered) {
      if (!navigator.geolocation) {
        if (userTriggered) this.ui.showToast('Brauzerda GPS aniqlash qo‘llab-quvvatlanmaydi.');
        return;
      }

      if (userTriggered) {
        this.ui.showToast('Real GPS joylashuvingiz aniqlanmoqda...');
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.gpsDetectedOnce = true;
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;

          // Update world origin & move helicopter to real location if still on ground (or user explicitly clicked Locate Me)
          if (this.physics.state.onGround || !this.started || userTriggered) {
            this.world.setOrigin(lat, lon, 'Sizning joylashuvingiz');
            if (this.physics.state.onGround || !this.started) {
              this.physics.resetToAirport();
              this._placePlayerAtLeftSide(4.4);
            }
          }

          this.ui.centerFullMapOn(lat, lon);
          if (this.ui.el.startLocCoords) {
            this.ui.el.startLocName.textContent = 'SIZNING REAL JOYLASHUVINGIZ';
            this.ui.el.startLocCoords.textContent = lat.toFixed(4) + '° N   ' + lon.toFixed(4) + '° E';
          }

          // Fetch readable city/district name cleanly
          fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + lat + '&lon=' + lon + '&zoom=14&accept-language=uz,en')
            .then((r) => r.ok ? r.json() : null)
            .then((data) => {
              if (data && data.address) {
                const city = data.address.city || data.address.town || data.address.village || data.address.county || 'Sizning joylashuvingiz';
                this.world.originLabel = city;
                if (this.ui.el.startLocName) this.ui.el.startLocName.textContent = city.toUpperCase();
              }
            })
            .catch(() => {});

          if (userTriggered) {
            this.announce('', 'Joylashuvingiz aniqlandi (' + lat.toFixed(4) + '°, ' + lon.toFixed(4) + '°). Endi xaritadan boradigan joyni tanlang.', 'Location detected. Select your destination on the map.');
          }
        },
        () => {
          this.gpsDetectedOnce = true;
          if (userTriggered) {
            this.ui.showToast('GPS ruxsati berilmadi — xarita Samarqand markazida ochildi. Xaritadan istalgan joyni tanlang.');
          }
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    }

    announce(voiceKey, uzText, enText) {
      if (uzText) this.ui.showToast(uzText);
      if (enText) this.voice.speak(voiceKey, enText);
    }

    // Always place walkaround player on the LEFT (Pilot Door) side facing the door cleanly!
    _placePlayerAtLeftSide(distLeft) {
      this.heli.group.updateMatrixWorld(true);
      const sidePos = this.heli.group.localToWorld(new THREE.Vector3(-(distLeft || 4.4), 0, -1.55));
      const doorPos = this.heli.group.localToWorld(new THREE.Vector3(-0.97, 1.48, -1.16));
      this.playerPos.set(sidePos.x, 0, sidePos.z);
      this.playerYaw = Math.atan2(-(doorPos.x - sidePos.x), -(doorPos.z - sidePos.z));
      this.playerPitch = -0.03;
    }

    startGame() {
      this.audio.init();
      this.started = true;
      this.ui.el.startScreen.classList.add('hidden');
      this.ui.el.hud.classList.remove('hidden');

      this.physics.resetToAirport();
      this.physics.state.insideCockpit = false;
      this.heli.setDoorOpen(false);
      this.heli.setCockpitView(false);
      this.camMode = 'walk';

      this._placePlayerAtLeftSide(4.4);

      if (!this.gpsDetectedOnce) this.detectRealLocation(false);

      this.announce(
        'welcome',
        'Xush kelibsiz! Eshikni ochib (E) kabinaga o‘tiring (F), Start (X) bosing va Xaritadan (M) manzil tanlang.',
        'Welcome aboard Airbus H130, UK 13007. Open the map anytime to select your destination.'
      );
    }

    setQuality(q) {
      this.quality = q;
      if (q === 'low') {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
        this.renderer.shadowMap.enabled = false;
      } else if (q === 'medium') {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
      } else {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
      }
      this.weather.setQuality(q);
      this.world.setQuality(q);
    }

    // =========================================================
    // AIRCRAFT & PILOT ACTIONS
    // =========================================================
    toggleDoorAction() {
      this.audio.init();
      const nowOpen = this.heli.toggleDoor();
      this.audio.playDoor(nowOpen);
      this.announce(
        nowOpen ? 'door_open' : 'door_close',
        nowOpen ? 'Uchuvchi eshigi ochildi.' : 'Eshik yopildi va qulflandi.',
        nowOpen ? 'Pilot door open.' : 'Pilot door closed and locked.'
      );
    }

    tryEnterHelicopter() {
      this.audio.init();
      this.heli.setDoorOpen(false);
      this.audio.playDoor(false);
      this.physics.state.insideCockpit = true;
      this.physics.state.battery = true;
      this.physics.state.avionics = true;
      this.camMode = 'cockpit';
      this.cockpitLookYaw = 0;
      this.cockpitLookPitch = -0.04;
      this.heli.setCockpitView(true);
      this.announce(
        'enter',
        'Kabinadasiz! Start (X) bosing, so‘ng Space bilan ko‘tariling.',
        'Welcome to the cockpit. Press Start to spool up the turbine.'
      );
    }

    tryExitHelicopter() {
      if (!this.physics.state.onGround) {
        this.ui.showToast('Parvoz paytida tushib bo‘lmaydi. Avval yerga qo‘ning.');
        return;
      }
      this.audio.init();
      this.heli.setDoorOpen(true);
      this.heli.setCockpitView(false);
      this.audio.playDoor(true);
      this._placePlayerAtLeftSide(2.75);
      this.physics.state.insideCockpit = false;
      this.camMode = 'walk';
      this.announce('exit', 'Vertolyotdan tushdingiz.', 'Exited the helicopter.');
    }

    toggleEngineQuick() {
      this.audio.init();
      const s = this.physics.state;
      if (!s.insideCockpit) this.tryEnterHelicopter();
      if (!s.engineOn) {
        this.heli.setDoorOpen(false);
        this.physics.startEngine();
        this.audio.playSwitch(true);
        this.announce(
          'engine_start',
          'Dvigatel ishga tushmoqda — 3 soniyada parvozga tayyor!',
          'Starting Safran Arriel 2D turbine. Spooling main rotor to one hundred percent.'
        );
      } else {
        if (!s.onGround) {
          this.ui.showToast('Havoda dvigatelni o‘chirish tavsiya etilmaydi. Avval qo‘ning.');
          return;
        }
        this.physics.stopEngine();
        this.audio.playSwitch(false);
        this.announce('engine_stop', 'Dvigatel o‘chirildi.', 'Engine shut down.');
      }
    }

    toggleAutopilot() {
      this.audio.init();
      const s = this.physics.state;
      if (!s.autopilot) {
        if (!this.world.activeDestination) {
          this.ui.showToast('Avval Xaritadan (M) boradigan joyingizni belgilang!');
          this.ui.toggleMapModal(true);
          return;
        }
        this.flyToActiveDestinationAutopilot();
      } else {
        s.autopilot = false;
        this.audio.playSwitch(false);
        this.announce('autopilot_off', 'Avtopilot o‘chirildi. Qo‘lda boshqaruv faol.', 'Autopilot disengaged. Manual control active.');
      }
    }

    flyToActiveDestinationAutopilot() {
      this.audio.init();
      if (!this.world.activeDestination) {
        this.ui.toggleMapModal(true);
        return;
      }
      const s = this.physics.state;
      if (!s.insideCockpit) this.tryEnterHelicopter();
      if (!s.engineOn) {
        this.heli.setDoorOpen(false);
        this.physics.startEngine();
        s.nr = Math.max(s.nr, 85);
        s.n1 = Math.max(s.n1, 85);
      }
      s.autopilot = true;
      this.audio.playSwitch(true);
      const d = this.world.activeDestination;
      this.announce(
        'autopilot_on',
        'Avtopilot yoqildi: ' + d.name.split(',')[0] + ' tomon tekis uchmoqda.',
        'Autopilot engaged. Flying smoothly to your selected destination.'
      );
    }

    toggleHoverSightseeing() {
      this.audio.init();
      const s = this.physics.state;
      if (this.camMode === 'walk') {
        this.ui.showToast('Avval vertolyotga o‘tiring va havoga ko‘tariling!');
        return;
      }

      if (!s.hoverHold && this.camMode !== 'sight') {
        // Enter Mid-Air Sightseeing Hover Stop (without shutting off engine or closing navigator!)
        this.prevCamBeforeSight = this.camMode;
        this.wasAutopilotBeforeSight = s.autopilot;
        s.autopilot = false;
        s.hoverHold = true;
        this.camMode = 'sight';
        this.sightYaw = s.yaw;
        this.sightPitch = -0.95; // Tilted cleanly down at ground scenery!
        this.sightFov = 58;
        this.camera.fov = this.sightFov;
        this.camera.updateProjectionMatrix();
        this.heli.setCockpitView(false);
        this.audio.playSwitch(true);
        this.ui.showToast('Havoda to‘xtatildi! Sichqoncha bilan pastdagi manzaralarni 360° ko‘ring. Qaytish uchun B bosing.');
      } else {
        // Resume flight cleanly
        s.hoverHold = false;
        this.camMode = this.prevCamBeforeSight || 'chase';
        this.camera.fov = 64;
        this.camera.updateProjectionMatrix();
        this.heli.setCockpitView(this.camMode === 'cockpit');
        if (this.wasAutopilotBeforeSight && this.world.activeDestination) {
          s.autopilot = true;
        }
        this.wasAutopilotBeforeSight = false;
        this.audio.playSwitch(false);
        this.ui.showToast('Parvoz davom ettirildi.');
      }
    }

    setSightAngle(pitchRad) {
      this.sightPitch = Math.max(-1.54, Math.min(0.25, pitchRad));
      this.audio.playSwitch(true);
    }

    adjustSightZoom(deltaFov) {
      this.sightFov = Math.max(20, Math.min(76, this.sightFov + deltaFov));
      if (this.camMode === 'sight') {
        this.camera.fov = this.sightFov;
        this.camera.updateProjectionMatrix();
      }
    }

    toggleRotorSound() {
      this.audio.init();
      const muted = this.audio.toggleRotorMute();
      this.ui.showToast(muted ? 'Parrak ovozi o‘chirildi.' : 'Parrak ovozi yoqildi.');
    }

    teleportToLocation(lat, lon, name) {
      this.audio.init();
      const wasAirborne = !this.physics.state.onGround;
      const keepAlt = wasAirborne ? Math.max(120, this.heli.group.position.y) : 0;
      this.world.setOrigin(lat, lon, name);
      this.world.clearDestination();
      this.physics.state.autopilot = false;
      this.physics.state.hoverHold = false;
      this.heli.group.position.set(0, keepAlt, 0);
      this.physics.velocity.set(0, 0, 0);
      if (!wasAirborne && this.camMode === 'walk') {
        this._placePlayerAtLeftSide(4.4);
      }
      this.ui.centerFullMapOn(lat, lon);
      this.announce('', name + ' hududiga o‘tildi! Endi atrofni uchib ko‘rishingiz mumkin.', 'Relocated to ' + name + '. Ready to explore.');
    }

    cycleSpeedMult() {
      const s = this.physics.state;
      const order = [1, 2, 4, 8];
      s.speedMult = order[(order.indexOf(s.speedMult || 1) + 1) % order.length];
      this.audio.playSwitch(s.speedMult > 1);
      this.ui.showToast('Parvoz tezligi rejimi: ' + s.speedMult + 'x (' + (225 * s.speedMult) + ' km/s gacha)');
    }

    cycleCamera() {
      if (this.camMode === 'walk') {
        this.tryEnterHelicopter();
        return;
      }
      const order = ['cockpit', 'chase', 'sight', 'orbit'];
      this.camMode = order[(order.indexOf(this.camMode) + 1) % order.length];
      if (this.camMode === 'sight') {
        this.sightYaw = this.physics.state.yaw;
        this.sightPitch = -0.95;
        this.camera.fov = this.sightFov;
      } else {
        this.camera.fov = 64;
      }
      this.camera.updateProjectionMatrix();
      this.heli.setCockpitView(this.camMode === 'cockpit');
      this.audio.playSwitch(true);
    }

    toggleSystem(key) {
      this.audio.init();
      const s = this.physics.state;
      s[key] = !s[key];
      this.audio.playSwitch(s[key]);
      if (key === 'battery' && !s.battery) { s.avionics = false; s.landingLight = false; }
      if (key === 'avionics' && s.avionics) s.battery = true;
      if (key === 'autoHover') {
        this.ui.showToast(s.autoHover ? 'Tekis parvoz barqarorligi yoqildi.' : 'Tekis parvoz o‘chirildi.');
      }
    }

    cycleWiper() {
      this.audio.init();
      this.weather.wiperMode = (this.weather.wiperMode + 1) % 3;
      this.audio.playSwitch(this.weather.wiperMode > 0);
      const names = ['O‘chiq', 'Sekin', 'Tez'];
      if (this.weather.wiperMode > 0) {
        this.announce('wiper', 'Oyna artgich: ' + names[this.weather.wiperMode] + '.', 'Windshield wiper activated.');
      } else {
        this.ui.showToast('Oyna artgich o‘chirildi.');
      }
    }

    toggleWaypoints() {
      this.audio.init();
      this.world.setWaypointsVisible(!this.world.showWaypoints);
      this.audio.playSwitch(this.world.showWaypoints);
    }

    setWeather(w) {
      this.audio.init();
      this.weather.setWeather(w);
      this.audio.playSwitch(true);
      if (w === 'rain' || w === 'storm') {
        this.announce('rain', 'Yomg‘ir boshlandi. Oyna artgichni K tugmasi bilan yoqing.', 'Rain detected. You may activate the windshield wiper.');
      } else {
        this.ui.showToast(w === 'fog' ? 'Ob-havo: Tuman.' : 'Ob-havo: Quyoshli.');
      }
    }

    setTimeOfDay(tod) {
      this.audio.init();
      this.weather.setTimeOfDay(tod);
      this.world.setNightMode(tod === 'night');
      this.audio.playSwitch(true);
      if (tod === 'night') this.ui.showToast('Tungi rejim. Qo‘nish projektori Kabina panelida.');
    }

    // =========================================================
    // INPUTS (ZERO ACCIDENTAL BUTTON TRIGGERS!)
    // =========================================================
    _bindInputs() {
      const handleResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera.aspect = w / Math.max(1, h);
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
        this.weather.resizeWindshield();
      };
      window.addEventListener('resize', handleResize);
      window.addEventListener('orientationchange', () => setTimeout(handleResize, 150));

      window.addEventListener('keydown', (e) => {
        const tag = e.target && e.target.tagName;
        // Allow normal typing inside Map Search input without triggering flight keys!
        if (tag === 'INPUT' || tag === 'TEXTAREA') {
          if (e.code === 'Escape') {
            e.target.blur();
            this.ui.el.mapModal.classList.add('hidden');
          }
          return;
        }

        const code = e.code;

        // CRITICAL FIX: Prevent Space / Arrows from accidentally clicking focused HUD buttons!
        if (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight') {
          e.preventDefault();
          if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
            document.activeElement.blur();
          }
        }

        this.keys[code] = true;

        if (code === 'Escape') {
          this.ui.el.guideModal.classList.add('hidden');
          this.ui.el.mapModal.classList.add('hidden');
          this.ui.el.settingsModal.classList.add('hidden');
          return;
        }
        if (!this.started) return;

        if (code === 'KeyX') this.toggleEngineQuick();
        else if (code === 'KeyZ') this.toggleAutopilot();
        else if (code === 'KeyB') this.toggleHoverSightseeing();
        else if (code === 'KeyV') this.cycleCamera();
        else if (code === 'KeyP') this.ui.toggleCockpitDrawer();
        else if (code === 'KeyM') this.ui.toggleMapModal();
        else if (code === 'KeyN') this.ui.toggleMusicDrawer();
        else if (code === 'KeyG') this.ui.toggleGuideModal();
        else if (code === 'KeyK') this.cycleWiper();
        else if (code === 'KeyU') this.toggleRotorSound();
        else if (code === 'KeyH') this.toggleSystem('autoHover');
        else if (code === 'KeyE') {
          if (this.camMode === 'walk' || this.physics.state.onGround) this.toggleDoorAction();
        } else if (code === 'KeyF') {
          if (this.camMode === 'walk') {
            if (this._isNearHelicopter()) this.tryEnterHelicopter();
          } else {
            this.tryExitHelicopter();
          }
        } else if (code === 'KeyR') {
          const list = ['clear', 'fog', 'rain', 'storm'];
          const next = list[(list.indexOf(this.weather.weather) + 1) % list.length];
          this.setWeather(next);
          document.querySelectorAll('#weather-pills button').forEach((b) => b.classList.toggle('active', b.dataset.weather === next));
        } else if (code === 'KeyT') {
          const list = ['day', 'sunset', 'night'];
          const next = list[(list.indexOf(this.weather.timeOfDay) + 1) % list.length];
          this.setTimeOfDay(next);
          document.querySelectorAll('#time-pills button').forEach((b) => b.classList.toggle('active', b.dataset.time === next));
        }
      });

      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      const dom = this.renderer.domElement;
      dom.addEventListener('mousedown', (e) => {
        if (!this.started) return;
        this.isDragging = true;
        this.dragStartX = e.clientX; this.dragStartY = e.clientY;
        this.dragMoved = false;
      });
      window.addEventListener('mousemove', (e) => {
        if (!this.isDragging || !this.started) return;
        const dx = e.clientX - this.dragStartX, dy = e.clientY - this.dragStartY;
        if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
        this.dragStartX = e.clientX; this.dragStartY = e.clientY;
        this._applyLookDelta(dx, dy);
      });
      window.addEventListener('mouseup', (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        if (!this.dragMoved && this.started) this._handle3DClick(e.clientX, e.clientY);
      });
      dom.addEventListener('wheel', (e) => {
        if (this.camMode === 'orbit') {
          this.orbitDist = Math.max(7, Math.min(34, this.orbitDist + e.deltaY * 0.01));
        } else if (this.camMode === 'sight') {
          this.adjustSightZoom(e.deltaY > 0 ? 5 : -5);
        }
      }, { passive: true });

      dom.addEventListener('touchstart', (e) => {
        if (!this.started || this.lookTouchId !== null) return;
        const t = e.changedTouches[0];
        this.lookTouchId = t.identifier;
        this.lastTouchX = t.clientX; this.lastTouchY = t.clientY;
        this.dragMoved = false;
      }, { passive: true });
      dom.addEventListener('touchmove', (e) => {
        if (this.lookTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this.lookTouchId) {
            const dx = t.clientX - this.lastTouchX, dy = t.clientY - this.lastTouchY;
            if (Math.hypot(dx, dy) > 5) this.dragMoved = true;
            this.lastTouchX = t.clientX; this.lastTouchY = t.clientY;
            this._applyLookDelta(dx * 1.35, dy * 1.35);
          }
        }
      }, { passive: true });
      dom.addEventListener('touchend', (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this.lookTouchId) {
            this.lookTouchId = null;
            if (!this.dragMoved && this.started) this._handle3DClick(t.clientX, t.clientY);
          }
        }
      });
    }

    _applyLookDelta(dx, dy) {
      const sens = 0.0042;
      if (this.camMode === 'walk') {
        this.playerYaw -= dx * sens;
        this.playerPitch = Math.max(-1.15, Math.min(1.15, this.playerPitch - dy * sens));
      } else if (this.camMode === 'cockpit') {
        this.cockpitLookYaw = Math.max(-1.45, Math.min(1.45, this.cockpitLookYaw - dx * sens));
        this.cockpitLookPitch = Math.max(-0.88, Math.min(0.55, this.cockpitLookPitch - dy * sens));
      } else if (this.camMode === 'chase') {
        this.chaseLookYaw = Math.max(-1.6, Math.min(1.6, this.chaseLookYaw - dx * sens * 1.1));
        this.chaseLookPitch = Math.max(-0.1, Math.min(1.25, this.chaseLookPitch + dy * sens * 1.1));
      } else if (this.camMode === 'sight') {
        this.sightYaw -= dx * sens * 1.15;
        this.sightPitch = Math.max(-1.54, Math.min(0.25, this.sightPitch - dy * sens * 1.15));
      } else if (this.camMode === 'orbit') {
        this.orbitYaw -= dx * sens * 1.2;
        this.orbitPitch = Math.max(0.06, Math.min(1.42, this.orbitPitch + dy * sens * 1.2));
      }
    }

    _handle3DClick(clientX, clientY) {
      const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.heli.interactiveMeshes, false);
      if (hits.length > 0 && hits[0].distance < 9.5) {
        const type = hits[0].object.userData.interact;
        if (type === 'door') this.toggleDoorAction();
        else if (type === 'seat' && this.camMode === 'walk') this.tryEnterHelicopter();
        else if (type === 'console' && this.camMode === 'cockpit') this.ui.toggleCockpitDrawer();
      }
    }

    _isNearHelicopter() {
      const hp = this.heli.group.position;
      return Math.hypot(this.playerPos.x - hp.x, this.playerPos.z - hp.z) < 7.5;
    }

    _getControlInputs() {
      const k = this.keys;
      const t = this.ui.touchInput;

      let forward = t.joyY;
      if (k['KeyW'] || k['ArrowUp']) forward += 1;
      if (k['KeyS'] || k['ArrowDown']) forward -= 1;

      let turn = t.joyX;
      if (k['KeyD'] || k['ArrowRight']) turn += 1;
      if (k['KeyA'] || k['ArrowLeft']) turn -= 1;

      let strafe = 0;
      if (k['KeyE'] && !this.physics.state.onGround) strafe += 1;
      if (k['KeyQ']) strafe -= 1;

      const liftUp = !!(k['Space'] || k['ShiftLeft'] || k['ShiftRight'] || t.liftUp);
      const liftDown = !!(k['KeyC'] || k['ControlLeft'] || k['ControlRight'] || t.liftDown);

      return {
        forward: Math.max(-1, Math.min(1, forward)),
        turn: Math.max(-1, Math.min(1, turn)),
        strafe: Math.max(-1, Math.min(1, strafe)),
        liftUp: liftUp,
        liftDown: liftDown
      };
    }

    _updateWalkaround(dt, ctrl) {
      const speed = 5.4;
      const sinY = Math.sin(this.playerYaw), cosY = Math.cos(this.playerYaw);
      const moveX = (-sinY * ctrl.forward + cosY * ctrl.turn) * speed * dt;
      const moveZ = (-cosY * ctrl.forward - sinY * ctrl.turn) * speed * dt;
      const nextX = this.playerPos.x + moveX, nextZ = this.playerPos.z + moveZ;
      const hp = this.heli.group.position;
      if (Math.hypot(nextX - hp.x, nextZ - hp.z) > 1.8) {
        this.playerPos.x = nextX;
        this.playerPos.z = nextZ;
      }
      this.playerPos.y = 1.68;
      this.camera.position.copy(this.playerPos);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.playerYaw;
      this.camera.rotation.x = this.playerPitch;
      this.camera.rotation.z = 0;
    }

    _updateCamera(dt, time, ctrl) {
      const hp = this.heli.group.position;
      const s = this.physics.state;

      if (!this.started) {
        const ang = 0.6 + time * 0.14;
        const dist = window.innerWidth > 920 ? 11.8 : 13.5;
        this.camera.position.set(hp.x + Math.sin(ang) * dist, hp.y + 3.2, hp.z + Math.cos(ang) * dist);
        if (window.innerWidth > 920) {
          const rightVec = new THREE.Vector3(Math.cos(ang), 0, -Math.sin(ang));
          this.camera.lookAt(hp.x - rightVec.x * 2.5, hp.y + 1.45, hp.z - rightVec.z * 2.5);
        } else {
          this.camera.lookAt(hp.x, hp.y + 0.6, hp.z);
        }
        return;
      }

      if (this.camMode === 'walk') {
        this._updateWalkaround(dt, ctrl);
      } else if (this.camMode === 'cockpit') {
        // Horizon-stabilized cockpit view: pilot head naturally levels out so you see miles ahead even at high speed!
        const eye = this.heli.getPilotEyeWorldPos();
        this.camera.position.copy(eye);
        const stablePitch = s.pitch * 0.25 + this.cockpitLookPitch;
        const stableRoll = s.roll * 0.35;
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.set(stablePitch, s.yaw + this.cockpitLookYaw, stableRoll);
      } else if (this.camMode === 'chase') {
        // Wide panoramic chase camera looking forward toward the distant horizon!
        const dist = 15.5;
        const yawTotal = s.yaw + this.chaseLookYaw;
        const cx = hp.x + Math.sin(yawTotal) * Math.cos(this.chaseLookPitch) * dist;
        const cy = Math.max(2.2, hp.y + 3.4 + Math.sin(this.chaseLookPitch) * dist);
        const cz = hp.z + Math.cos(yawTotal) * Math.cos(this.chaseLookPitch) * dist;
        this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 9.0));
        // Look slightly ahead of the helicopter so distant cities & horizon stay wide open in frame
        const fwdX = -Math.sin(yawTotal) * 28;
        const fwdZ = -Math.cos(yawTotal) * 28;
        this.camera.lookAt(hp.x + fwdX, hp.y + 1.2, hp.z + fwdZ);
      } else if (this.camMode === 'sight') {
        // Unobstructed under-nose panoramic sightseeing camera (zero dashboard blocking!)
        const bellyPos = this.heli.group.localToWorld(new THREE.Vector3(0, -1.2, -1.6));
        this.camera.position.set(bellyPos.x, Math.max(1.2, bellyPos.y), bellyPos.z);
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = this.sightYaw;
        this.camera.rotation.x = this.sightPitch;
        this.camera.rotation.z = 0;
      } else if (this.camMode === 'orbit') {
        const cx = hp.x + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
        const cy = Math.max(1.4, hp.y + 1.8 + Math.sin(this.orbitPitch) * this.orbitDist);
        const cz = hp.z + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(hp.x, hp.y + 1.6, hp.z);
      }
    }

    _animate() {
      requestAnimationFrame(() => this._animate());
      const dt = Math.min(0.05, this.clock.getDelta());
      const time = this.clock.elapsedTime;
      const ctrl = this._getControlInputs();

      this.physics.update(dt, ctrl, this.weather, {
        onEngineReady: () => {
          this.announce('engine_ready', 'Dvigatel 100% tayyor! Space bilan ko‘tariling yoki Xaritadan (M) manzil tanlang.', 'Main rotor nominal. Ready for takeoff.');
        },
        onLiftoff: () => {
          this.announce('liftoff', 'Muvaffaqiyatli ko‘tarildik. Xayrli parvoz!', 'Airborne. Have a smooth flight.');
        },
        onAutopilotCancelled: () => {
          this.ui.showToast('Qo‘lda boshqaruvga o‘tildi (Avtopilot o‘chirildi).');
        },
        onHoverHoldCancelled: () => {
          if (this.camMode === 'sight') {
            this.camMode = this.prevCamBeforeSight || 'chase';
            this.camera.fov = 64;
            this.camera.updateProjectionMatrix();
            this.heli.setCockpitView(this.camMode === 'cockpit');
          }
        },
        onArrived: (dest) => {
          this.audio.playBeep(880, 0.16, 0.14);
          this.announce('arrived', 'Manzilga yetib keldik: ' + dest.name.split(',')[0] + '. C tugmasi bilan qo‘nishingiz mumkin.', 'Approaching destination. Ready for landing.');
        },
        onLanded: (pad) => {
          this.audio.playBeep(660, 0.16, 0.14);
          const place = pad ? pad.name.split(',')[0] : 'Yerga';
          this.announce('landed', place + ' — yumshoq qo‘nish amalga oshirildi!', 'Smooth landing confirmed.');
        }
      });

      // CRITICAL FIX: Refresh helicopter matrixWorld IMMEDIATELY after physics update
      // so Cockpit camera never lags behind the seat backrest at high speeds (200+ km/h)!
      this.world.rebaseOriginIfNeeded(this.heli.group);
      this.heli.group.updateMatrixWorld(true);

      const state = this.physics.state;
      const isCockpit = this.started && this.camMode === 'cockpit';
      this.heli.setCockpitView(isCockpit);

      this.weather.update(dt, this.heli.group.position, isCockpit, state.speedKmh, this.audio);
      this.heli.update(dt, time, state, this.weather.wiperAngle, this.world);
      this.world.update(dt, time, this.heli.group.position, this.weather.windDir);

      this.audio.update(dt, {
        n1: state.n1, nr: state.nr, torque: state.trq,
        rainIntensity: this.weather.rainIntensity,
        insideCockpit: isCockpit, doorOpen: state.doorOpen,
        headsetOn: state.headsetOn, warningActive: state.warningActive
      });

      this._updateCamera(dt, time, ctrl);

      if (this.started) {
        this.ui.updateHUD(state, this.weather, this.world, this.camMode, this._isNearHelicopter(), this.camera);
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (typeof THREE === 'undefined') {
      alert('Three.js yuklanmadi. Internet aloqasini tekshiring.');
      return;
    }
    window.H130.app = new SimulatorApp();
  });
})();
