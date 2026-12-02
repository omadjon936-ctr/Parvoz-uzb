(function () {
  window.H130 = window.H130 || {};

  class AirbusH130 {
    constructor(scene) {
      this.scene = scene;
      this.group = new THREE.Group();
      this.scene.add(this.group);

      this.doorOpen = false;
      this.doorAngle = 0;
      this.interactiveMeshes = [];

      // High-res Live Cockpit Canvas Textures (Crisp & Readable!)
      this.pfdCanvas = document.createElement('canvas');
      this.pfdCanvas.width = 640;
      this.pfdCanvas.height = 360;
      this.pfdCtx = this.pfdCanvas.getContext('2d');
      this.pfdTex = new THREE.CanvasTexture(this.pfdCanvas);

      this.vemdCanvas = document.createElement('canvas');
      this.vemdCanvas.width = 480;
      this.vemdCanvas.height = 360;
      this.vemdCtx = this.vemdCanvas.getContext('2d');
      this.vemdTex = new THREE.CanvasTexture(this.vemdCanvas);

      this.screenTimer = 0;
      this.beaconTimer = 0;

      this._buildModel();
      this._tryLoadCustomGLB();
    }

    // Automatically loads user's custom 3D model if models/h130.glb is placed in models/ folder (over http/https)
    _tryLoadCustomGLB() {
      if (typeof THREE.GLTFLoader === 'undefined') return;
      if (window.location.protocol === 'file:') return; // Avoid file:// CORS error cleanly
      const loader = new THREE.GLTFLoader();
      loader.load(
        'models/h130.glb',
        (gltf) => {
          const custom = gltf.scene;
          const box = new THREE.Box3().setFromObject(custom);
          const size = new THREE.Vector3();
          box.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 10.6 / maxDim;
          custom.scale.setScalar(scale);
          // Align bottom to skids y = 0
          const box2 = new THREE.Box3().setFromObject(custom);
          custom.position.y -= box2.min.y;
          // Hide built-in exterior airframe while keeping lights & pilot eye reference
          this.exteriorGroup.visible = false;
          this.group.add(custom);
          console.log('Custom models/h130.glb loaded successfully!');
        },
        undefined,
        () => {
          // No custom GLB present — use built-in Airbus H130 cleanly
        }
      );
    }

    _makeRegistrationTexture() {
      const cv = document.createElement('canvas');
      cv.width = 512; cv.height = 128;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#dde6f0'; ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = '#0077d4'; ctx.fillRect(0, 12, 512, 18);
      ctx.fillStyle = '#14b866'; ctx.fillRect(0, 32, 512, 14);
      ctx.fillStyle = '#182433'; ctx.font = 'bold 54px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('UK 13007', 256, 102);
      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 4;
      return tex;
    }

    _makeTailFinTexture() {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#0077d4'; ctx.fillRect(0, 0, 256, 155);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 155, 256, 20);
      ctx.fillStyle = '#14b866'; ctx.fillRect(0, 175, 256, 32);
      ctx.fillStyle = '#dde6f0'; ctx.fillRect(0, 207, 256, 49);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(128, 78, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#065f46'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(128, 78, 22, 0.3, Math.PI * 1.7); ctx.stroke();
      return new THREE.CanvasTexture(cv);
    }

    _buildModel() {
      const matBody = new THREE.MeshStandardMaterial({ color: 0xe8eef5, roughness: 0.24, metalness: 0.22 });
      const matBlue = new THREE.MeshStandardMaterial({ color: 0x0074d9, roughness: 0.28, metalness: 0.22 });
      const matGreen = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.32, metalness: 0.18 });
      const matDark = new THREE.MeshStandardMaterial({ color: 0x1c2533, roughness: 0.55, metalness: 0.45 });
      const matMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.78 });
      const matInterior = new THREE.MeshStandardMaterial({ color: 0x1a222f, roughness: 0.8 });
      const matSeat = new THREE.MeshStandardMaterial({ color: 0x333c4d, roughness: 0.75 });
      const matGlass = new THREE.MeshPhysicalMaterial({
        color: 0x8ec5e8,
        transparent: true,
        opacity: 0.14,
        roughness: 0.06,
        metalness: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false
      });

      const root = new THREE.Group();
      this.group.add(root);
      this.exteriorGroup = root;

      // 1. LANDING SKIDS
      const skidMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.45, metalness: 0.65 });
      [-1.08, 1.08].forEach((sx) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.1, 10), skidMat);
        rail.rotation.x = Math.PI / 2;
        rail.position.set(sx, 0.06, -0.35);
        rail.castShadow = true;
        root.add(rail);

        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.68, 10), skidMat);
        tip.rotation.x = Math.PI / 2 - 0.52;
        tip.position.set(sx, 0.22, -2.65);
        root.add(tip);

        const step = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 1.15), matMetal);
        step.position.set(sx + (sx < 0 ? -0.06 : 0.06), 0.38, -0.95);
        root.add(step);

        [-1.15, 0.65].forEach((sz) => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.92, 8), skidMat);
          strut.position.set(sx * 0.84, 0.44, sz);
          strut.rotation.z = sx < 0 ? -0.36 : 0.36;
          root.add(strut);
        });
      });

      // 2. LOWER BELLY & FUSELAGE
      const belly = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.32, 3.65), matBody);
      belly.position.set(0, 0.76, -0.65);
      belly.castShadow = true;
      root.add(belly);

      const noseLow = new THREE.Mesh(new THREE.SphereGeometry(0.98, 18, 12, 0, Math.PI * 2, Math.PI * 0.54, Math.PI * 0.46), matBody);
      noseLow.scale.set(1.0, 0.58, 1.48);
      noseLow.position.set(0, 1.05, -2.05);
      root.add(noseLow);

      [-0.99, 0.99].forEach((sx) => {
        const sB = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 3.3), matBlue);
        sB.position.set(sx, 0.84, -0.5);
        root.add(sB);
        const sG = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 3.1), matGreen);
        sG.position.set(sx, 0.68, -0.45);
        root.add(sG);
      });

      const rearCabin = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.42, 1.65), matBody);
      rearCabin.position.set(0, 1.62, 0.75);
      rearCabin.castShadow = true;
      root.add(rearCabin);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.18, 3.05), matBody);
      roof.position.set(0, 2.38, -0.42);
      roof.castShadow = true;
      root.add(roof);

      const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 2.55), matBody);
      cowl.position.set(0, 2.68, 0.35);
      cowl.castShadow = true;
      root.add(cowl);

      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.45), matDark);
      intake.position.set(0, 2.66, -0.98);
      root.add(intake);

      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.95, 12), matDark);
      exhaust.rotation.x = Math.PI / 2 - 0.12;
      exhaust.position.set(0, 2.64, 1.92);
      root.add(exhaust);

      // 3. WIDE PANORAMIC WINDSHIELD (Thin side pillars, crystal-clear open view!)
      [-0.93, 0.93].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.55, 8), matDark);
        pillar.position.set(px, 1.72, -2.18);
        pillar.rotation.x = -0.52;
        root.add(pillar);
      });

      const frontGlass = new THREE.Mesh(
        new THREE.SphereGeometry(1.06, 20, 14, 0, Math.PI, 0.2, Math.PI * 0.48),
        matGlass
      );
      frontGlass.scale.set(0.95, 1.05, 1.38);
      frontGlass.rotation.y = Math.PI;
      frontGlass.position.set(0, 1.24, -1.86);
      root.add(frontGlass);

      // 3D Physical Windshield Wiper (Low parked so it doesn't obstruct horizon!)
      this.wiperPivot = new THREE.Group();
      this.wiperPivot.position.set(0, 1.12, -3.14);
      this.wiperPivot.rotation.x = 0.56;
      const wiperArm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.62, 0.02), matDark);
      wiperArm.position.set(0, 0.31, 0);
      this.wiperPivot.add(wiperArm);
      root.add(this.wiperPivot);

      // 4. INTERACTIVE HINGED DOORS
      this.leftDoorPivot = this._buildDoor(-0.97, true, matBody, matBlue, matGreen, matDark, matGlass);
      root.add(this.leftDoorPivot);
      this.rightDoorPivot = this._buildDoor(0.97, false, matBody, matBlue, matGreen, matDark, matGlass);
      root.add(this.rightDoorPivot);

      // 5. SLEEK LOW-PROFILE COCKPIT & LARGE READABLE GLASS DISPLAYS
      const floor = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.06, 2.55), matInterior);
      floor.position.set(0, 0.94, -0.95);
      root.add(floor);

      // Sleek low dashboard (sits cleanly at bottom of pilot FOV, NEVER blocking the sky/city!)
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.34, 0.52), matInterior);
      dash.position.set(0, 1.16, -2.06);
      dash.rotation.x = 0.25;
      root.add(dash);

      const glareShield = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.045, 0.58), matDark);
      glareShield.position.set(0, 1.35, -2.06);
      root.add(glareShield);

      // Center Console
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 1.15), matDark);
      consoleBox.position.set(0, 1.07, -1.52);
      root.add(consoleBox);

      // BIG CRISP Garmin G500H PFD + Samarkand GPS Screen (Directly in front of Pilot!)
      const pfdMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.34),
        new THREE.MeshBasicMaterial({ map: this.pfdTex })
      );
      pfdMesh.position.set(-0.40, 1.24, -1.78);
      pfdMesh.rotation.x = -0.35;
      root.add(pfdMesh);

      // BIG CRISP VEMD Engine & Systems Screen (Center-Right)
      const vemdMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.34),
        new THREE.MeshBasicMaterial({ map: this.vemdTex })
      );
      vemdMesh.position.set(0.24, 1.24, -1.78);
      vemdMesh.rotation.x = -0.35;
      root.add(vemdMesh);

      // Clickable Console Switch Plate
      const swPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.04, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0c4a6e, emissiveIntensity: 0.45 })
      );
      swPlate.position.set(0, 1.22, -1.32);
      swPlate.userData = { interact: 'console' };
      this.interactiveMeshes.push(swPlate);
      root.add(swPlate);

      // Seats
      this.pilotSeatGroup = this._buildSeat(root, -0.44, 0.98, -1.08, matSeat, true);
      this._buildSeat(root, 0.44, 0.98, -1.08, matSeat, false);
      [-0.55, 0, 0.55].forEach((px) => this._buildSeat(root, px, 0.98, -0.18, matSeat, false));

      // Low realistic Cyclic stick (NEVER blocks windshield!)
      this.cyclicPivot = new THREE.Group();
      this.cyclicPivot.position.set(-0.44, 0.96, -1.42);
      const cycShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 8), matDark);
      cycShaft.position.y = 0.12;
      this.cyclicPivot.add(cycShaft);
      const cycGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.10, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      cycGrip.position.set(0, 0.25, 0.01);
      this.cyclicPivot.add(cycGrip);
      root.add(this.cyclicPivot);

      this.collectivePivot = new THREE.Group();
      this.collectivePivot.position.set(-0.78, 1.02, -1.08);
      const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.48, 8), matDark);
      colShaft.rotation.x = Math.PI / 2 - 0.35;
      colShaft.position.set(0, 0.06, -0.22);
      this.collectivePivot.add(colShaft);
      root.add(this.collectivePivot);

      // 6. TAIL BOOM & FENESTRON
      const boom = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.48, 4.45, 14),
        new THREE.MeshStandardMaterial({ map: this._makeRegistrationTexture(), roughness: 0.28, metalness: 0.2 })
      );
      boom.rotation.x = Math.PI / 2;
      boom.position.set(0, 1.65, 3.42);
      boom.castShadow = true;
      root.add(boom);

      const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.42), matBody);
      hStab.position.set(0, 1.68, 4.45);
      root.add(hStab);
      [-1.08, 1.08].forEach((ex) => {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.44), matBlue);
        ep.position.set(ex, 1.68, 4.45);
        root.add(ep);
      });

      const fenGroup = new THREE.Group();
      fenGroup.position.set(0, 1.72, 5.75);
      root.add(fenGroup);

      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.14, 12, 24), matBody);
      shroud.rotation.y = Math.PI / 2;
      fenGroup.add(shroud);

      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.25, 0.78),
        new THREE.MeshStandardMaterial({ map: this._makeTailFinTexture(), roughness: 0.3 })
      );
      fin.position.set(0, 1.05, 0.16);
      fin.rotation.x = -0.22;
      fenGroup.add(fin);

      const lowFin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.45), matBody);
      lowFin.position.set(0, -0.68, -0.05);
      fenGroup.add(lowFin);

      this.tailRotor = new THREE.Group();
      const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.18, 12), matDark);
      fanHub.rotation.z = Math.PI / 2;
      this.tailRotor.add(fanHub);
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.08), matDark);
        b.position.set(0, Math.cos(ang) * 0.26, Math.sin(ang) * 0.26);
        b.rotation.x = -ang;
        this.tailRotor.add(b);
      }
      fenGroup.add(this.tailRotor);

      // 7. 3-BLADE STARFLEX MAIN ROTOR
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.62, 12), matMetal);
      mast.position.set(0, 3.12, -0.15);
      root.add(mast);

      this.mainRotor = new THREE.Group();
      this.mainRotor.position.set(0, 3.44, -0.15);
      root.add(this.mainRotor);

      this.mainRotor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.18, 14), matDark));
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.4, metalness: 0.35 });
      const tipMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
      for (let i = 0; i < 3; i++) {
        const holder = new THREE.Group();
        holder.rotation.y = (i / 3) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 5.1), bladeMat);
        blade.position.set(0, 0, 2.75);
        blade.castShadow = true;
        holder.add(blade);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.037, 0.34), tipMat);
        tip.position.set(0, 0, 5.15);
        holder.add(tip);
        this.mainRotor.add(holder);
      }

      this.rotorBlurMat = new THREE.MeshBasicMaterial({
        color: 0x1e293b, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
      });
      const blurDisc = new THREE.Mesh(new THREE.RingGeometry(0.5, 5.32, 42), this.rotorBlurMat);
      blurDisc.rotation.x = -Math.PI / 2;
      blurDisc.position.y = -0.02;
      this.mainRotor.add(blurDisc);

      // 8. LIGHTS
      this.beaconMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });
      const beaconBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), this.beaconMat);
      beaconBulb.position.set(0, 3.46, 5.95);
      root.add(beaconBulb);

      this.cabinLight = new THREE.PointLight(0x93c5fd, 0, 4.5);
      this.cabinLight.position.set(0, 2.15, -1.2);
      root.add(this.cabinLight);

      this.landingLight = new THREE.SpotLight(0xfff6d6, 0, 320, Math.PI / 5, 0.45, 1.1);
      this.landingLight.position.set(0, 0.72, -2.55);
      this.landingTarget = new THREE.Object3D();
      this.landingTarget.position.set(0, -18, -46);
      root.add(this.landingTarget);
      this.landingLight.target = this.landingTarget;
      root.add(this.landingLight);
    }

    _buildDoor(xPos, isPilotSide, matBody, matBlue, matGreen, matDark, matGlass) {
      const pivot = new THREE.Group();
      pivot.position.set(xPos, 1.48, -1.78);
      const dir = isPilotSide ? -1 : 1;
      const doorGroup = new THREE.Group();
      doorGroup.position.set(0, 0, 0.62);

      const lowPanel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.66, 1.24), matBody);
      lowPanel.position.set(0, -0.34, 0);
      lowPanel.userData = { interact: 'door' };
      this.interactiveMeshes.push(lowPanel);
      doorGroup.add(lowPanel);

      const dB = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.16, 1.2), matBlue);
      dB.position.set(0, -0.38, 0);
      doorGroup.add(dB);
      const dG = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 1.2), matGreen);
      dG.position.set(0, -0.52, 0);
      doorGroup.add(dG);

      const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.76, 1.12), matGlass);
      winGlass.position.set(0, 0.36, 0);
      winGlass.userData = { interact: 'door' };
      this.interactiveMeshes.push(winGlass);
      doorGroup.add(winGlass);

      const topFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 1.24), matDark);
      topFrame.position.set(0, 0.76, 0);
      doorGroup.add(topFrame);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.22), matDark);
      handle.position.set(dir * 0.05, -0.14, 0.36);
      handle.userData = { interact: 'door' };
      this.interactiveMeshes.push(handle);
      doorGroup.add(handle);

      pivot.add(doorGroup);
      return pivot;
    }

    _buildSeat(parent, x, y, z, matSeat, isPilot) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.48), matSeat);
      cushion.position.y = 0.08;
      if (isPilot) {
        cushion.userData = { interact: 'seat' };
        this.interactiveMeshes.push(cushion);
      }
      g.add(cushion);

      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.1), matSeat);
      back.position.set(0, 0.42, 0.22);
      back.rotation.x = -0.14;
      if (isPilot) {
        back.userData = { interact: 'seat' };
        this.interactiveMeshes.push(back);
      }
      g.add(back);
      parent.add(g);
      return g;
    }

    setCockpitView(isCockpit) {
      if (this.pilotSeatGroup) this.pilotSeatGroup.visible = !isCockpit;
    }

    toggleDoor() { this.doorOpen = !this.doorOpen; return this.doorOpen; }
    setDoorOpen(open) { this.doorOpen = !!open; }

    // Positioned high & cleanly above the low glareshield for a wide panoramic cockpit view!
    getPilotEyeWorldPos() {
      return this.group.localToWorld(new THREE.Vector3(-0.42, 1.78, -1.24));
    }

    getOutsideDoorWorldPos() {
      return this.group.localToWorld(new THREE.Vector3(-2.45, 0, -1.1));
    }

    update(dt, time, state, wiperAngle, world) {
      const targetDoor = this.doorOpen ? 1.28 : 0;
      this.doorAngle += (targetDoor - this.doorAngle) * Math.min(1, dt * 6.5);
      this.leftDoorPivot.rotation.y = -this.doorAngle;

      const nrFrac = state.nr / 100;
      this.mainRotor.rotation.y -= dt * (nrFrac * 24.0);
      this.tailRotor.rotation.x += dt * (nrFrac * 55.0);
      this.rotorBlurMat.opacity = nrFrac > 0.35 ? Math.min(0.42, (nrFrac - 0.35) * 0.65) : 0;

      if (this.wiperPivot) this.wiperPivot.rotation.z = -wiperAngle * 0.85;

      this.cyclicPivot.rotation.x = -(state.pitchInput || 0) * 0.22;
      this.cyclicPivot.rotation.z = -(state.rollInput || 0) * 0.22;
      this.collectivePivot.rotation.x = (state.collective || 0) * 0.38;

      if (state.battery) {
        this.beaconTimer += dt;
        const flash = (this.beaconTimer % 1.1) < 0.18;
        this.beaconMat.color.setHex(flash ? 0xff2222 : 0x550808);
      } else {
        this.beaconMat.color.setHex(0x3a0a0a);
      }

      this.cabinLight.intensity = state.battery && state.avionics ? 0.9 : 0;
      this.landingLight.intensity = state.battery && state.landingLight ? 5.2 : 0;

      this.screenTimer += dt;
      if (this.screenTimer > 0.066) {
        this.screenTimer = 0;
        this.updateCockpitScreens(state, world);
      }
    }

    updateCockpitScreens(state, world) {
      const power = state.battery && state.avionics;
      const pctx = this.pfdCtx;
      const pw = this.pfdCanvas.width;
      const ph = this.pfdCanvas.height;

      if (!power) {
        pctx.fillStyle = '#070b10';
        pctx.fillRect(0, 0, pw, ph);
        pctx.fillStyle = '#334155';
        pctx.font = 'bold 26px monospace';
        pctx.textAlign = 'center';
        pctx.fillText('GARMIN G500H — START BOSING (X)', pw / 2, ph / 2);
      } else {
        // Left: Crisp Artificial Horizon
        pctx.save();
        pctx.beginPath(); pctx.rect(0, 0, 320, ph); pctx.clip();
        pctx.translate(160, 180);
        pctx.rotate(-(state.roll || 0));
        const pitchPx = (state.pitch || 0) * 200;
        pctx.fillStyle = '#0c7cd5'; pctx.fillRect(-320, -320 + pitchPx, 640, 320);
        pctx.fillStyle = '#6e4a27'; pctx.fillRect(-320, pitchPx, 640, 320);
        pctx.strokeStyle = '#ffffff'; pctx.lineWidth = 4;
        pctx.beginPath(); pctx.moveTo(-220, pitchPx); pctx.lineTo(220, pitchPx); pctx.stroke();
        pctx.restore();

        // Center chevron
        pctx.strokeStyle = '#facc15'; pctx.lineWidth = 5;
        pctx.beginPath();
        pctx.moveTo(120, 180); pctx.lineTo(146, 180); pctx.lineTo(160, 194); pctx.lineTo(174, 180); pctx.lineTo(200, 180);
        pctx.stroke();

        // Large Speed & Alt Readouts
        pctx.fillStyle = 'rgba(6, 14, 24, 0.88)';
        pctx.fillRect(8, 152, 82, 54);
        pctx.fillRect(230, 152, 82, 54);
        pctx.fillStyle = '#38bdf8'; pctx.font = 'bold 28px monospace'; pctx.textAlign = 'center';
        pctx.fillText(Math.round(state.speedKmh || 0), 49, 188);
        pctx.fillStyle = '#4ade80';
        pctx.fillText(Math.round(state.altAgl || 0) + 'm', 271, 188);

        // Heading top box
        pctx.fillStyle = 'rgba(6, 14, 24, 0.9)';
        pctx.fillRect(112, 10, 96, 36);
        pctx.fillStyle = '#ffffff'; pctx.font = 'bold 24px monospace';
        pctx.fillText(String(Math.round(state.heading || 0)).padStart(3, '0') + '°', 160, 36);

        // Right: Samarkand Moving GPS
        pctx.fillStyle = '#071422'; pctx.fillRect(322, 0, 318, ph);
        const cx = 481, cy = 195, sc = 0.022;
        pctx.strokeStyle = 'rgba(56, 189, 248, 0.25)'; pctx.lineWidth = 1.5;
        [52, 108].forEach((r) => { pctx.beginPath(); pctx.arc(cx, cy, r, 0, Math.PI * 2); pctx.stroke(); });

        if (world) {
          const hx = this.group.position.x, hz = this.group.position.z;
          if (world.activeDestination) {
            const d = world.activeDestination;
            pctx.strokeStyle = '#ec4899'; pctx.lineWidth = 4;
            pctx.beginPath(); pctx.moveTo(cx, cy); pctx.lineTo(cx + (d.x - hx) * sc, cy + (d.z - hz) * sc); pctx.stroke();
          }
          if (world.activeDestination) {
            const d = world.activeDestination;
            const px = cx + (d.x - hx) * sc, py = cy + (d.z - hz) * sc;
            pctx.fillStyle = '#22c55e';
            pctx.beginPath(); pctx.arc(px, py, 7, 0, Math.PI * 2); pctx.fill();
            pctx.fillStyle = '#f8fafc'; pctx.font = 'bold 14px sans-serif'; pctx.textAlign = 'left';
            pctx.fillText('MANZIL', px + 9, py + 5);
          }
        }

        pctx.save(); pctx.translate(cx, cy); pctx.rotate((state.heading || 0) * Math.PI / 180);
        pctx.fillStyle = '#38bdf8';
        pctx.beginPath(); pctx.moveTo(0, -12); pctx.lineTo(8, 10); pctx.lineTo(0, 5); pctx.lineTo(-8, 10); pctx.closePath(); pctx.fill();
        pctx.restore();

        pctx.fillStyle = '#38bdf8'; pctx.font = 'bold 16px monospace'; pctx.textAlign = 'left';
        pctx.fillText('OZBEKISTON GPS', 336, 30);
      }
      this.pfdTex.needsUpdate = true;

      // VEMD Screen
      const vctx = this.vemdCtx;
      const vw = this.vemdCanvas.width, vh = this.vemdCanvas.height;
      if (!power) {
        vctx.fillStyle = '#070b10'; vctx.fillRect(0, 0, vw, vh);
        vctx.fillStyle = '#334155'; vctx.font = 'bold 26px monospace'; vctx.textAlign = 'center';
        vctx.fillText('VEMD — OFF', vw / 2, vh / 2);
      } else {
        vctx.fillStyle = '#06101c'; vctx.fillRect(0, 0, vw, vh);
        vctx.fillStyle = '#38bdf8'; vctx.font = 'bold 20px monospace'; vctx.textAlign = 'left';
        vctx.fillText('H130 VEMD', 18, 34);
        vctx.fillStyle = state.engineOn ? '#22c55e' : '#f59e0b'; vctx.textAlign = 'right';
        vctx.fillText(state.engineOn ? 'FLIGHT OK' : 'STANDBY', vw - 18, 34);

        const gauges = [
          { label: 'NR PARRAK', val: Math.round(state.nr) + '%', frac: state.nr / 100, col: '#38bdf8' },
          { label: 'N1 TURBINA', val: Math.round(state.n1) + '%', frac: state.n1 / 100, col: '#22c55e' },
          { label: 'QUVVAT TRQ', val: Math.round(state.trq) + '%', frac: state.trq / 100, col: '#f59e0b' },
          { label: 'YOQILG‘I', val: Math.round(state.fuel) + '%', frac: state.fuel / 100, col: '#60a5fa' }
        ];
        gauges.forEach((g, idx) => {
          const y = 78 + idx * 62;
          vctx.fillStyle = '#94a3b8'; vctx.font = 'bold 17px monospace'; vctx.textAlign = 'left';
          vctx.fillText(g.label, 18, y);
          vctx.fillStyle = '#ffffff'; vctx.textAlign = 'right';
          vctx.fillText(g.val, vw - 18, y);
          vctx.fillStyle = '#1e293b'; vctx.fillRect(18, y + 10, vw - 36, 18);
          vctx.fillStyle = g.col; vctx.fillRect(18, y + 10, Math.max(0, Math.min(1, g.frac)) * (vw - 36), 18);
        });
      }
      this.vemdTex.needsUpdate = true;
    }
  }

  window.H130.AirbusH130 = AirbusH130;
})();
