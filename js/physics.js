(function () {
  window.H130 = window.H130 || {};

  // Ultra-Smooth Level Flight Physics + Destination Autopilot for Airbus H130
  class FlightPhysics {
    constructor(helicopter, world) {
      this.heli = helicopter;
      this.world = world;

      this.state = {
        battery: false,
        avionics: false,
        engineOn: false,
        landingLight: false,
        headsetOn: false,
        autoHover: true,      // Smooth level stabilization ON by default
        autopilot: false,     // Fly directly to map destination
        hoverHold: false,     // Mid-air sightseeing stop
        speedMult: 1,         // 1x, 2x, 4x long-distance cruise
        doorOpen: false,
        insideCockpit: false,

        n1: 0,
        nr: 0,
        trq: 0,
        fuel: 100,

        collective: 0,
        pitchInput: 0,
        rollInput: 0,
        yawInput: 0,

        pitch: 0,
        roll: 0,
        yaw: Math.PI,         // Face South toward Registan from Samarkand Airport
        heading: 180,
        speedKmh: 0,
        altAgl: 0,
        altMsl: 680,          // Samarkand real elevation ~680m MSL
        vsi: 0,
        onGround: true,
        warningActive: false,
        warningText: ''
      };

      this.velocity = new THREE.Vector3(0, 0, 0);
      this.wasAirborne = false;
      this.maxAltReached = 0;
      this.readyAnnounced = false;
      this.arrivalAnnounced = false;

      this.resetToAirport();
    }

    resetToAirport() {
      this.heli.group.position.set(0, 0, 0);
      this.velocity.set(0, 0, 0);
      this.state.pitch = 0;
      this.state.roll = 0;
      this.state.yaw = 0;
      this.state.heading = 0;
      this.state.onGround = true;
      this.state.autopilot = false;
      this.wasAirborne = false;
      this.maxAltReached = 0;
      this.heli.group.rotation.order = 'YXZ';
      this.heli.group.rotation.set(0, this.state.yaw, 0);
      this.heli.group.updateMatrixWorld(true);
    }

    startEngine() {
      const s = this.state;
      s.battery = true;
      s.avionics = true;
      s.engineOn = true;
      this.readyAnnounced = false;
    }

    stopEngine() {
      const s = this.state;
      s.engineOn = false;
      s.autopilot = false;
      this.readyAnnounced = false;
    }

    update(dt, controls, weather, callbacks) {
      const s = this.state;
      s.doorOpen = this.heli.doorOpen;

      // =========================================================
      // 1. SMOOTH ENGINE & ROTOR SPOOL-UP (Ready in ~3 seconds)
      // =========================================================
      const targetN1 = s.engineOn && s.fuel > 0.2 ? 96 : 0;
      const targetNR = s.engineOn && s.fuel > 0.2 ? 100 : 0;

      const spoolSpeed = s.engineOn ? 36 : 22;
      if (s.n1 < targetN1) s.n1 = Math.min(targetN1, s.n1 + spoolSpeed * dt);
      else s.n1 = Math.max(targetN1, s.n1 - spoolSpeed * dt);

      if (s.nr < targetNR) s.nr = Math.min(targetNR, s.nr + (spoolSpeed * 0.95) * dt);
      else s.nr = Math.max(targetNR, s.nr - (spoolSpeed * 0.75) * dt);

      if (s.engineOn && s.nr >= 98 && !this.readyAnnounced) {
        this.readyAnnounced = true;
        if (callbacks && callbacks.onEngineReady) callbacks.onEngineReady();
      }

      if (s.n1 > 10) {
        s.fuel = Math.max(0, s.fuel - dt * 0.005);
      }

      // =========================================================
      // 2. SMOOTH, LEVEL FLIGHT & AUTOPILOT KINEMATICS
      // =========================================================
      const pos = this.heli.group.position;
      const canFly = s.insideCockpit && s.nr >= 70;

      // Cancel autopilot or sightseeing hoverHold if user manually flies
      const hasManualFlight = (Math.abs(controls.forward) > 0.1 || Math.abs(controls.turn) > 0.1 || Math.abs(controls.strafe) > 0.1 || controls.liftUp || controls.liftDown);
      if (s.autopilot && hasManualFlight) {
        s.autopilot = false;
        if (callbacks && callbacks.onAutopilotCancelled) callbacks.onAutopilotCancelled();
      }
      if (s.hoverHold && hasManualFlight) {
        s.hoverHold = false;
        if (callbacks && callbacks.onHoverHoldCancelled) callbacks.onHoverHoldCancelled();
      }

      let cmdFwd = 0;     // -1..1 (forward/backward)
      let cmdStrafe = 0;  // -1..1 (left/right strafe)
      let cmdTurn = 0;    // -1..1 (left/right yaw turn)
      let cmdVert = 0;    // -1..1 (climb/descend)

      if (canFly && s.hoverHold) {
        // Rock-steady mid-air sightseeing hover: zero horizontal drift, hold current altitude cleanly
        cmdFwd = 0; cmdStrafe = 0; cmdTurn = 0; cmdVert = 0;
      } else if (canFly && s.autopilot && this.world.activeDestination) {
        const dest = this.world.activeDestination;
        const dx = dest.x - pos.x;
        const dz = dest.z - pos.z;
        const dist = Math.hypot(dx, dz);

        // Desired yaw pointing straight at destination (forward is -sin(yaw), -cos(yaw))
        const desiredYaw = Math.atan2(-dx, -dz);
        let diff = desiredYaw - s.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        // Smoothly align heading
        cmdTurn = Math.max(-1, Math.min(1, -diff * 1.4));

        // Cruise altitude 135m while en-route, descend gently to 28m hover when arriving
        const targetAlt = dist > 260 ? 135 : 28;
        const altErr = targetAlt - pos.y;
        cmdVert = Math.max(-0.7, Math.min(0.85, altErr * 0.035));

        if (dist > 60) {
          // Only accelerate once roughly facing destination
          const align = Math.max(0, Math.cos(diff));
          const speedFrac = dist > 450 ? 0.88 : Math.max(0.18, dist / 450);
          cmdFwd = align * speedFrac;
          this.arrivalAnnounced = false;
        } else {
          // Arrived cleanly over destination — hold calm hover!
          cmdFwd = 0;
          if (!this.arrivalAnnounced) {
            this.arrivalAnnounced = true;
            if (callbacks && callbacks.onArrived) callbacks.onArrived(dest);
          }
        }
      } else if (canFly) {
        cmdFwd = controls.forward;
        cmdStrafe = controls.strafe;
        cmdTurn = controls.turn;
        if (controls.liftUp) cmdVert = 1;
        else if (controls.liftDown) cmdVert = -1;
      }

      s.pitchInput = cmdFwd;
      s.rollInput = cmdStrafe + cmdTurn * 0.55;
      s.yawInput = cmdTurn;
      s.collective = Math.max(0, Math.min(1, 0.5 + cmdVert * 0.45));
      s.trq = s.nr > 20 ? Math.min(98, 18 + Math.abs(cmdFwd) * 35 + Math.max(0, cmdVert) * 38) : 0;

      // Ground vs Airborne state
      if (s.onGround) {
        this.velocity.x *= Math.max(0, 1 - dt * 8);
        this.velocity.z *= Math.max(0, 1 - dt * 8);
        s.pitch += (0 - s.pitch) * Math.min(1, dt * 8);
        s.roll += (0 - s.roll) * Math.min(1, dt * 8);

        if (canFly && Math.abs(cmdTurn) > 0.05) {
          s.yaw -= cmdTurn * dt * 0.9;
        }

        if (canFly && cmdVert > 0.1) {
          s.onGround = false;
          this.velocity.y = 4.0;
          if (callbacks && callbacks.onLiftoff) callbacks.onLiftoff();
        } else {
          pos.y = 0;
          this.velocity.y = 0;
        }
      } else {
        this.wasAirborne = true;
        if (pos.y > this.maxAltReached) this.maxAltReached = pos.y;

        // Smooth heading turn
        s.yaw -= cmdTurn * dt * 1.15;

        // Target velocities in local helicopter frame (Max 225 km/h = 62.5 m/s)
        const mult = s.speedMult || 1;
        const maxFwdSpeed = 62.5 * mult;
        const maxStrafeSpeed = 24.0;
        const maxClimbSpeed = 14.0;
        const maxDescSpeed = 11.0;

        const targetLocalFwd = cmdFwd * maxFwdSpeed;
        const targetLocalRight = cmdStrafe * maxStrafeSpeed;
        let targetVy = 0;
        if (cmdVert > 0) targetVy = cmdVert * maxClimbSpeed;
        else if (cmdVert < 0) targetVy = cmdVert * maxDescSpeed;
        else if (!s.autoHover) targetVy = -0.6; // Slight sink if stabilization turned off

        // Convert desired local velocity to world X/Z
        const sinY = Math.sin(s.yaw);
        const cosY = Math.cos(s.yaw);
        let desiredVx = -sinY * targetLocalFwd + cosY * targetLocalRight;
        let desiredVz = -cosY * targetLocalFwd - sinY * targetLocalRight;

        // Gentle atmospheric wind drift in storm
        if (weather && weather.windSpeed > 12 && !s.autopilot) {
          const w = (weather.windSpeed - 10) * 0.08;
          desiredVx += Math.cos(weather.windDir) * w;
          desiredVz += Math.sin(weather.windDir) * w;
        }

        // Smooth inertial velocity blending (no jerking, rock-steady level cruise!)
        const horizLerp = Math.min(1, dt * (s.hoverHold ? 5.5 : (s.autoHover ? 2.6 : 1.4)));
        const vertLerp = Math.min(1, dt * 3.6);
        this.velocity.x += (desiredVx - this.velocity.x) * horizLerp;
        this.velocity.z += (desiredVz - this.velocity.z) * horizLerp;
        this.velocity.y += (targetVy - this.velocity.y) * vertLerp;

        // Subtle, realistic cinematic tilt (max 14 degrees — smooth & comfortable!)
        const targetPitch = -cmdFwd * 0.22;
        const targetRoll = -(cmdStrafe * 0.18 + cmdTurn * 0.20);
        s.pitch += (targetPitch - s.pitch) * Math.min(1, dt * 4.5);
        s.roll += (targetRoll - s.roll) * Math.min(1, dt * 4.5);

        // If engine turned off mid-air, glide down gently (autorotation)
        if (!s.engineOn && s.nr < 45) {
          this.velocity.y = Math.max(-7.5, this.velocity.y - 4.5 * dt);
        }

        // Integrate position
        pos.x += this.velocity.x * dt;
        pos.y += this.velocity.y * dt;
        pos.z += this.velocity.z * dt;

        // Altitude ceiling (1500m over Samarkand)
        if (pos.y > 1500) {
          pos.y = 1500;
          if (this.velocity.y > 0) this.velocity.y = 0;
        }

        // Smooth Landing Detection
        if (pos.y <= 0.04) {
          pos.y = 0;
          this.velocity.y = 0;
          s.onGround = true;
          s.autopilot = false;

          if (this.wasAirborne && this.maxAltReached > 5) {
            this.wasAirborne = false;
            this.maxAltReached = 0;
            this._evaluateLanding(pos, callbacks);
          }
        }
      }

      // Apply smooth orientation
      this.heli.group.rotation.order = 'YXZ';
      this.heli.group.rotation.y = s.yaw;
      this.heli.group.rotation.x = s.pitch;
      this.heli.group.rotation.z = s.roll;

      // Update HUD Telemetry
      s.altAgl = Math.max(0, pos.y);
      s.altMsl = Math.round(680 + pos.y);
      s.speedKmh = Math.hypot(this.velocity.x, this.velocity.z) * 3.6;
      s.vsi = this.velocity.y;

      let deg = (-s.yaw * 180 / Math.PI) % 360;
      if (deg < 0) deg += 360;
      s.heading = deg;

      s.warningActive = false;
      s.warningText = '';
      if (!s.onGround && s.doorOpen) {
        s.warningActive = true;
        s.warningText = 'ESHIK OCHIQ — YOPING (E)';
      } else if (s.fuel < 15) {
        s.warningActive = true;
        s.warningText = 'YOQILG‘I KAM QOLDI';
      }
    }

    _evaluateLanding(pos, callbacks) {
      let landedPad = null;
      const d = this.world.activeDestination;
      if (d && Math.hypot(pos.x - d.x, pos.z - d.z) <= 60) {
        landedPad = d;
      } else if (Math.hypot(pos.x, pos.z) <= 50) {
        landedPad = { name: this.world.originLabel, enName: 'starting helipad' };
      }
      if (callbacks && callbacks.onLanded) callbacks.onLanded(landedPad);
    }
  }

  window.H130.FlightPhysics = FlightPhysics;
})();
