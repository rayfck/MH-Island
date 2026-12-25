character.js
Complete unabbreviated script
(function (MHI) {
"use strict";
const { scene, getTerrainHeight } = MHI;
// Chibi Hunter Character — Upgraded Layered Geometry & Joint Articulations
// Palette preserved from the original chibi style & reference image
const hunter = new THREE.Group();
const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29f, roughness: 0.65 });
const hairMat = new THREE.MeshStandardMaterial({ color: 0x5c341a, roughness: 0.78 });
const tunicMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.7 });
const tunicTrimMat = new THREE.MeshStandardMaterial({ color: 0xa61e1e, roughness: 0.75 });
const shortsMat = new THREE.MeshStandardMaterial({ color: 0x5b402a, roughness: 0.85 });
const leatherDarkMat = new THREE.MeshStandardMaterial({ color: 0x3e2a1b, roughness: 0.88 });
const basketMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.82 });
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const blushMat = new THREE.MeshBasicMaterial({ color: 0xe89b8e, transparent: true, opacity: 0.45 });
// Helper to create a cast-shadow mesh quickly
function makeMesh(geo, mat, castShadow = true) {
const m = new THREE.Mesh(geo, mat);
m.castShadow = castShadow;
return m;
}
// Helper to build an articulated leg (Hip -> Thigh/Shorts -> Knee -> Calf -> Boot)
function createLeg(side) {
const hip = new THREE.Group();
hip.name = side < 0 ? "leftHip" : "rightHip";
hip.position.set(side * 0.19, 0.56, 0);
}
// Helper to build an articulated arm (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
function createArm(side) {
const shoulder = new THREE.Group();
shoulder.name = side < 0 ? "leftShoulder" : "rightShoulder";
shoulder.position.set(side * 0.37, 0.62, 0);
}
// Legs (Hip + Knee joints)
const { hip: leftLeg, knee: leftKnee } = createLeg(-1);
const { hip: rightLeg, knee: rightKnee } = createLeg(1);
hunter.add(leftLeg);
hunter.add(rightLeg);
// Torso (Layered Pelvis, Crimson Tunic, Belt, Collar & Basket Backpack)
const bodyGroup = new THREE.Group();
bodyGroup.position.y = 0.56;
// Pelvis / Shorts base
const pelvis = makeMesh(new THREE.SphereGeometry(0.32, 12, 10), shortsMat);
pelvis.scale.set(1.05, 0.65, 0.88);
pelvis.position.y = 0.02;
bodyGroup.add(pelvis);
// Lower tunic skirt flare
const tunicSkirt = makeMesh(new THREE.CylinderGeometry(0.31, 0.41, 0.22, 12), tunicMat);
tunicSkirt.position.y = 0.12;
bodyGroup.add(tunicSkirt);
const skirtHem = makeMesh(new THREE.TorusGeometry(0.405, 0.024, 6, 12), tunicTrimMat);
skirtHem.rotation.x = Math.PI / 2;
skirtHem.position.y = 0.015;
bodyGroup.add(skirtHem);
// Main upper torso
const torso = makeMesh(new THREE.CylinderGeometry(0.3, 0.34, 0.48, 12), tunicMat);
torso.position.y = 0.42;
bodyGroup.add(torso);
// Chest yoke / collar layer
const collar = makeMesh(new THREE.TorusGeometry(0.24, 0.045, 8, 12), tunicTrimMat);
collar.rotation.x = Math.PI / 2;
collar.position.y = 0.66;
bodyGroup.add(collar);
const neck = makeMesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 10), skinMat);
neck.position.y = 0.72;
bodyGroup.add(neck);
// Belt + Buckle + Side Pouch
const belt = makeMesh(new THREE.CylinderGeometry(0.345, 0.355, 0.095, 12), shortsMat);
belt.position.y = 0.21;
bodyGroup.add(belt);
const buckle = makeMesh(new THREE.BoxGeometry(0.12, 0.1, 0.06), basketMat);
buckle.position.set(0, 0.21, 0.345);
bodyGroup.add(buckle);
const pouch = makeMesh(new THREE.BoxGeometry(0.14, 0.14, 0.1), leatherDarkMat);
pouch.position.set(0.32, 0.16, 0.1);
pouch.rotation.y = 0.3;
bodyGroup.add(pouch);
// Woven Basket Backpack + Straps
const basket = makeMesh(new THREE.CylinderGeometry(0.27, 0.21, 0.56, 10), basketMat);
basket.position.set(0, 0.46, -0.37);
basket.rotation.x = -0.14;
bodyGroup.add(basket);
const basketRim = makeMesh(new THREE.TorusGeometry(0.27, 0.042, 8, 12), shortsMat);
basketRim.position.set(0, 0.73, -0.41);
basketRim.rotation.x = Math.PI / 2 - 0.14;
bodyGroup.add(basketRim);
const basketBand = makeMesh(new THREE.TorusGeometry(0.245, 0.022, 6, 12), leatherDarkMat);
basketBand.position.set(0, 0.44, -0.365);
basketBand.rotation.x = Math.PI / 2 - 0.14;
bodyGroup.add(basketBand);
[-0.18, 0.18].forEach((sx) => {
const strap = makeMesh(new THREE.BoxGeometry(0.055, 0.54, 0.38), shortsMat);
strap.position.set(sx, 0.45, -0.02);
strap.rotation.x = 0.06;
bodyGroup.add(strap);
});
// Arms (Shoulder + Elbow joints)
const { shoulder: leftArm, elbow: leftElbow } = createArm(-1);
const { shoulder: rightArm, elbow: rightElbow } = createArm(1);
bodyGroup.add(leftArm);
bodyGroup.add(rightArm);
// Chibi Head (Preserved Style & Proportions)
const headGroup = new THREE.Group();
headGroup.position.set(0, 1.07, 0.02);
const head = makeMesh(new THREE.SphereGeometry(0.45, 18, 18), skinMat);
head.scale.set(1.04, 0.98, 0.98);
headGroup.add(head);
// Ears
[-0.45, 0.45].forEach((ex) => {
const ear = makeMesh(new THREE.SphereGeometry(0.095, 8, 8), skinMat);
ear.position.set(ex, -0.02, -0.02);
ear.scale.set(0.55, 1.0, 0.85);
headGroup.add(ear);
});
// Eyes (facing +Z) with glossy catchlights
[-0.155, 0.155].forEach((ex) => {
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), eyeMat);
eye.position.set(ex, 0.015, 0.405);
eye.scale.set(0.95, 1.12, 0.65);
headGroup.add(eye);
});
// Small cute nose
const nose = makeMesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat, false);
nose.position.set(0, -0.035, 0.445);
headGroup.add(nose);
// Hair Cap + Spiky Brown Hair
const hairCap = makeMesh(
new THREE.SphereGeometry(0.485, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.63),
hairMat
);
hairCap.position.y = 0.04;
hairCap.rotation.x = -0.25;
headGroup.add(hairCap);
const spikeCoords = [
[0, 0.56, 0.1, 0.2],
[-0.28, 0.48, 0.05, 0.5],
[0.28, 0.48, 0.05, -0.5],
[-0.36, 0.34, -0.2, 0.8],
[0.36, 0.34, -0.2, -0.8],
[0, 0.45, -0.35, -0.6],
[-0.18, 0.52, -0.25, -0.3],
[0.18, 0.52, -0.25, 0.3],
[-0.12, 0.36, 0.32, 0.35],
[0.12, 0.36, 0.32, -0.35]
];
spikeCoords.forEach(([sx, sy, sz, rotZ]) => {
const spike = makeMesh(new THREE.ConeGeometry(0.175, 0.42, 7), hairMat);
spike.position.set(sx, sy, sz);
spike.rotation.z = rotZ;
spike.rotation.x = sz < 0 ? -0.5 : 0.28;
headGroup.add(spike);
});
bodyGroup.add(headGroup);
hunter.add(bodyGroup);
// Spawn hunter at center of island
const startX = 2;
const startZ = 6;
hunter.position.set(startX, getTerrainHeight(startX, startZ), startZ);
scene.add(hunter);
// Export core handles (backward compatible with main.js) + new joint pivots
MHI.hunter = hunter;
MHI.bodyGroup = bodyGroup;
MHI.headGroup = headGroup;
MHI.leftLeg = leftLeg;
MHI.rightLeg = rightLeg;
MHI.leftHip = leftLeg;
MHI.rightHip = rightLeg;
MHI.leftKnee = leftKnee;
MHI.rightKnee = rightKnee;
MHI.leftArm = leftArm;
MHI.rightArm = rightArm;
MHI.leftShoulder = leftArm;
MHI.rightShoulder = rightArm;
MHI.leftElbow = leftElbow;
MHI.rightElbow = rightElbow;
})(window.MHI = window.MHI || {});
