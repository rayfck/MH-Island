(function (MHI) {
  "use strict";

  const { scene, getTerrainHeight } = MHI;

  // Chibi Hunter Character
  const hunter = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29f, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x5c341a, roughness: 0.78 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.7 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x5b402a, roughness: 0.85 });
  const basketMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.82 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.55, 0);
  const lLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.55, 8), skinMat);
  lLegMesh.position.y = -0.25;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  const lShort = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.24, 8), shortsMat);
  lShort.position.y = -0.08;
  leftLeg.add(lShort);
  hunter.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, 0.55, 0);
  const rLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.55, 8), skinMat);
  rLegMesh.position.y = -0.25;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  const rShort = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.24, 8), shortsMat);
  rShort.position.y = -0.08;
  rightLeg.add(rShort);
  hunter.add(rightLeg);

  // Torso (Crimson Tunic)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.55;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.72, 10), tunicMat);
  torso.position.y = 0.36;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Belt
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.39, 0.1, 10), shortsMat);
  belt.position.y = 0.22;
  bodyGroup.add(belt);

  // Woven Basket Backpack
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.56, 8), basketMat);
  basket.position.set(0, 0.46, -0.38);
  basket.rotation.x = -0.15;
  basket.castShadow = true;
  bodyGroup.add(basket);
  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 6, 10), shortsMat);
  basketRim.position.set(0, 0.73, -0.42);
  basketRim.rotation.x = Math.PI / 2 - 0.15;
  bodyGroup.add(basketRim);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.38, 0.62, 0);
  const lArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.5, 8), skinMat);
  lArmMesh.position.y = -0.22;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.38, 0.62, 0);
  const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.5, 8), skinMat);
  rArmMesh.position.y = -0.22;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);
  bodyGroup.add(rightArm);

  // Chibi Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.08, 0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 16), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes (facing +Z)
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
  leftEye.position.set(-0.16, 0.02, 0.41);
  headGroup.add(leftEye);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
  rightEye.position.set(0.16, 0.02, 0.41);
  headGroup.add(rightEye);

  // Hair Cap + Spiky Brown Hair
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.49, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCap.position.y = 0.04;
  hairCap.rotation.x = -0.25;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  const spikeCoords = [
    [0, 0.56, 0.1, 0.2], [-0.28, 0.48, 0.05, 0.5], [0.28, 0.48, 0.05, -0.5],
    [-0.36, 0.34, -0.2, 0.8], [0.36, 0.34, -0.2, -0.8], [0, 0.45, -0.35, -0.6],
    [-0.18, 0.52, -0.25, -0.3], [0.18, 0.52, -0.25, 0.3]
  ];
  spikeCoords.forEach(([sx, sy, sz, rotZ]) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 6), hairMat);
    spike.position.set(sx, sy, sz);
    spike.rotation.z = rotZ;
    spike.rotation.x = sz < 0 ? -0.5 : 0.25;
    spike.castShadow = true;
    headGroup.add(spike);
  });

  bodyGroup.add(headGroup);
  hunter.add(bodyGroup);

  // Spawn hunter at center of island
  const startX = 2;
  const startZ = 6;
  hunter.position.set(startX, getTerrainHeight(startX, startZ), startZ);
  scene.add(hunter);

  MHI.hunter = hunter;
  MHI.leftLeg = leftLeg;
  MHI.rightLeg = rightLeg;
  MHI.leftArm = leftArm;
  MHI.rightArm = rightArm;
  MHI.bodyGroup = bodyGroup;
})(window.MHI = window.MHI || {});
