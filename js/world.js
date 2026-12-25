(function (MHI) {
  "use strict";

  const { scene } = MHI;

  // Deterministic Height Function for the Island
  const ISLAND_RADIUS = 42;
  const PEAK_X = -12;
  const PEAK_Z = -18;
  const POOL_X = -6;
  const POOL_Z = -6;
  const POOL_Y = 2.4;

  function getTerrainHeight(x, z) {
    const r = Math.sqrt(x * x + z * z);
    const normR = r / ISLAND_RADIUS;
    if (normR >= 1.15) return -3.5;

    // Smooth island dome
    const base = Math.max(0, 1 - Math.pow(normR, 2.2));
    let h = base * 5.2 - 1.2;

    // Gentle rolling hills
    h += Math.sin(x * 0.09) * Math.cos(z * 0.09) * 1.1 * base;
    h += Math.sin(x * 0.17 + 1.2) * Math.sin(z * 0.15 - 0.5) * 0.45 * base;

    // Raised mountain bluff at the back-left for the cave & waterfall
    const cliffDist = Math.sqrt((x - PEAK_X) * (x - PEAK_X) + (z - PEAK_Z) * (z - PEAK_Z));
    if (cliffDist < 18) {
      const t = 1 - cliffDist / 18;
      h += Math.pow(t, 1.7) * 12.2;
    }

    // Shallow pool basin at the base of the waterfall
    const pondDist = Math.sqrt((x - POOL_X) * (x - POOL_X) + (z - POOL_Z) * (z - POOL_Z));
    if (pondDist < 8.8) {
      const t = 1 - pondDist / 8.8;
      const smooth = t * t * (3 - 2 * t);
      const basinFloor = POOL_Y - 1.35 + (pondDist / 8.8) * 1.15;
      h = h * (1 - smooth) + basinFloor * smooth;
    }

    // Smooth drop-off into ocean
    if (normR > 0.92) {
      const edgeT = (normR - 0.92) / 0.23;
      h = h * (1 - edgeT) + (-3.5) * edgeT;
    }
    return h;
  }

  // Island Mesh with EXTRA VIVID GREEN Grass
  const islandGeo = new THREE.PlaneGeometry(110, 110, 96, 96);
  islandGeo.rotateX(-Math.PI / 2);
  const posAttr = islandGeo.attributes.position;
  const colors = [];
  const color = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getTerrainHeight(x, z);
    posAttr.setY(i, y);

    const r = Math.sqrt(x * x + z * z);
    const cliffDist = Math.sqrt((x - PEAK_X) * (x - PEAK_X) + (z - PEAK_Z) * (z - PEAK_Z));
    const pondDist = Math.sqrt((x - POOL_X) * (x - POOL_X) + (z - POOL_Z) * (z - POOL_Z));

    if (y < 0.15) {
      color.setHex(0xf2d99b);
    } else if (pondDist < 6.4 && y < 1.8) {
      color.setHex(0x89d6d0);
    } else if (cliffDist < 14 && y > 5.4) {
      const shade = 0.82 + Math.sin(x * 0.45 + z * 0.35) * 0.12;
      color.setRGB(0.52 * shade, 0.50 * shade, 0.48 * shade);
    } else if (y < 0.7) {
      const blend = (y - 0.15) / 0.55;
      const sand = new THREE.Color(0xf2d99b);
      const grass = new THREE.Color(0x28e63d);
      color.copy(sand).lerp(grass, blend);
    } else {
      const patch = (Math.sin(x * 0.16) * Math.cos(z * 0.16) + 1) * 0.5;
      const vividLow = new THREE.Color(0x16c92c);
      const vividHigh = new THREE.Color(0x4dff3b);
      color.copy(vividLow).lerp(vividHigh, patch);
      if (r < 12) color.offsetHSL(0, 0.05, 0.03);
    }
    colors.push(color.r, color.g, color.b);
  }
  islandGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  islandGeo.computeVertexNormals();

  const islandMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.02
  });
  const islandMesh = new THREE.Mesh(islandGeo, islandMat);
  islandMesh.receiveShadow = true;
  scene.add(islandMesh);

  // Ocean Water
  const waterGeo = new THREE.PlaneGeometry(420, 420, 32, 32);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0ec6e8,
    emissive: 0x054f6e,
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -0.35;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // Shared Materials
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8b8e91, roughness: 0.92, flatShading: true });
  const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x5c5f63, roughness: 0.95, flatShading: true });
  const caveInteriorMat = new THREE.MeshBasicMaterial({ color: 0x0c1b24 });

  const bushMatDark = new THREE.MeshStandardMaterial({ color: 0x1d9e32, roughness: 0.82, flatShading: true });
  const bushMatMid = new THREE.MeshStandardMaterial({ color: 0x2ec43e, roughness: 0.78, flatShading: true });
  const bushMatLight = new THREE.MeshStandardMaterial({ color: 0x4be050, roughness: 0.74, flatShading: true });
  const bushMats = [bushMatDark, bushMatMid, bushMatLight];
  const plantMatDark = new THREE.MeshStandardMaterial({ color: 0x168f2c, roughness: 0.7, flatShading: true });
  const plantMatBright = new THREE.MeshStandardMaterial({ color: 0x39db45, roughness: 0.65, flatShading: true });

  // Animated Waterfall Texture
  function createWaterfallTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, c.width, 0);
    grad.addColorStop(0, "rgba(95, 218, 250, 1.0)");
    grad.addColorStop(0.2, "rgba(148, 238, 255, 1.0)");
    grad.addColorStop(0.5, "rgba(195, 250, 255, 1.0)");
    grad.addColorStop(0.8, "rgba(148, 238, 255, 1.0)");
    grad.addColorStop(1, "rgba(95, 218, 250, 1.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    for (let i = 0; i < 42; i++) {
      const sx = Math.random() * c.width;
      const sy = Math.random() * c.height;
      const sw = 4 + Math.random() * 14;
      const sh = 60 + Math.random() * 180;
      const alpha = 0.25 + Math.random() * 0.45;
      ctx.fillStyle = "rgba(255, 255, 255, " + alpha.toFixed(2) + ")";
      ctx.fillRect(sx, sy, sw, sh);
      if (sy + sh > c.height) {
        ctx.fillRect(sx, sy - c.height, sw, sh);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1.8);
    return tex;
  }

  const waterfallTex = createWaterfallTexture();

  // Mountain Peak Cave, Waterfall & Base Pool
  const dirX = POOL_X - PEAK_X;
  const dirZ = POOL_Z - PEAK_Z;
  const flowAngle = Math.atan2(dirX, dirZ);

  const poolY = POOL_Y;
  const pondGeo = new THREE.CircleGeometry(6.9, 32);
  pondGeo.rotateX(-Math.PI / 2);
  const pondMat = new THREE.MeshStandardMaterial({
    color: 0x22e0ff,
    emissive: 0x0b7fa3,
    emissiveIntensity: 0.32,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.88
  });
  const pond = new THREE.Mesh(pondGeo, pondMat);
  pond.position.set(POOL_X, poolY, POOL_Z);
  pond.receiveShadow = true;
  scene.add(pond);

  const impactDistFromPeak = 12.6;
  const normX = dirX / Math.hypot(dirX, dirZ);
  const normZ = dirZ / Math.hypot(dirX, dirZ);
  const impactX = PEAK_X + normX * impactDistFromPeak;
  const impactZ = PEAK_Z + normZ * impactDistFromPeak;

  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide
  });
  const rippleRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.5, 24), rippleMat);
  rippleRing.rotation.x = -Math.PI / 2;
  rippleRing.position.set(impactX, poolY + 0.04, impactZ);
  scene.add(rippleRing);

  const rippleRing2 = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.0, 24), rippleMat.clone());
  rippleRing2.rotation.x = -Math.PI / 2;
  rippleRing2.position.set(impactX, poolY + 0.03, impactZ);
  scene.add(rippleRing2);

  // Cave Group at the mountain peak facing the pool
  const caveDistFromPeak = 2.6;
  const caveBaseX = PEAK_X + normX * caveDistFromPeak;
  const caveBaseZ = PEAK_Z + normZ * caveDistFromPeak;
  const caveBaseY = getTerrainHeight(PEAK_X, PEAK_Z) - 1.2;

  const caveGroup = new THREE.Group();
  caveGroup.position.set(caveBaseX, caveBaseY, caveBaseZ);
  caveGroup.rotation.y = flowAngle;

  const cavernHole = new THREE.Mesh(new THREE.CircleGeometry(2.55, 18), caveInteriorMat);
  cavernHole.scale.set(1.15, 0.95, 1);
  cavernHole.position.set(0, 0.25, -0.5);
  caveGroup.add(cavernHole);

  const cavernTunnel = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.55, 3.2, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x0a1720, side: THREE.BackSide })
  );
  cavernTunnel.rotation.x = Math.PI / 2;
  cavernTunnel.position.set(0, 0.25, -2.0);
  caveGroup.add(cavernTunnel);

  const archRocks = [
    { x: -2.9, y: -0.9, z: 0.2, s: 1.5, sx: 1.1, sy: 1.2, sz: 1.3, m: darkRockMat },
    { x: -2.8, y: 0.8, z: 0.3, s: 1.45, sx: 1.2, sy: 1.0, sz: 1.2, m: rockMat },
    { x: 2.9, y: -0.9, z: 0.2, s: 1.55, sx: 1.15, sy: 1.2, sz: 1.3, m: darkRockMat },
    { x: 2.8, y: 0.8, z: 0.3, s: 1.4, sx: 1.2, sy: 1.0, sz: 1.2, m: rockMat },
    { x: -1.6, y: 2.1, z: 0.35, s: 1.65, sx: 1.3, sy: 0.9, sz: 1.35, m: rockMat },
    { x: 0.0, y: 2.5, z: 0.45, s: 1.85, sx: 1.5, sy: 0.85, sz: 1.45, m: darkRockMat },
    { x: 1.6, y: 2.1, z: 0.35, s: 1.6, sx: 1.3, sy: 0.9, sz: 1.35, m: rockMat },
    { x: -2.1, y: 1.9, z: -1.4, s: 2.2, sx: 1.2, sy: 1.1, sz: 1.2, m: rockMat },
    { x: 0.0, y: 2.2, z: -1.6, s: 2.5, sx: 1.4, sy: 1.1, sz: 1.2, m: darkRockMat },
    { x: 2.1, y: 1.9, z: -1.4, s: 2.2, sx: 1.2, sy: 1.1, sz: 1.2, m: rockMat },
    { x: -2.1, y: -1.55, z: 0.65, s: 1.1, sx: 1.2, sy: 0.6, sz: 1.1, m: rockMat },
    { x: 2.1, y: -1.55, z: 0.65, s: 1.1, sx: 1.2, sy: 0.6, sz: 1.1, m: rockMat }
  ];
  archRocks.forEach((r, idx) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r.s, 0), r.m);
    m.position.set(r.x, r.y, r.z);
    m.scale.set(r.sx, r.sy, r.sz);
    m.rotation.set(idx * 0.4, idx * 0.7, idx * 0.25);
    m.castShadow = true;
    m.receiveShadow = true;
    caveGroup.add(m);
  });

  function makeBushCluster(scale, seed) {
    const bg = new THREE.Group();
    const puffs = [
      { x: 0, y: 0.42, z: 0, r: 0.62, sx: 1.15, sy: 0.85, sz: 1.05 },
      { x: -0.42, y: 0.3, z: 0.14, r: 0.44, sx: 1.0, sy: 0.85, sz: 1.0 },
      { x: 0.44, y: 0.28, z: -0.1, r: 0.46, sx: 1.05, sy: 0.8, sz: 0.95 },
      { x: 0.08, y: 0.68, z: 0.05, r: 0.36, sx: 1.1, sy: 0.78, sz: 1.0 }
    ];
    puffs.forEach((p, idx) => {
      const mat = bushMats[(seed + idx) % bushMats.length];
      const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r * scale, 0), mat);
      mesh.position.set(p.x * scale, p.y * scale, p.z * scale);
      mesh.scale.set(p.sx, p.sy, p.sz);
      mesh.rotation.set(seed * 0.7 + idx * 0.5, seed * 1.1 + idx * 0.8, idx * 0.3);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      bg.add(mesh);
    });
    return bg;
  }

  const caveBushes = [
    { x: -3.55, y: -1.45, z: 0.85, s: 1.15 }, { x: -2.45, y: -1.25, z: 1.2, s: 0.85 },
    { x: -3.7, y: 0.15, z: 0.55, s: 1.05 }, { x: -3.15, y: 1.55, z: 0.65, s: 0.95 },
    { x: 3.55, y: -1.45, z: 0.85, s: 1.2 }, { x: 2.5, y: -1.25, z: 1.22, s: 0.88 },
    { x: 3.65, y: 0.2, z: 0.55, s: 1.0 }, { x: 3.1, y: 1.55, z: 0.65, s: 0.92 },
    { x: -1.85, y: 2.7, z: 0.7, s: 1.15 }, { x: -0.55, y: 3.15, z: 0.82, s: 1.25 },
    { x: 0.8, y: 3.1, z: 0.78, s: 1.1 }, { x: 2.0, y: 2.65, z: 0.68, s: 1.05 },
    { x: -2.8, y: 2.85, z: -0.8, s: 1.2 }, { x: 2.7, y: 2.8, z: -0.85, s: 1.25 }
  ];
  caveBushes.forEach((b, idx) => {
    const bush = makeBushCluster(b.s, idx + 1);
    bush.position.set(b.x, b.y, b.z);
    caveGroup.add(bush);
  });

  // Thickened volumetric curved waterfall
  const localDrop = caveBaseY - (poolY - 0.35);
  const localRun = impactDistFromPeak - caveDistFromPeak;

  function evalWaterfallSpine(v) {
    let y, z;
    if (v < 0.22) {
      const t = v / 0.22;
      z = -1.6 + t * 2.25;
      y = -1.05 - t * t * 0.35;
    } else {
      const t = (v - 0.22) / 0.78;
      z = 0.65 + Math.pow(t, 0.65) * (localRun - 0.65);
      y = -1.4 - Math.pow(t, 1.85) * (localDrop - 1.4);
      if (t < 0.90) {
        const worldX = caveBaseX + normX * z;
        const worldZ = caveBaseZ + normZ * z;
        const minClearY = getTerrainHeight(worldX, worldZ) + 0.95 - caveBaseY;
        if (y < minClearY) y = minClearY;
      }
    }
    return { y, z };
  }

  function buildVolumetricWaterfallMesh(width, thickness, zOffset, opacity, segY, isOpaque) {
    const geo = new THREE.BoxGeometry(width, 1, thickness, 6, segY, 2);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const v = 0.5 - pos.getY(i);
      const px = pos.getX(i);
      const pzLocal = pos.getZ(i);
      const spine = evalWaterfallSpine(v);

      const vNext = Math.min(1, v + 0.015);
      const sNext = evalWaterfallSpine(vNext);
      let ty = sNext.y - spine.y;
      let tz = sNext.z - spine.z;
      const tLen = Math.hypot(ty, tz) || 1;
      ty /= tLen;
      tz /= tLen;
      const ny = tz;
      const nz = -ty;

      const centerBulge = (1 - Math.abs(px / (width * 0.5))) * 0.22;
      const depthShift = pzLocal + zOffset + centerBulge;

      pos.setXYZ(i, px, spine.y + ny * depthShift, spine.z + nz * depthShift);
      uv.setXY(i, (px / width) + 0.5, v);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map: waterfallTex,
      color: isOpaque ? 0x9cf0ff : 0xcbfaff,
      emissive: isOpaque ? 0x1ca3c7 : 0x3bc8e8,
      emissiveIntensity: isOpaque ? 0.36 : 0.45,
      transparent: !isOpaque,
      opacity: opacity,
      depthWrite: isOpaque,
      side: THREE.FrontSide,
      roughness: isOpaque ? 0.2 : 0.12
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = isOpaque;
    mesh.receiveShadow = true;
    return mesh;
  }

  const waterfallMain = buildVolumetricWaterfallMesh(3.45, 0.92, -0.1, 1.0, 24, true);
  const waterfallCrest = buildVolumetricWaterfallMesh(2.5, 0.18, 0.42, 0.62, 20, false);
  caveGroup.add(waterfallMain);
  caveGroup.add(waterfallCrest);

   // Terrain Rocks Under the Cascade Arc
  const underArcSteps = 7;
  for (let i = 0; i &lt; underArcSteps; i++) {
    const frac = (i + 0.5) / underArcSteps;
    const v = 0.22 + frac * 0.68;
    const spine = evalWaterfallSpine(v);
    const worldX = caveBaseX + normX * spine.z;
    const worldZ = caveBaseZ + normZ * spine.z;
    const groundLocalY = getTerrainHeight(worldX, worldZ) - caveBaseY;
    const gapHeight = Math.max(1.2, spine.y - groundLocalY);

    const coreRadius = Math.max(1.25, Math.min(2.35, gapHeight * 0.52 + 0.85));
    const coreRock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(coreRadius, 0),
      i % 2 === 0 ? darkRockMat : rockMat
    );
    coreRock.position.set(i % 2 === 0 ? -0.15 : 0.15, groundLocalY + gapHeight * 0.48 - 0.15, spine.z - 0.55);
    coreRock.scale.set(1.55, Math.max(0.85, (gapHeight * 0.65) / coreRadius), 1.35);
    coreRock.rotation.set(i * 0.6, i * 0.9, i * 0.35);
    coreRock.castShadow = true;
    coreRock.receiveShadow = true;
    caveGroup.add(coreRock);

    [-1, 1].forEach((side) =&gt; {
      const flankR = coreRadius * 0.78;
      const flankRock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(flankR, 0),
        side &lt; 0 ? rockMat : darkRockMat
      );
      flankRock.position.set(side * (1.75 + (i % 2) * 0.35), groundLocalY + gapHeight * 0.4 - 0.25, spine.z - 0.35 + side * 0.2);
      flankRock.scale.set(1.15, Math.max(0.8, (gapHeight * 0.55) / flankR), 1.25);
      flankRock.rotation.set(i * 0.45 + side * 0.5, i * 0.8, side * 0.3);
      flankRock.castShadow = true;
      flankRock.receiveShadow = true;
      caveGroup.add(flankRock);
    });
  }
  scene.add(caveGroup);

  // Boulders framing the base pool rim
  const rimAngles = [-2.4, -2.0, -1.6, 1.6, 2.0, 2.4, 2.8, -2.8];
  rimAngles.forEach((a, i) => {
    const worldA = flowAngle + a;
    const rad = 6.7 + (i % 2) * 0.6;
    const rx = POOL_X + Math.sin(worldA) * rad;
    const rz = POOL_Z + Math.cos(worldA) * rad;
    const ry = Math.max(poolY - 0.2, getTerrainHeight(rx, rz));
    const s = 0.7 + (i % 3) * 0.35;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 2 === 0 ? rockMat : darkRockMat);
    rock.position.set(rx, ry + s * 0.25, rz);
    rock.scale.set(1.25, 0.7, 1.05);
    rock.rotation.set(i * 0.5, i * 1.1, 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  });

  // Waterfall mist puffs
  const mistGroup = new THREE.Group();
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.58 });
  for (let i = 0; i < 10; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.75 + Math.random() * 0.75, 8, 8), mistMat);
    puff.position.set(
      impactX + (Math.random() - 0.5) * 3.8,
      poolY + 0.35 + Math.random() * 0.85,
      impactZ + (Math.random() - 0.5) * 2.6
    );
    puff.userData.baseY = puff.position.y;
    puff.userData.phase = Math.random() * Math.PI * 2;
    mistGroup.add(puff);
  }
  scene.add(mistGroup);

  // Palm Trees, Bushes, Tropical Plants, Rocks & Purple Flowers
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9c6b3f, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1fd933, roughness: 0.65 });
  const leafMatBright = new THREE.MeshStandardMaterial({ color: 0x4bff38, roughness: 0.6 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xc04dff, emissive: 0x4b0f75, emissiveIntensity: 0.25, roughness: 0.5 });

  function createPalmTree(x, z, scale) {
    const y = getTerrainHeight(x, z);
    if (y < 0.8) return;
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 4.2 * scale, 7), trunkMat);
    trunk.position.y = 2.1 * scale;
    trunk.rotation.z = (Math.random() - 0.5) * 0.16;
    trunk.castShadow = true;
    g.add(trunk);

    const top = new THREE.Group();
    top.position.set(trunk.rotation.z * -2.2 * scale, 4.1 * scale, 0);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.3;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.7 * scale, 3.0 * scale, 4), i % 2 === 0 ? leafMat : leafMatBright);
      frond.rotation.z = Math.PI * 0.42;
      frond.rotation.y = angle;
      frond.position.set(Math.cos(angle) * 1.15 * scale, 0.1 * scale, Math.sin(angle) * 1.15 * scale);
      frond.castShadow = true;
      top.add(frond);
    }
    g.add(top);
    g.position.set(x, y, z);
    scene.add(g);
  }

  const treeSpots = [
    [10, 8, 1.1], [15, -4, 1.25], [-16, 10, 1.05], [-20, 2, 1.3],
    [6, -15, 1.2], [20, 14, 1.0], [18, -14, 1.15], [-4, 19, 1.1],
    [12, 22, 0.95], [-14, -22, 1.35], [-22, -12, 1.2], [24, 2, 1.05],
    [27, -8, 1.15], [26, 12, 0.9], [16, 26, 1.2], [4, 27, 1.05],
    [-10, 26, 1.15], [-21, 19, 1.0], [-28, 8, 1.25], [-29, -4, 1.1],
    [-26, -19, 1.0], [12, -23, 1.1], [2, -26, 1.25], [22, -21, 1.05],
    [14, 15, 0.85], [-15, 18, 0.95]
  ];
  treeSpots.forEach(([x, z, s]) => {
    if (Math.hypot(x - POOL_X, z - POOL_Z) < 7.8) return;
    createPalmTree(x, z, s);
  });

  function createTropicalPlant(x, z, scale, seed) {
    const y = getTerrainHeight(x, z);
    if (y < 0.75) return;
    const g = new THREE.Group();
    const bladeCount = 5 + (seed % 3);
    for (let i = 0; i < bladeCount; i++) {
      const angle = (i / bladeCount) * Math.PI * 2 + (seed * 0.37);
      const tilt = 0.55 + (i % 2) * 0.28;
      const blade = new THREE.Mesh(
        new THREE.ConeGeometry(0.32 * scale, 1.35 * scale, 4),
        i % 2 === 0 ? plantMatDark : plantMatBright
      );
      blade.scale.set(1.0, 1.0, 0.32);
      blade.position.set(Math.cos(angle) * 0.42 * scale, 0.36 * scale, Math.sin(angle) * 0.42 * scale);
      blade.rotation.y = -angle + Math.PI / 2;
      blade.rotation.x = tilt;
      blade.castShadow = true;
      blade.receiveShadow = true;
      g.add(blade);
    }
    g.position.set(x, y, z);
    scene.add(g);
  }

  for (let i = 0; i < 28; i++) {
    const angle = i * 2.39996 + 0.5;
    const dist = 8.0 + Math.sqrt(i / 28) * 26.5;
    const bx = Math.cos(angle) * dist;
    const bz = Math.sin(angle) * dist;
    if (Math.hypot(bx - POOL_X, bz - POOL_Z) < 7.6) continue;
    if (Math.hypot(bx - PEAK_X, bz - PEAK_Z) < 6.2) continue;
    if (Math.hypot(bx - 2, bz - 6) < 3.6) continue;
    const by = getTerrainHeight(bx, bz);
    if (by < 0.72) continue;
    const bush = makeBushCluster(0.75 + (i % 4) * 0.18, i + 20);
    bush.position.set(bx, by - 0.08, bz);
    scene.add(bush);
  }

  for (let i = 0; i < 32; i++) {
    const angle = i * 1.97 + 0.9;
    const dist = 6.5 + Math.sqrt(i / 32) * 27.0;
    const px = Math.cos(angle) * dist;
    const pz = Math.sin(angle) * dist;
    if (Math.hypot(px - POOL_X, pz - POOL_Z) < 7.3) continue;
    if (Math.hypot(px - PEAK_X, pz - PEAK_Z) < 5.8) continue;
    if (Math.hypot(px - 2, pz - 6) < 3.2) continue;
    createTropicalPlant(px, pz, 0.78 + (i % 4) * 0.16, i + 50);
  }

  const poolPlantAngles = [-2.55, -2.15, -1.75, 1.7, 2.1, 2.55, 2.95, -2.95];
  poolPlantAngles.forEach((a, i) => {
    const worldA = flowAngle + a;
    const rad = 7.7 + (i % 2) * 0.7;
    const px = POOL_X + Math.sin(worldA) * rad;
    const pz = POOL_Z + Math.cos(worldA) * rad;
    createTropicalPlant(px, pz, 0.95 + (i % 2) * 0.2, i + 90);
  });

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + 0.3;
    const dist = 10 + (i % 5) * 5.2;
    const rx = Math.cos(angle) * dist;
    const rz = Math.sin(angle) * dist;
    if (Math.hypot(rx - POOL_X, rz - POOL_Z) < 8.5 || Math.hypot(rx - PEAK_X, rz - PEAK_Z) < 7.0) continue;
    const ry = getTerrainHeight(rx, rz);
    if (ry < 0.2) continue;
    const s = 0.6 + (i % 3) * 0.45;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
    rock.position.set(rx, ry + s * 0.35, rz);
    rock.scale.set(1.2, 0.75, 1.0);
    rock.rotation.set(i * 0.5, i * 1.1, 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }

  for (let i = 0; i < 40; i++) {
    const angle = i * 2.39996;
    const dist = 3.5 + Math.sqrt(i / 40) * 28;
    const fx = Math.cos(angle) * dist;
    const fz = Math.sin(angle) * dist;
    if (Math.hypot(fx - POOL_X, fz - POOL_Z) < 7.2) continue;
    const fy = getTerrainHeight(fx, fz);
    if (fy < 0.85) continue;
    const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), flowerMat);
    flower.position.set(fx, fy + 0.22, fz);
    scene.add(flower);
  }

  // Fluffy low-poly clouds
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + (j === 1 ? 1.4 : 0), 8, 8), cloudMat);
      puff.position.set((j - 1) * 2.5, j === 1 ? 0.6 : 0, 0);
      cg.add(puff);
    }
    cg.position.set((Math.random() - 0.5) * 140, 28 + Math.random() * 14, (Math.random() - 0.5) * 140);
    scene.add(cg);
  }

  MHI.ISLAND_RADIUS = ISLAND_RADIUS;
  MHI.POOL_X = POOL_X;
  MHI.POOL_Z = POOL_Z;
  MHI.poolY = poolY;
  MHI.normX = normX;
  MHI.normZ = normZ;
  MHI.caveBaseX = caveBaseX;
  MHI.caveBaseY = caveBaseY;
  MHI.caveBaseZ = caveBaseZ;
  MHI.getTerrainHeight = getTerrainHeight;
  MHI.waterMesh = waterMesh;
  MHI.waterfallTex = waterfallTex;
  MHI.rippleRing = rippleRing;
  MHI.rippleRing2 = rippleRing2;
  MHI.mistGroup = mistGroup;
})(window.MHI = window.MHI || {});
