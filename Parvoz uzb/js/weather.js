(function () {
  window.H130 = window.H130 || {};

  class WeatherSystem {
    constructor(scene) {
      this.scene = scene;
      this.weather = 'clear';
      this.timeOfDay = 'day';
      this.rainIntensity = 0;
      this.windSpeed = 4;
      this.windDir = 0.6;
      this.lightningTimer = 7;

      // Wiper state (0 = off, 1 = low, 2 = high)
      this.wiperMode = 0;
      this.wiperPhase = 0;
      this.wiperDir = 1;
      this.wiperAngle = -0.85;

      this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x6b604e, 0.92);
      this.scene.add(this.hemiLight);

      this.sunLight = new THREE.DirectionalLight(0xfff9eb, 1.32);
      this.sunLight.position.set(500, 750, 350);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.width = 2048;
      this.sunLight.shadow.mapSize.height = 2048;
      this.sunLight.shadow.camera.near = 20;
      this.sunLight.shadow.camera.far = 1800;
      const d = 160;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.scene.add(this.sunLight);
      this.scene.add(this.sunLight.target);

      // Sun & Stars
      this.sunMesh = new THREE.Mesh(
        new THREE.SphereGeometry(55, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfff5c0, fog: false })
      );
      this.scene.add(this.sunMesh);

      this.stars = this._createStars();
      this.scene.add(this.stars);

      this.clouds = this._createClouds();
      this.scene.add(this.clouds);

      this.rainCount = 1500;
      this.rainPoints = this._createRainParticles(this.rainCount);
      this.scene.add(this.rainPoints);

      this.wsCanvas = document.getElementById('windshield-canvas');
      this.wsCtx = this.wsCanvas ? this.wsCanvas.getContext('2d') : null;
      this.droplets = [];
      this.maxDroplets = 150;
      this.resizeWindshield();

      this.lightningEl = document.getElementById('lightning-flash');
      this.applyEnvironment();
    }

    _createStars() {
      const count = 800;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(0.12 + Math.random() * 0.88);
        const r = 4600;
        pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.cos(phi);
        pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color: 0xe2f0ff, size: 6.0, transparent: true, opacity: 0, fog: false });
      return new THREE.Points(geo, mat);
    }

    _createClouds() {
      const group = new THREE.Group();
      this.cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 });
      for (let i = 0; i < 36; i++) {
        const c = new THREE.Group();
        const puffs = 3 + (i % 3);
        for (let p = 0; p < puffs; p++) {
          const r = 45 + ((i * 19 + p * 23) % 45);
          const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), this.cloudMat);
          m.position.set((p - 1.2) * 44, (p % 2) * 14, ((p * 17) % 30) - 15);
          m.scale.set(1.6, 0.45, 1.2);
          c.add(m);
        }
        c.position.set(
          (Math.random() - 0.5) * 28000,
          1150 + Math.random() * 480,
          (Math.random() - 0.5) * 28000
        );
        group.add(c);
      }
      return group;
    }

    _createRainParticles(count) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 130;
        pos[i * 3 + 1] = Math.random() * 75;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 130;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xcbe8ff,
        size: 0.45,
        transparent: true,
        opacity: 0.62,
        depthWrite: false
      });
      const pts = new THREE.Points(geo, mat);
      pts.visible = false;
      pts.frustumCulled = false;
      return pts;
    }

    setQuality(q) {
      if (q === 'low') {
        this.sunLight.castShadow = false;
        this.maxDroplets = 70;
      } else if (q === 'medium') {
        this.sunLight.castShadow = true;
        this.maxDroplets = 140;
      } else {
        this.sunLight.castShadow = true;
        this.maxDroplets = 210;
      }
    }

    setWeather(w) {
      this.weather = w;
      if (w === 'clear') { this.rainIntensity = 0; this.windSpeed = 4; }
      else if (w === 'fog') { this.rainIntensity = 0; this.windSpeed = 8; }
      else if (w === 'rain') { this.rainIntensity = 0.68; this.windSpeed = 16; }
      else if (w === 'storm') { this.rainIntensity = 1.0; this.windSpeed = 28; }
      this.applyEnvironment();
    }

    setTimeOfDay(tod) {
      this.timeOfDay = tod;
      this.applyEnvironment();
    }

    applyEnvironment() {
      let skyHex = 0x6cb4ee;
      let fogHex = 0xb5d6f0;
      let fogDensity = 0.000055;
      let sunIntensity = 1.32;
      let hemiIntensity = 0.92;
      let sunColor = 0xfff8e7;
      let sunPos = new THREE.Vector3(1000, 1400, 750);
      let starOpacity = 0;

      if (this.timeOfDay === 'sunset') {
        skyHex = 0xd9805b;
        fogHex = 0xd49474;
        sunColor = 0xffa666;
        sunIntensity = 1.08;
        hemiIntensity = 0.58;
        sunPos.set(-1600, 320, -1000);
        starOpacity = 0.14;
      } else if (this.timeOfDay === 'night') {
        skyHex = 0x06101f;
        fogHex = 0x0a1628;
        sunColor = 0x8bb4e8;
        sunIntensity = 0.52;
        hemiIntensity = 0.48;
        sunPos.set(-900, 1100, 700);
        starOpacity = 0.9;
      }

      if (this.weather === 'fog') {
        fogDensity = 0.0018;
        skyHex = this.timeOfDay === 'night' ? 0x0c1724 : 0xa5b8c8;
        fogHex = skyHex;
        sunIntensity *= 0.58;
      } else if (this.weather === 'rain') {
        fogDensity = 0.00085;
        skyHex = this.timeOfDay === 'night' ? 0x050c17 : 0x52677c;
        fogHex = skyHex;
        sunIntensity *= 0.48;
      } else if (this.weather === 'storm') {
        fogDensity = 0.0012;
        skyHex = this.timeOfDay === 'night' ? 0x03070e : 0x313f4f;
        fogHex = skyHex;
        sunIntensity *= 0.32;
      }

      this.scene.background = new THREE.Color(skyHex);
      if (this.weather === 'clear') {
        // Crystal-clear long-distance horizon: ZERO haze up to 18 km, smooth sky blend up to 68 km!
        this.scene.fog = new THREE.Fog(fogHex, 18000, 68000);
      } else if (this.weather === 'rain') {
        this.scene.fog = new THREE.Fog(fogHex, 4500, 26000);
      } else if (this.weather === 'storm') {
        this.scene.fog = new THREE.Fog(fogHex, 2500, 16000);
      } else {
        this.scene.fog = new THREE.FogExp2(fogHex, 0.0009);
      }
      this.sunLight.color.setHex(sunColor);
      this.sunLight.intensity = sunIntensity;
      this.hemiLight.intensity = hemiIntensity;
      this.sunOffset = sunPos;
      this.sunMesh.visible = this.timeOfDay !== 'night' && this.weather === 'clear';
      this.stars.material.opacity = this.weather === 'clear' ? starOpacity : 0;

      if (this.cloudMat) {
        if (this.weather === 'storm') this.cloudMat.color.setHex(0x3a4654);
        else if (this.weather === 'rain') this.cloudMat.color.setHex(0x6c7c8c);
        else if (this.timeOfDay === 'night') this.cloudMat.color.setHex(0x162438);
        else if (this.timeOfDay === 'sunset') this.cloudMat.color.setHex(0xffd0b3);
        else this.cloudMat.color.setHex(0xffffff);
      }

      this.rainPoints.visible = this.rainIntensity > 0.05;
    }

    resizeWindshield() {
      if (!this.wsCanvas) return;
      this.wsCanvas.width = window.innerWidth;
      this.wsCanvas.height = window.innerHeight;
    }

    update(dt, heliPos, isCockpitView, airspeedKmh, audio) {
      if (this.sunOffset) {
        this.sunLight.position.set(
          heliPos.x + this.sunOffset.x * 0.25,
          heliPos.y + this.sunOffset.y * 0.25,
          heliPos.z + this.sunOffset.z * 0.25
        );
        this.sunLight.target.position.copy(heliPos);
        this.sunMesh.position.set(
          heliPos.x + this.sunOffset.x * 1.8,
          this.sunOffset.y * 1.4,
          heliPos.z + this.sunOffset.z * 1.8
        );
      }

      this.clouds.position.set(heliPos.x, 0, heliPos.z);

      if (this.rainIntensity > 0.05) {
        const pos = this.rainPoints.geometry.attributes.position.array;
        const speedY = 40 + this.rainIntensity * 25;
        this.rainPoints.position.set(heliPos.x, heliPos.y - 10, heliPos.z);
        for (let i = 0; i < this.rainCount; i++) {
          let y = pos[i * 3 + 1] - speedY * dt;
          if (y < -15) {
            y = 60;
            pos[i * 3] = (Math.random() - 0.5) * 130;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 130;
          }
          pos[i * 3 + 1] = y;
        }
        this.rainPoints.geometry.attributes.position.needsUpdate = true;
      }

      if (this.weather === 'storm') {
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningTimer = 6 + Math.random() * 9;
          if (this.lightningEl) {
            this.lightningEl.style.background = 'rgba(215, 236, 255, 0.52)';
            setTimeout(() => { this.lightningEl.style.background = 'rgba(215, 236, 255, 0)'; }, 90);
            setTimeout(() => { this.lightningEl.style.background = 'rgba(215, 236, 255, 0.28)'; }, 170);
            setTimeout(() => { this.lightningEl.style.background = 'rgba(215, 236, 255, 0)'; }, 260);
          }
          if (audio) audio.playThunder();
        }
      }

      if (this.wiperMode > 0) {
        const speed = this.wiperMode === 1 ? 1.55 : 2.9;
        this.wiperPhase += this.wiperDir * speed * dt;
        if (this.wiperPhase >= 1) {
          this.wiperPhase = 1; this.wiperDir = -1;
          if (isCockpitView && audio) audio.playWiperSwish();
        } else if (this.wiperPhase <= 0) {
          this.wiperPhase = 0; this.wiperDir = 1;
          if (isCockpitView && audio) audio.playWiperSwish();
        }
      } else if (this.wiperPhase > 0.01) {
        this.wiperPhase = Math.max(0, this.wiperPhase - 1.8 * dt);
        this.wiperDir = 1;
      }

      const eased = 0.5 - 0.5 * Math.cos(this.wiperPhase * Math.PI);
      this.wiperAngle = -0.85 + eased * 1.7;

      this._renderWindshield(dt, isCockpitView, airspeedKmh);
    }

    _renderWindshield(dt, isCockpitView, airspeedKmh) {
      if (!this.wsCtx || !this.wsCanvas) return;
      const ctx = this.wsCtx;
      const w = this.wsCanvas.width;
      const h = this.wsCanvas.height;
      ctx.clearRect(0, 0, w, h);
      if (!isCockpitView) return;

      if (this.rainIntensity > 0.05 && this.droplets.length < this.maxDroplets) {
        const spawnCount = Math.ceil(this.rainIntensity * 4);
        for (let i = 0; i < spawnCount; i++) {
          if (this.droplets.length >= this.maxDroplets) break;
          this.droplets.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.88,
            r: 2.2 + Math.random() * 5.0,
            vy: 14 + Math.random() * 34,
            vx: (Math.random() - 0.5) * 10,
            alpha: 0.35 + Math.random() * 0.4
          });
        }
      }

      const pivotX = w * 0.5;
      const pivotY = h * 0.94;
      const bladeLen = Math.min(w * 0.46, h * 0.76);
      const sweepAngle = -Math.PI / 2 + this.wiperAngle * 1.15;
      const speedPush = Math.min(1.5, airspeedKmh / 140);

      for (let i = this.droplets.length - 1; i >= 0; i--) {
        const d = this.droplets[i];
        d.y += (d.vy + speedPush * 85) * dt;
        d.x += d.vx * dt;
        if (this.rainIntensity < 0.05) d.alpha -= dt * 0.16;

        if (this.wiperMode > 0 || this.wiperPhase > 0.02) {
          const dx = d.x - pivotX;
          const dy = d.y - pivotY;
          const dist = Math.hypot(dx, dy);
          if (dist < bladeLen && dist > bladeLen * 0.14) {
            const ang = Math.atan2(dy, dx);
            if (Math.abs(ang - sweepAngle) < 0.15) {
              this.droplets.splice(i, 1);
              continue;
            }
          }
        }

        if (d.y > h + 20 || d.alpha <= 0.02) {
          this.droplets.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.fillStyle = 'rgba(205, 232, 255, ' + (d.alpha * 0.42).toFixed(2) + ')';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r * 0.72, d.r * (1.2 + speedPush * 0.85), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (d.alpha * 0.82).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(d.x - d.r * 0.2, d.y - d.r * 0.24, d.r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (this.rainIntensity > 0.05 && this.wiperMode === 0) {
        ctx.fillStyle = 'rgba(180, 212, 238, ' + (this.rainIntensity * 0.08).toFixed(2) + ')';
        ctx.fillRect(0, 0, w, h);
      }

      if (this.wiperMode > 0 || this.wiperPhase > 0.02) {
        const endX = pivotX + Math.cos(sweepAngle) * bladeLen;
        const endY = pivotY + Math.sin(sweepAngle) * bladeLen;
        const midX = pivotX + Math.cos(sweepAngle) * (bladeLen * 0.22);
        const midY = pivotY + Math.sin(sweepAngle) * (bladeLen * 0.22);
        ctx.save();
        ctx.strokeStyle = 'rgba(15, 22, 32, 0.9)';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(65, 82, 102, 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(midX, midY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  window.H130.WeatherSystem = WeatherSystem;
})();
