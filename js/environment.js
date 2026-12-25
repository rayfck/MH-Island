(function (MHI) {
  "use strict";

  const { scene, hemiLight, sunLight, fillLight, getTerrainHeight, caveBaseX, caveBaseY, caveBaseZ, normX, normZ, POOL_X, POOL_Z, poolY } = MHI;

  // Glowing Ambient Particles (Cave, Waterfall & Foliage Fireflies)
  function createGlowTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.22, "rgba(255, 255, 210, 0.92)");
    g.addColorStop(0.55, "rgba(255, 235, 130, 0.35)");
    g.addColorStop(1.0, "rgba(255, 220, 90, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  const glowTex = createGlowTexture();
  const fireflyCount = 75;
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffColors = new Float32Array(fireflyCount * 3);
  const ffBaseColors = new Float32Array(fireflyCount * 3);
  const ffMeta = [];
  const tmpColor = new THREE.Color();

  const fireflyPalette = [
    0xfff8e1, // warm white
    0xffd54f, // warm amber
    0xff5252, // red
    0x448aff, // blue
    0x69f0ae, // green
    0xffeb3b  // yellow
  ];

  function addFirefly(i, x, y, z, hex, ampX, ampY, ampZ, speed) {
    ffPositions[i * 3] = x;
    ffPositions[i * 3 + 1] = y;
    ffPositions[i * 3 + 2] = z;
    tmpColor.setHex(hex);
    ffColors[i * 3] = tmpColor.r;
    ffColors[i * 3 + 1] = tmpColor.g;
    ffColors[i * 3 + 2] = tmpColor.b;
    ffBaseColors[i * 3] = tmpColor.r;
    ffBaseColors[i * 3 + 1] = tmpColor.g;
    ffBaseColors[i * 3 + 2] = tmpColor.b;
    ffMeta.push({
      bx: x, by: y, bz: z,
      ampX, ampY, ampZ, speed,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 1.8 + Math.random() * 2.4
    });
  }

  let ffIdx = 0;
  // 1. Cave mouth & cavern overhang fireflies (18)
  for (let i = 0; i < 18 && ffIdx < fireflyCount; i++, ffIdx++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 1.0 + Math.random() * 4.8;
    const x = caveBaseX + Math.cos(angle) * rad;
    const z = caveBaseZ + Math.sin(angle) * rad;
    const y = caveBaseY - 1.2 + Math.random() * 4.6;
    const hex = fireflyPalette[Math.floor(Math.random() * fireflyPalette.length)];
    addFirefly(ffIdx, x, y, z, hex, 0.55 + Math.random() * 0.5, 0.35 + Math.random() * 0.4, 0.55 + Math.random() * 0.5, 0.45 + Math.random() * 0.55);
  }

  // 2. Waterfall cascade & splash pool shimmering fireflies / mist motes (22)
  for (let i = 0; i < 22 && ffIdx < fireflyCount; i++, ffIdx++) {
    const along = Math.random();
    const spread = (Math.random() - 0.5) * (along > 0.65 ? 9.5 : 5.2);
    const sideX = -normZ * spread;
    const sideZ = normX * spread;
    const x = caveBaseX + (POOL_X - caveBaseX) * along + sideX;
    const z = caveBaseZ + (POOL_Z - caveBaseZ) * along + sideZ;
    const baseY = caveBaseY * (1 - along) + poolY * along;
    const y = baseY + (along > 0.7 ? 0.35 + Math.random() * 2.8 : -0.4 + Math.random() * 2.6);
    const hex = fireflyPalette[Math.floor(Math.random() * fireflyPalette.length)];
    addFirefly(ffIdx, x, y, z, hex, 0.45 + Math.random() * 0.65, 0.55 + Math.random() * 0.6, 0.45 + Math.random() * 0.65, 0.55 + Math.random() * 0.7);
  }

  // 3. Foliage, palm grove & island meadow fireflies (35)
  for (let i = 0; i < 35 && ffIdx < fireflyCount; i++, ffIdx++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 4.5 + Math.sqrt(Math.random()) * 27.5;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const ground = Math.max(0.6, getTerrainHeight(x, z));
    const y = ground + 0.8 + Math.random() * 3.4;
    const hex = fireflyPalette[Math.floor(Math.random() * fireflyPalette.length)];
    addFirefly(ffIdx, x, y, z, hex, 0.75 + Math.random() * 0.9, 0.38 + Math.random() * 0.45, 0.75 + Math.random() * 0.9, 0.35 + Math.random() * 0.55);
  }

  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute("position", new THREE.BufferAttribute(ffPositions, 3));
  fireflyGeo.setAttribute("color", new THREE.BufferAttribute(ffColors, 3));

  const fireflyMat = new THREE.PointsMaterial({
    map: glowTex,
    size: 0.28,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.0,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
  fireflies.visible = false;
  scene.add(fireflies);

  // Subtle pulsing ambient glow light at the cave mouth / waterfall crest
  const caveGlowLight = new THREE.PointLight(0x88f5ff, 0.65, 16);
  caveGlowLight.position.set(caveBaseX + normX * 1.8, caveBaseY + 0.6, caveBaseZ + normZ * 1.8);
  scene.add(caveGlowLight);

  // Day-Night Cycle (90s full loop)
  const CYCLE_DURATION = 90;
  const phaseBadge = document.getElementById("phase-badge");
  const skyDay = new THREE.Color(0x6fd3ff);
  const skySunset = new THREE.Color(0xff9e68);
  const skyNight = new THREE.Color(0x0c1630);
  const fogDay = new THREE.Color(0x8de0ff);
  const fogSunset = new THREE.Color(0xe6957a);
  const fogNight = new THREE.Color(0x0f1d3a);
  const sunDayCol = new THREE.Color(0xfff6dc);
  const sunSunsetCol = new THREE.Color(0xffaa66);
  const sunNightCol = new THREE.Color(0x6f8fd6);
  const hemiSkyDay = new THREE.Color(0xc8f4ff);
  const hemiSkyNight = new THREE.Color(0x283a66);
  const hemiGroundDay = new THREE.Color(0x2fd639);
  const hemiGroundNight = new THREE.Color(0x0e2a18);
  const tmpSky = new THREE.Color();
  const tmpFog = new THREE.Color();

  function updateDayNight(elapsed) {
    const cycleT = ((elapsed / CYCLE_DURATION) % 1 + 1) % 1;
    const sunAngle = cycleT * Math.PI * 2;
    const elevation = Math.sin(sunAngle);

    sunLight.position.set(Math.cos(sunAngle) * 55, Math.max(-20, elevation * 75), 35);

    let nightFactor = 0;
    if (elevation < 0.15) {
      nightFactor = Math.min(1, Math.max(0, (0.15 - elevation) / 0.45));
    }

    const duskFactor = Math.max(0, 1 - Math.abs(elevation) / 0.28);

    if (elevation >= 0) {
      tmpSky.copy(skyDay).lerp(skySunset, duskFactor * 0.78);
      tmpFog.copy(fogDay).lerp(fogSunset, duskFactor * 0.72);
      sunLight.color.copy(sunDayCol).lerp(sunSunsetCol, duskFactor * 0.85);
      sunLight.intensity = 0.55 + Math.max(0, elevation) * 0.8;
    } else {
      tmpSky.copy(skySunset).lerp(skyNight, nightFactor);
      tmpFog.copy(fogSunset).lerp(fogNight, nightFactor);
      sunLight.color.copy(sunSunsetCol).lerp(sunNightCol, nightFactor);
      sunLight.intensity = 0.55 * (1 - nightFactor) + 0.18 * nightFactor;
    }

    scene.background.copy(tmpSky);
    scene.fog.color.copy(tmpFog);
    hemiLight.color.copy(hemiSkyDay).lerp(hemiSkyNight, nightFactor);
    hemiLight.groundColor.copy(hemiGroundDay).lerp(hemiGroundNight, nightFactor);
    hemiLight.intensity = 0.9 - nightFactor * 0.58;
    fillLight.intensity = 0.35 - nightFactor * 0.1;

    if (phaseBadge) {
      if (nightFactor > 0.75) phaseBadge.textContent = "Night · Fireflies Active";
      else if (elevation > 0.22) phaseBadge.textContent = "Day";
      else if (Math.cos(sunAngle) < 0) phaseBadge.textContent = "Dusk";
      else phaseBadge.textContent = "Dawn";
    }

    fireflies.visible = nightFactor > 0.01;
    fireflyMat.opacity = 0.92 * nightFactor;

    if (fireflies.visible) {
      const ffPosArr = fireflyGeo.attributes.position.array;
      const ffColArr = fireflyGeo.attributes.color.array;
      for (let i = 0; i < ffMeta.length; i++) {
        const m = ffMeta[i];
        const t = elapsed * m.speed + m.phase;
        ffPosArr[i * 3] = m.bx + Math.sin(t) * m.ampX + Math.cos(t * 0.57) * (m.ampX * 0.35);
        ffPosArr[i * 3 + 1] = m.by + Math.sin(t * 1.3 + m.phase) * m.ampY;
        ffPosArr[i * 3 + 2] = m.bz + Math.cos(t * 0.85) * m.ampZ;

        const pulse = (0.42 + 0.58 * (0.5 + 0.5 * Math.sin(elapsed * m.pulseSpeed + m.phase * 2.1))) * nightFactor;
        ffColArr[i * 3] = ffBaseColors[i * 3] * pulse;
        ffColArr[i * 3 + 1] = ffBaseColors[i * 3 + 1] * pulse;
        ffColArr[i * 3 + 2] = ffBaseColors[i * 3 + 2] * pulse;
      }
      fireflyGeo.attributes.position.needsUpdate = true;
      fireflyGeo.attributes.color.needsUpdate = true;
      caveGlowLight.intensity = (0.5 + 0.25 * Math.sin(elapsed * 2.1)) * nightFactor;
    } else {
      caveGlowLight.intensity = 0;
    }

    return nightFactor;
  }

  MHI.updateDayNight = updateDayNight;
})(window.MHI = window.MHI || {});
