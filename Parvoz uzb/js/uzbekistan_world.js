(function () {
  window.H130 = window.H130 || {};

  // Complete All-Uzbekistan Gazetteer (12 Regions + Karakalpakstan + Tashkent — 75+ instant destinations)
  window.H130.UZB_PLACES = [
    // === SAMARQAND VILOYATI ===
    { name: 'Samarqand shahri (Registon)', region: 'Samarqand viloyati', lat: 39.6548, lon: 66.9756, aliases: ['samarqand', 'samarkand', 'registon', 'registan', 'самарқанд', 'регистон'] },
    { name: 'Samarqand Xalqaro Aeroporti', region: 'Samarqand shahri', lat: 39.7005, lon: 66.9838, aliases: ['samarqand aeroport', 'aeroport', 'airport', 'аэропорт'] },
    { name: 'SamDU — Universitet Xiyoboni', region: 'Samarqand shahri', lat: 39.6494, lon: 66.9636, aliases: ['samdu', 'universitet', 'xiyobon', 'самду'] },
    { name: 'Go‘ri Amir maqbarasi', region: 'Samarqand shahri', lat: 39.6484, lon: 66.9693, aliases: ['gori amir', 'guri amir', 'amir temur', 'гўри амир'] },
    { name: 'Siyob bozori va Bibi-Xonim', region: 'Samarqand shahri', lat: 39.6606, lon: 66.9793, aliases: ['siyob', 'siab', 'bibixonim', 'сиёб'] },
    { name: 'Shohi Zinda ansambli', region: 'Samarqand shahri', lat: 39.6626, lon: 66.9877, aliases: ['shohi zinda', 'shoxizinda', 'шоҳи зинда'] },
    { name: 'Silk Road Samarkand (Boqiy Shahar)', region: 'Samarqand / Kanal', lat: 39.6562, lon: 67.0435, aliases: ['silk road', 'boqiy shahar', 'eternal city', 'боқий шаҳар'] },
    { name: 'Ulug‘bek rasadxonasi (Cho‘pon Ota)', region: 'Samarqand shahri', lat: 39.6752, lon: 67.0056, aliases: ['ulugbek', 'rasadxona', 'chopon ota', 'улуғбек'] },
    { name: 'Samarqand Temir Yo‘l Vokzali', region: 'Samarqand shahri', lat: 39.6836, lon: 66.9293, aliases: ['vokzal', 'temir yol', 'вокзал'] },
    { name: 'Urgut shahri', region: 'Samarqand viloyati', lat: 39.4022, lon: 67.2431, aliases: ['urgut', 'ургут', 'urgut shahar'] },
    { name: 'Urgut — Chor Chinor bog‘i', region: 'Urgut tumani', lat: 39.3936, lon: 67.2553, aliases: ['chor chinor', 'chorchinor', 'чор чинор'] },
    { name: 'Omonqo‘ton dovoni (Urgut tog‘lari)', region: 'Urgut / Samarqand', lat: 39.3192, lon: 66.9397, aliases: ['omonqoton', 'omonquton', 'amonkutan', 'омонқўтон'] },
    { name: 'Qoratepa suv ombori', region: 'Urgut tumani', lat: 39.3490, lon: 67.0190, aliases: ['qoratepa', 'karatepa', 'қоратепа'] },
    { name: 'Imom al-Buxoriy majmuasi', region: 'Payariq tumani', lat: 39.8147, lon: 66.9422, aliases: ['imom buxoriy', 'al buxoriy', 'buxoriy', 'имом бухорий'] },
    { name: 'Hazrat Dovud g‘ori', region: 'Nurobod / Samarqand', lat: 39.4619, lon: 66.7575, aliases: ['hazrat dovud', 'xazrat dovud', 'dovud', 'ҳазрат довуд'] },
    { name: 'Toyloq tumani', region: 'Samarqand viloyati', lat: 39.5989, lon: 67.0928, aliases: ['toyloq', 'tayloq', 'тойлоқ'] },
    { name: 'Jomboy shahri', region: 'Samarqand viloyati', lat: 39.6989, lon: 67.0933, aliases: ['jomboy', 'жомбой'] },
    { name: 'Bulung‘ur shahri', region: 'Samarqand viloyati', lat: 39.7647, lon: 67.2714, aliases: ['bulungur', 'булунғур'] },
    { name: 'Oqdaryo (Loyish)', region: 'Samarqand viloyati', lat: 39.8650, lon: 66.7372, aliases: ['oqdaryo', 'loyish', 'оқдарё'] },
    { name: 'Payariq (Chelak)', region: 'Samarqand viloyati', lat: 39.9203, lon: 66.8617, aliases: ['payariq', 'chelak', 'паяриқ'] },
    { name: 'Pastdarg‘om (Juma)', region: 'Samarqand viloyati', lat: 39.7161, lon: 66.6642, aliases: ['pastdargom', 'juma', 'пастдарғом'] },
    { name: 'Ishtixon shahri', region: 'Samarqand viloyati', lat: 39.9664, lon: 66.4861, aliases: ['ishtixon', 'иштихон'] },
    { name: 'Kattaqo‘rg‘on shahri', region: 'Samarqand viloyati', lat: 39.8989, lon: 66.2561, aliases: ['kattaqorgon', 'kattaqurgon', 'каттақўрғон'] },
    { name: 'Kattaqo‘rg‘on suv ombori', region: 'Samarqand viloyati', lat: 39.8528, lon: 66.2286, aliases: ['kattaqorgon suv ombori', 'suv ombori'] },
    { name: 'Nurobod shahri', region: 'Samarqand viloyati', lat: 39.6075, lon: 66.2869, aliases: ['nurobod', 'нуробод'] },
    { name: 'Narpay (Oqtosh)', region: 'Samarqand viloyati', lat: 39.9214, lon: 65.9253, aliases: ['narpay', 'oqtosh', 'нарпай'] },
    { name: 'Paxtachi (Ziyovuddin)', region: 'Samarqand viloyati', lat: 40.0258, lon: 65.6578, aliases: ['paxtachi', 'ziyovuddin', 'пахтачи'] },
    { name: 'Qo‘shrabot tumani', region: 'Samarqand viloyati', lat: 40.2953, lon: 66.6783, aliases: ['qoshrabot', 'qushrabot', 'қўшработ'] },

    // === TOSHKENT SHAHRI VA VILOYATI ===
    { name: 'Toshkent shahri (Amir Temur xiyoboni)', region: 'Toshkent shahri', lat: 41.3111, lon: 69.2797, aliases: ['toshkent', 'tashkent', 'тошкент', 'poytaxt'] },
    { name: 'Toshkent Xalqaro Aeroporti', region: 'Toshkent shahri', lat: 41.2579, lon: 69.2812, aliases: ['toshkent aeroport', 'tashkent airport'] },
    { name: 'Toshkent Teleminorasi', region: 'Toshkent shahri', lat: 41.3455, lon: 69.2846, aliases: ['teleminora', 'tv tower', 'телеминора'] },
    { name: 'Tashkent City Park', region: 'Toshkent shahri', lat: 41.3167, lon: 69.2486, aliases: ['tashkent city', 'toshkent siti'] },
    { name: 'Chorvoq suv ombori', region: 'Toshkent viloyati', lat: 41.6150, lon: 70.0200, aliases: ['chorvoq', 'charvak', 'чорвоқ'] },
    { name: 'Amirsoy va Chimyon tog‘lari', region: 'Toshkent viloyati', lat: 41.5205, lon: 70.0020, aliases: ['amirsoy', 'chimyon', 'chimgan', 'амирсой', 'чимён'] },
    { name: 'Urungach Nefrit ko‘li', region: 'Toshkent viloyati', lat: 41.9300, lon: 70.2900, aliases: ['urungach', 'nefrit kol', 'урунгач'] },
    { name: 'Chirchiq shahri', region: 'Toshkent viloyati', lat: 41.4689, lon: 69.5822, aliases: ['chirchiq', 'чирчиқ'] },
    { name: 'Olmaliq shahri', region: 'Toshkent viloyati', lat: 40.8447, lon: 69.5983, aliases: ['olmaliq', 'almalyk', 'олмалиқ'] },
    { name: 'Angren shahri', region: 'Toshkent viloyati', lat: 41.0167, lon: 70.1436, aliases: ['angren', 'ангрен'] },
    { name: 'Yangiyo‘l shahri', region: 'Toshkent viloyati', lat: 41.1120, lon: 69.0471, aliases: ['yangiyol', 'янгийўл'] },
    { name: 'Bekobod shahri', region: 'Toshkent viloyati', lat: 40.2208, lon: 69.2697, aliases: ['bekobod', 'бекобод'] },

    // === BUXORO VA NAVOIY ===
    { name: 'Buxoro shahri (Poyi Kalon)', region: 'Buxoro viloyati', lat: 39.7756, lon: 64.4150, aliases: ['buxoro', 'bukhara', 'poyi kalon', 'бухоро'] },
    { name: 'Buxoro Xalqaro Aeroporti', region: 'Buxoro viloyati', lat: 39.7750, lon: 64.4833, aliases: ['buxoro aeroport'] },
    { name: 'G‘ijduvon shahri', region: 'Buxoro viloyati', lat: 40.1000, lon: 64.6833, aliases: ['gijduvon', 'ғиждувон'] },
    { name: 'Kogon shahri', region: 'Buxoro viloyati', lat: 39.7228, lon: 64.5517, aliases: ['kogon', 'когон'] },
    { name: 'Navoiy shahri', region: 'Navoiy viloyati', lat: 40.0844, lon: 65.3792, aliases: ['navoiy', 'navoi', 'навоий'] },
    { name: 'Nurota shahri (Chashma)', region: 'Navoiy viloyati', lat: 40.5614, lon: 65.6886, aliases: ['nurota', 'нурота'] },
    { name: 'Zarafshon shahri', region: 'Navoiy viloyati', lat: 41.5742, lon: 64.2056, aliases: ['zarafshon', 'зарафшон'] },
    { name: 'Uchquduq shahri', region: 'Navoiy viloyati', lat: 42.1567, lon: 63.5556, aliases: ['uchquduq', 'учқудуқ'] },
    { name: 'Aydarko‘l ko‘li', region: 'Navoiy / Jizzax', lat: 40.9200, lon: 66.8100, aliases: ['aydarkol', 'aydarkul', 'айдаркўл'] },

    // === JIZZAX VA SIRDARYO ===
    { name: 'Jizzax shahri', region: 'Jizzax viloyati', lat: 40.1158, lon: 67.8422, aliases: ['jizzax', 'jizzakh', 'жиззах'] },
    { name: 'Zomin tog‘ kurorti', region: 'Jizzax viloyati', lat: 39.9606, lon: 68.3958, aliases: ['zomin', 'zaamin', 'зомин'] },
    { name: 'G‘allaorol shahri', region: 'Jizzax viloyati', lat: 40.0258, lon: 67.5906, aliases: ['gallaorol', 'ғаллаорол'] },
    { name: 'Guliston shahri', region: 'Sirdaryo viloyati', lat: 40.4897, lon: 68.7842, aliases: ['guliston', 'sirdaryo', 'гулистон'] },
    { name: 'Yangiyer shahri', region: 'Sirdaryo viloyati', lat: 40.2750, lon: 68.8225, aliases: ['yangiyer', 'янгиер'] },

    // === QASHQADARYO VA SURXONDARYO ===
    { name: 'Qarshi shahri', region: 'Qashqadaryo viloyati', lat: 38.8606, lon: 65.7891, aliases: ['qarshi', 'karshi', 'қарши'] },
    { name: 'Shahrisabz (Oq Saroy)', region: 'Qashqadaryo viloyati', lat: 39.0578, lon: 66.8342, aliases: ['shahrisabz', 'shaxrisabz', 'oqsaroy', 'шаҳрисабз'] },
    { name: 'Kitob shahri', region: 'Qashqadaryo viloyati', lat: 39.1244, lon: 66.8839, aliases: ['kitob', 'китоб'] },
    { name: 'Hisorak suv ombori', region: 'Shahrisabz / Qashqadaryo', lat: 39.0056, lon: 67.1528, aliases: ['hisorak', 'gissarak', 'ҳисорак'] },
    { name: 'G‘uzor shahri', region: 'Qashqadaryo viloyati', lat: 38.6208, lon: 66.2481, aliases: ['guzor', 'ғузор'] },
    { name: 'Termiz shahri', region: 'Surxondaryo viloyati', lat: 37.2242, lon: 67.2783, aliases: ['termiz', 'termez', 'термиз'] },
    { name: 'Denov shahri', region: 'Surxondaryo viloyati', lat: 38.2675, lon: 67.8989, aliases: ['denov', 'денов'] },
    { name: 'Boysun tog‘lari', region: 'Surxondaryo viloyati', lat: 38.2061, lon: 67.2067, aliases: ['boysun', 'бойсун'] },
    { name: 'Sherobod shahri', region: 'Surxondaryo viloyati', lat: 37.6681, lon: 67.0108, aliases: ['sherobod', 'шеробод'] },

    // === FARG'ONA VODIYSI (ANDIJON, FARG'ONA, NAMANGAN) ===
    { name: 'Andijon shahri', region: 'Andijon viloyati', lat: 40.7821, lon: 72.3442, aliases: ['andijon', 'andijan', 'андижон'] },
    { name: 'Xonobod shahri (Suv ombori)', region: 'Andijon viloyati', lat: 40.8039, lon: 72.9994, aliases: ['xonobod', 'хонобод'] },
    { name: 'Asaka shahri', region: 'Andijon viloyati', lat: 40.6415, lon: 72.2387, aliases: ['asaka', 'асака'] },
    { name: 'Farg‘ona shahri', region: 'Farg‘ona viloyati', lat: 40.3842, lon: 71.7843, aliases: ['fargona', 'fergana', 'фарғона'] },
    { name: 'Qo‘qon shahri (Xudoyorxon o‘rdasi)', region: 'Farg‘ona viloyati', lat: 40.5286, lon: 70.9425, aliases: ['qoqon', 'kokand', 'қўқон'] },
    { name: 'Marg‘ilon shahri', region: 'Farg‘ona viloyati', lat: 40.4711, lon: 71.7247, aliases: ['margilon', 'марғилон'] },
    { name: 'Shohimardon tog‘ kurorti', region: 'Farg‘ona viloyati', lat: 39.9833, lon: 71.8000, aliases: ['shohimardon', 'шоҳимардон'] },
    { name: 'Namangan shahri', region: 'Namangan viloyati', lat: 40.9983, lon: 71.6726, aliases: ['namangan', 'наманган'] },
    { name: 'Chust shahri', region: 'Namangan viloyati', lat: 41.0033, lon: 71.2378, aliases: ['chust', 'чуст'] },
    { name: 'Pop tumani (Qamchiq dovoni)', region: 'Namangan viloyati', lat: 40.8736, lon: 71.1089, aliases: ['pop', 'qamchiq', 'қамчиқ'] },

    // === XORAZM VA QORAQALPOG'ISTON ===
    { name: 'Xiva shahri (Ichan Qal’a)', region: 'Xorazm viloyati', lat: 41.3775, lon: 60.3639, aliases: ['xiva', 'khiva', 'ichan qala', 'хива'] },
    { name: 'Urganch shahri', region: 'Xorazm viloyati', lat: 41.5500, lon: 60.6333, aliases: ['urganch', 'urgench', 'урганч'] },
    { name: 'Nukus shahri', region: 'Qoraqalpog‘iston', lat: 42.4531, lon: 59.6103, aliases: ['nukus', 'нукус'] },
    { name: 'Mo‘ynoq (Kemalar qabristoni)', region: 'Qoraqalpog‘iston', lat: 43.7683, lon: 59.0214, aliases: ['moynoq', 'muynoq', 'orol', 'мўйноқ'] },
    { name: 'Qo‘ng‘irot shahri', region: 'Qoraqalpog‘iston', lat: 43.0425, lon: 58.8503, aliases: ['qongirot', 'қўнғирот'] },
    { name: 'Beruniy shahri', region: 'Qoraqalpog‘iston', lat: 41.6911, lon: 60.7525, aliases: ['beruniy', 'беруний'] }
  ];

  function lonToTileX(lon, z) {
    return Math.floor(((lon + 180) / 360) * Math.pow(2, z));
  }
  function latToTileY(lat, z) {
    const rad = lat * Math.PI / 180;
    return Math.floor(
      ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, z)
    );
  }
  function tileXToLon(tx, z) {
    return (tx / Math.pow(2, z)) * 360 - 180;
  }
  function tileYToLat(ty, z) {
    const n = Math.PI - (2 * Math.PI * ty) / Math.pow(2, z);
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  class UzbekistanWorld {
    constructor(scene, renderer) {
      this.scene = scene;
      this.renderer = renderer;

      // Real GPS origin (defaults to Samarkand, auto-detects user's real GPS across ALL Uzbekistan!)
      this.originLat = 39.6548;
      this.originLon = 66.9756;
      this.originLabel = 'Samarqand';
      this.metersPerDegLat = 111320;
      this.metersPerDegLon = 111320 * Math.cos(this.originLat * Math.PI / 180);

      this.activeDestination = null;
      this.showWaypoints = true;
      this.ultraZoom18 = true;

      this.texLoader = new THREE.TextureLoader();
      this.texLoader.setCrossOrigin('anonymous');

      this._probeCanvas = document.createElement('canvas');
      this._probeCanvas.width = 24;
      this._probeCanvas.height = 24;
      this._probeCtx = this._probeCanvas.getContext('2d');

      this.tileGroup = new THREE.Group();
      this.scene.add(this.tileGroup);
      this.loadedTiles = new Map();
      this.lastTileCenterKey = '';

      this.waypointGroup = new THREE.Group();
      this.scene.add(this.waypointGroup);
      this.waypointRings = [];
      this.padLights = [];
      this.windsocks = [];

      this._buildBasePlaneAndMountains();
      this._buildDepartureHelipad();
      this.updateSatelliteTiles(0, 0, 20, true);
    }

    setOrigin(lat, lon, label) {
      this.originLat = lat;
      this.originLon = lon;
      this.originLabel = label || (lat.toFixed(4) + '°, ' + lon.toFixed(4) + '°');
      this.metersPerDegLon = 111320 * Math.cos(this.originLat * Math.PI / 180);

      this._clearAllTiles();

      if (this.activeDestination) {
        const p = this.latLonToWorld(this.activeDestination.lat, this.activeDestination.lon);
        this.activeDestination.x = p.x;
        this.activeDestination.z = p.z;
        this.rebuildWaypoints({ x: 0, y: 1, z: 0 });
      }

      this.updateSatelliteTiles(0, 0, 20, true);
    }

    // Floating-Origin Rebasing for 1000+ km cross-Uzbekistan flights with ZERO floating-point jitter!
    rebaseOriginIfNeeded(heliGroup) {
      const pos = heliGroup.position;
      if (Math.hypot(pos.x, pos.z) < 15000) return false;

      const curGps = this.worldToLatLon(pos.x, pos.z);
      const dx = pos.x;
      const dz = pos.z;

      this.originLat = curGps.lat;
      this.originLon = curGps.lon;
      this.metersPerDegLon = 111320 * Math.cos(this.originLat * Math.PI / 180);

      pos.x = 0;
      pos.z = 0;

      // Shift departure pad out of local origin cleanly
      if (this.startPadGroup) {
        this.startPadGroup.position.x -= dx;
        this.startPadGroup.position.z -= dz;
      }

      // Shift existing tile meshes seamlessly (no flicker!)
      this.loadedTiles.forEach((mesh) => {
        mesh.position.x -= dx;
        mesh.position.z -= dz;
      });
      this.lastTileCenterKey = '';

      if (this.activeDestination) {
        const p = this.latLonToWorld(this.activeDestination.lat, this.activeDestination.lon);
        this.activeDestination.x = p.x;
        this.activeDestination.z = p.z;
        this.rebuildWaypoints({ x: 0, y: pos.y, z: 0 });
      }
      return true;
    }

    _clearAllTiles() {
      this.loadedTiles.forEach((mesh) => {
        this.tileGroup.remove(mesh);
        mesh.geometry.dispose();
        if (mesh.material.map) mesh.material.map.dispose();
        mesh.material.dispose();
      });
      this.loadedTiles.clear();
      this.lastTileCenterKey = '';
    }

    latLonToWorld(lat, lon) {
      return {
        x: (lon - this.originLon) * this.metersPerDegLon,
        z: -(lat - this.originLat) * this.metersPerDegLat
      };
    }

    worldToLatLon(x, z) {
      return {
        lat: this.originLat - z / this.metersPerDegLat,
        lon: this.originLon + x / this.metersPerDegLon
      };
    }

    getHeightAt() { return 0; }

    setQuality(q) {
      this.ultraZoom18 = (q !== 'low');
      this.lastTileCenterKey = '';
    }

    _buildBasePlaneAndMountains() {
      this.baseGround = new THREE.Mesh(
        new THREE.PlaneGeometry(150000, 150000),
        new THREE.MeshStandardMaterial({ color: 0x8b8471, roughness: 0.96, metalness: 0.0 })
      );
      this.baseGround.rotation.x = -Math.PI / 2;
      this.baseGround.position.y = -3.2;
      this.baseGround.receiveShadow = true;
      this.scene.add(this.baseGround);

      // Far-distant panoramic mountain ring (48-55 km away so wide 40+ km satellite terrain stays unobstructed!)
      this.mtGroup = new THREE.Group();
      const ridgeMat = new THREE.MeshLambertMaterial({ color: 0x90a6bc });
      const highMat = new THREE.MeshLambertMaterial({ color: 0xc8d8e6 });

      for (let i = 0; i < 48; i++) {
        const ang = (i / 48) * Math.PI * 2;
        const dist = 48000 + (i % 4) * 2600;
        const h = 680 + (i % 5) * 260;
        const r = 4600 + (i % 3) * 1400;
        const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), h > 1150 ? highMat : ridgeMat);
        peak.scale.set(1.75, 1.0, 1.2);
        peak.rotation.y = ang;
        peak.position.set(Math.cos(ang) * dist, h * 0.42 - 60, Math.sin(ang) * dist);
        this.mtGroup.add(peak);
      }
      this.scene.add(this.mtGroup);
    }

    _createHelipadTexture(code, accentColor) {
      const cv = document.createElement('canvas');
      cv.width = 512; cv.height = 512;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#242e3b'; ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = accentColor || '#facc15'; ctx.lineWidth = 20;
      ctx.beginPath(); ctx.arc(256, 256, 222, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(256, 256, 192, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(158, 128, 36, 256);
      ctx.fillRect(318, 128, 36, 256);
      ctx.fillRect(158, 236, 196, 38);
      if (code) {
        ctx.fillStyle = accentColor || '#facc15';
        ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(code, 256, 448);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 16;
      return tex;
    }

    _buildDepartureHelipad() {
      const g = new THREE.Group();
      g.position.set(0, 0.22, 0);
      this.startPadGroup = g;

      const apron = new THREE.Mesh(
        new THREE.CylinderGeometry(20, 21.5, 0.28, 36),
        new THREE.MeshStandardMaterial({
          map: this._createHelipadTexture('START', '#facc15'),
          roughness: 0.78
        })
      );
      apron.receiveShadow = true;
      g.add(apron);

      const lightGeo = new THREE.SphereGeometry(0.42, 8, 8);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const lm = new THREE.MeshBasicMaterial({ color: 0x34d399 });
        const bulb = new THREE.Mesh(lightGeo, lm);
        bulb.position.set(Math.cos(ang) * 19.2, 0.28, Math.sin(ang) * 19.2);
        g.add(bulb);
        this.padLights.push(lm);
      }

      const sockGroup = new THREE.Group();
      sockGroup.position.set(24, 0, -4);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, 6.8, 8),
        new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.6 })
      );
      pole.position.y = 3.4;
      sockGroup.add(pole);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.5, 2.8, 10, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xff5a1f, side: THREE.DoubleSide })
      );
      cone.rotation.z = -Math.PI / 2;
      cone.position.set(1.4, 6.6, 0);
      const pivot = new THREE.Group();
      pivot.add(cone);
      sockGroup.add(pivot);
      this.windsocks.push(pivot);
      g.add(sockGroup);

      this.scene.add(g);
    }

    _isRealPhotoTile(img) {
      try {
        this._probeCtx.clearRect(0, 0, 24, 24);
        this._probeCtx.drawImage(img, 0, 0, 24, 24);
        const d = this._probeCtx.getImageData(0, 0, 24, 24).data;
        const total = 24 * 24;
        let greyUniform = 0, sumLum = 0, sumLumSq = 0, colorSat = 0;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          sumLum += lum; sumLumSq += lum * lum;
          const spread = Math.max(r, g, b) - Math.min(r, g, b);
          if (spread > 10) colorSat++;
          if (spread <= 6 && r >= 185 && r <= 238) greyUniform++;
        }
        const mean = sumLum / total;
        const variance = (sumLumSq / total) - mean * mean;
        if ((greyUniform / total) > 0.52) return false;
        if (variance < 45 && (colorSat / total) < 0.08) return false;
        return true;
      } catch (e) {
        return false;
      }
    }

    // Ultra-Wide Sharp Long-Distance Satellite Pyramid (100+ km crisp horizon, zero gaps, zero blur!):
    // z18 (5x5 ultra-HD directly below when alt < 350m, verified real photo) -> y = +0.08
    // z17 (9x9 = ~2.1km razor-sharp core)                                    -> y = 0.0
    // z15 (9x9 = ~8.5km crisp mid-range city view)                           -> y = -0.35
    // z13 (9x9 = ~34km wide long-distance view)                              -> y = -1.0
    // z11 (7x7 = ~106km ultra-wide Uzbekistan horizon!)                      -> y = -2.1
    updateSatelliteTiles(worldX, worldZ, altAgl, force) {
      const gps = this.worldToLatLon(worldX, worldZ);
      const use18 = this.ultraZoom18 && (altAgl || 0) < 360;

      const cx17 = lonToTileX(gps.lon, 17);
      const cy17 = latToTileY(gps.lat, 17);
      const cx18 = lonToTileX(gps.lon, 18);
      const cy18 = latToTileY(gps.lat, 18);
      const centerKey = (use18 ? ('18_' + cx18 + '_' + cy18) : ('17_' + cx17 + '_' + cy17));

      if (!force && centerKey === this.lastTileCenterKey) return;
      this.lastTileCenterKey = centerKey;

      const wanted = new Set();
      const addRing = (z, cx, cy, radius, yPos) => {
        for (let dx = -radius; dx <= radius; dx++) {
          for (let dy = -radius; dy <= radius; dy++) {
            const tx = cx + dx, ty = cy + dy;
            const key = z + '/' + tx + '/' + ty;
            wanted.add(key);
            if (!this.loadedTiles.has(key)) {
              this._createTileMesh(z, tx, ty, yPos, key);
            }
          }
        }
      };

      if (use18) addRing(18, cx18, cy18, 2, 0.08);
      addRing(17, cx17, cy17, 3, 0.0);
      addRing(15, lonToTileX(gps.lon, 15), latToTileY(gps.lat, 15), 3, -0.35);
      addRing(13, lonToTileX(gps.lon, 13), latToTileY(gps.lat, 13), 3, -1.0);
      addRing(11, lonToTileX(gps.lon, 11), latToTileY(gps.lat, 11), 2, -2.1);

      this.loadedTiles.forEach((mesh, key) => {
        if (!wanted.has(key)) {
          this.tileGroup.remove(mesh);
          mesh.geometry.dispose();
          if (mesh.material.map) mesh.material.map.dispose();
          mesh.material.dispose();
          this.loadedTiles.delete(key);
        }
      });
    }

    _createTileMesh(z, tx, ty, yPos, key) {
      const lonW = tileXToLon(tx, z);
      const lonE = tileXToLon(tx + 1, z);
      const latN = tileYToLat(ty, z);
      const latS = tileYToLat(ty + 1, z);

      const nw = this.latLonToWorld(latN, lonW);
      const se = this.latLonToWorld(latS, lonE);

      const width = Math.abs(se.x - nw.x);
      const depth = Math.abs(se.z - nw.z);
      const centerX = (nw.x + se.x) * 0.5;
      const centerZ = (nw.z + se.z) * 0.5;

      const overlap = z <= 13 ? 8.0 : 0.9;
      const geo = new THREE.PlaneGeometry(width + overlap, depth + overlap);
      geo.rotateX(-Math.PI / 2);

      const isUpper = z >= 15;
      const mat = new THREE.MeshLambertMaterial({
        color: isUpper ? 0xffffff : 0x918a78,
        transparent: isUpper,
        opacity: isUpper ? 0.0 : 1.0
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(centerX, yPos, centerZ);
      mesh.receiveShadow = z === 17;
      if (z === 18) mesh.visible = false;

      this.tileGroup.add(mesh);
      this.loadedTiles.set(key, mesh);

      const url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + ty + '/' + tx;
      this.texLoader.load(
        url,
        (tex) => {
          if (!this.loadedTiles.has(key)) {
            tex.dispose();
            return;
          }
          if (z === 18 && (!tex.image || !this._isRealPhotoTile(tex.image))) {
            tex.dispose();
            mesh.visible = false;
            return;
          }
          const maxAniso = this.renderer ? this.renderer.capabilities.getMaxAnisotropy() : 8;
          tex.anisotropy = Math.min(16, maxAniso);
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          mat.color.setHex(0xffffff);
          mat.map = tex;
          mat.transparent = false;
          mat.opacity = 1.0;
          mat.needsUpdate = true;
          mesh.visible = true;
        },
        undefined,
        () => {}
      );
    }

    setDestination(lat, lon, name, fromPos) {
      const p = this.latLonToWorld(lat, lon);
      this.activeDestination = {
        id: 'target',
        code: 'MANZIL',
        name: name || (lat.toFixed(4) + '°, ' + lon.toFixed(4) + '°'),
        enName: name || 'selected destination',
        lat: lat,
        lon: lon,
        x: p.x,
        z: p.z,
        radius: 26
      };
      this.rebuildWaypoints(fromPos || { x: 0, y: 1, z: 0 });
      return this.activeDestination;
    }

    clearDestination() {
      this.activeDestination = null;
      while (this.waypointGroup.children.length > 0) {
        this.waypointGroup.remove(this.waypointGroup.children[0]);
      }
      this.waypointRings = [];
    }

    rebuildWaypoints(startPos) {
      while (this.waypointGroup.children.length > 0) {
        this.waypointGroup.remove(this.waypointGroup.children[0]);
      }
      this.waypointRings = [];

      const dest = this.activeDestination;
      if (!dest) return;

      const dx = dest.x - startPos.x;
      const dz = dest.z - startPos.z;
      const dist = Math.hypot(dx, dz);
      const yaw = Math.atan2(dx, dz);
      const steps = Math.max(2, Math.min(10, Math.floor(dist / 1500)));

      const ringGeo = new THREE.TorusGeometry(24, 1.2, 10, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.56 });

      for (let i = 1; i <= steps; i++) {
        const t = i / (steps + 1);
        const wx = startPos.x + dx * t;
        const wz = startPos.z + dz * t;
        const wy = 135 + Math.sin(t * Math.PI) * 65;
        const ring = new THREE.Mesh(ringGeo, ringMat.clone());
        ring.position.set(wx, wy, wz);
        ring.rotation.y = yaw;
        ring.userData = { passed: false, index: i };
        this.waypointGroup.add(ring);
        this.waypointRings.push(ring);
      }

      const destPad = new THREE.Mesh(
        new THREE.CylinderGeometry(20, 21.5, 0.28, 36),
        new THREE.MeshStandardMaterial({
          map: this._createHelipadTexture('FINISH', '#22c55e'),
          roughness: 0.78
        })
      );
      destPad.position.set(dest.x, 0.24, dest.z);
      this.waypointGroup.add(destPad);

      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(3.0, 14, 520, 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      beam.position.set(dest.x, 260, dest.z);
      this.waypointGroup.add(beam);

      this.waypointGroup.visible = this.showWaypoints;
    }

    setWaypointsVisible(vis) {
      this.showWaypoints = vis;
      this.waypointGroup.visible = vis;
    }

    setNightMode(isNight) {
      for (let i = 0; i < this.padLights.length; i++) {
        this.padLights[i].color.setHex(isNight ? 0x34d399 : 0x1e6b54);
      }
    }

    update(dt, time, heliPos, windDir) {
      this.baseGround.position.set(heliPos.x, -3.2, heliPos.z);
      this.mtGroup.position.set(heliPos.x, 0, heliPos.z);

      this.updateSatelliteTiles(heliPos.x, heliPos.z, heliPos.y, false);

      for (let i = 0; i < this.windsocks.length; i++) {
        this.windsocks[i].rotation.y = windDir + Math.sin(time * 3.2 + i) * 0.14;
      }

      if (this.showWaypoints) {
        for (let i = 0; i < this.waypointRings.length; i++) {
          const r = this.waypointRings[i];
          r.rotation.z = time * 0.7;
          if (!r.userData.passed && heliPos.distanceTo(r.position) < 55) {
            r.userData.passed = true;
            r.material.color.setHex(0x22c55e);
            r.material.opacity = 0.2;
            if (window.H130.onWaypointPassed) window.H130.onWaypointPassed(r.userData.index);
          }
        }
      }
    }
  }

  window.H130.UzbekistanWorld = UzbekistanWorld;
})();
