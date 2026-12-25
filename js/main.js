(function (MHI) {
  "use strict";

  const {
    renderer, scene, camera,
    ISLAND_RADIUS, getTerrainHeight,
    waterMesh, waterfallTex, rippleRing, rippleRing2, mistGroup,
    hunter, leftLeg, rightLeg, leftArm, rightArm, bodyGroup,
    updateDayNight,
    input
  } = MHI;

  // Physics & Animation Loop
  let velY = 0;
  let grounded = true;
  let walkPhase = 0;
  const clock = new THREE.Clock();
  const targetCamPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';

export async function initPhysics(scene) {
  await RAPIER.init();

  const gravity = { x: 0.0, y: -9.81, z: 0.0 };
  const world = new RAPIER.World(gravity);

  // Ensure world matrices are up to date before computing Box3 bounds
  scene.updateMatrixWorld(true);

  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();

  const colliders = [];

  scene.traverse((child) =&gt; {
    if (!child.isMesh) return;

    const name = child.name.toLowerCase();
    const isTreeTrunk = name.includes('trunk');
    const isRock = name.includes('rock') || name.includes('boulder') || name.includes('stone');

    if (!isTreeTrunk &amp;&amp; !isRock) return;

    box.setFromObject(child);
    box.getSize(size);
    box.getCenter(center);

    // Rapier cuboid takes half-extents (size / 2)
    const hx = Math.max(size.x / 2, 0.01);
    const hy = Math.max(size.y / 2, 0.01);
    const hz = Math.max(size.z / 2, 0.01);

    const bodyDesc = RAPIER.RigidBodyDesc.fixed()
      .setTranslation(center.x, center.y, center.z);
    const rigidBody = world.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cuboid(hx, hy, hz);
    const collider = world.createCollider(colliderDesc, rigidBody);

    colliders.push({ mesh: child, rigidBody, collider });
  });

  return { world, colliders };
}

// Call inside your Three.js animation loop (fixed timestep recommended):
// const PHYSICS_DT = 1 / 60;
// world.timestep = PHYSICS_DT;
// world.step();

    // Gather movement input
    let moveX = input.joyInput.x;
    let moveZ = input.joyInput.y;
    if (input.keys["KeyW"] || input.keys["ArrowUp"]) moveZ -= 1;
    if (input.keys["KeyS"] || input.keys["ArrowDown"]) moveZ += 1;
    if (input.keys["KeyA"] || input.keys["ArrowLeft"]) moveX -= 1;
    if (input.keys["KeyD"] || input.keys["ArrowRight"]) moveX += 1;

    const inputMag = Math.min(1, Math.hypot(moveX, moveZ));
    const sprinting = !!(input.keys["ShiftLeft"] || input.keys["ShiftRight"] || input.touchSprint);
    const speed = (sprinting ? 11.5 : 6.8) * inputMag;

    if (inputMag > 0.05) {
      const forwardX = -Math.sin(input.camYaw);
      const forwardZ = -Math.cos(input.camYaw);
      const rightX = Math.cos(input.camYaw);
      const rightZ = -Math.sin(input.camYaw);

      const dirX = forwardX * (-moveZ) + rightX * moveX;
      const dirZ = forwardZ * (-moveZ) + rightZ * moveX;
      const len = Math.hypot(dirX, dirZ) || 1;
      const nx = dirX / len;
      const nz = dirZ / len;

      const nextX = hunter.position.x + nx * speed * dt;
      const nextZ = hunter.position.z + nz * speed * dt;
      if (Math.hypot(nextX, nextZ) < ISLAND_RADIUS - 2.0) {
        hunter.position.x = nextX;
        hunter.position.z = nextZ;
      }

      const targetAngle = Math.atan2(nx, nz);
      let diff = targetAngle - hunter.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      hunter.rotation.y += diff * Math.min(1, dt * 12);
    }

    // Jump & Gravity
    if (input.jumpPressed && grounded) {
      velY = 10.2;
      grounded = false;
    }
    input.jumpPressed = false;

    velY -= 26 * dt;
    hunter.position.y += velY * dt;

    const groundY = getTerrainHeight(hunter.position.x, hunter.position.z);
    if (hunter.position.y <= groundY) {
      hunter.position.y = groundY;
      velY = 0;
      grounded = true;
    }

    // Walk / Run / Idle Animations
    if (inputMag > 0.05 && grounded) {
      walkPhase += dt * (sprinting ? 14 : 9);
      const swing = Math.sin(walkPhase) * (sprinting ? 0.8 : 0.55);
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.85;
      rightArm.rotation.x = swing * 0.85;
      bodyGroup.position.y = 0.55 + Math.abs(Math.sin(walkPhase)) * 0.08;
    } else if (!grounded) {
      leftLeg.rotation.x = 0.35;
      rightLeg.rotation.x = -0.35;
      leftArm.rotation.x = -0.6;
      rightArm.rotation.x = -0.6;
      bodyGroup.position.y = 0.55;
    } else {
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x *= 0.85;
      rightArm.rotation.x *= 0.85;
      bodyGroup.position.y = 0.55 + Math.sin(elapsed * 2.5) * 0.025;
    }

    // Animate ocean, flowing waterfall texture, ripples & mist
    waterMesh.position.y = -0.35 + Math.sin(elapsed * 1.4) * 0.08;
    waterfallTex.offset.y = (elapsed * 1.15) % 1;

    const s1 = 1.0 + (elapsed * 0.7) % 1.1;
    rippleRing.scale.set(s1, s1, 1);
    rippleRing.material.opacity = Math.max(0, 0.58 * (1 - (s1 - 1.0) / 1.1));

    const s2 = 1.0 + ((elapsed * 0.7 + 0.55) % 1.1);
    rippleRing2.scale.set(s2, s2, 1);
    rippleRing2.material.opacity = Math.max(0, 0.45 * (1 - (s2 - 1.0) / 1.1));

    mistGroup.children.forEach((p) => {
      p.position.y = p.userData.baseY + Math.sin(elapsed * 2.2 + p.userData.phase) * 0.28;
    });

    // Update day-night cycle and fireflies
    updateDayNight(elapsed);

    // Smooth Third-Person Follow Camera
    lookTarget.set(hunter.position.x, hunter.position.y + 1.5, hunter.position.z);
    const horiz = Math.cos(input.camPitch) * input.camDist;
    const vert = Math.sin(input.camPitch) * input.camDist;
    targetCamPos.set(
      lookTarget.x + Math.sin(input.camYaw) * horiz,
      lookTarget.y + vert,
      lookTarget.z + Math.cos(input.camYaw) * horiz
    );
    const camGround = getTerrainHeight(targetCamPos.x, targetCamPos.z) + 0.8;
    if (targetCamPos.y < camGround) targetCamPos.y = camGround;

    camera.position.lerp(targetCamPos, Math.min(1, dt * 8));
    camera.lookAt(lookTarget);

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
})(window.MHI = window.MHI || {});
