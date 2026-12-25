(function (MHI) {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x6fd3ff);
  scene.fog = new THREE.FogExp2(0x8de0ff, 0.0065);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 400);

  // Lighting (bright, cheerful tropical daylight)
  const hemiLight = new THREE.HemisphereLight(0xc8f4ff, 0x2fd639, 0.9);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6dc, 1.35);
  sunLight.position.set(45, 70, 35);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 180;
  const d = 55;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x9be2ff, 0.35);
  fillLight.position.set(-40, 25, -35);
  scene.add(fillLight);

  MHI.canvas = canvas;
  MHI.renderer = renderer;
  MHI.scene = scene;
  MHI.camera = camera;
  MHI.hemiLight = hemiLight;
  MHI.sunLight = sunLight;
  MHI.fillLight = fillLight;
})(window.MHI = window.MHI || {});
