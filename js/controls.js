(function (MHI) {
  "use strict";

  const { canvas } = MHI;

  // Input State
  const input = {
    keys: {},
    jumpPressed: false,
    touchSprint: false,
    joyInput: { x: 0, y: 0 },
    camYaw: 0,
    camPitch: 0.38,
    camDist: 9.5
  };

  window.addEventListener("keydown", (e) => {
    input.keys[e.code] = true;
    if (e.code === "Space") { input.jumpPressed = true; e.preventDefault(); }
  });
  window.addEventListener("keyup", (e) => { input.keys[e.code] = false; });

  // Camera orbit state
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let activeOrbitPointerId = null;

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    activeOrbitPointerId = e.pointerId;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!isDragging || e.pointerId !== activeOrbitPointerId) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    input.camYaw -= dx * 0.0065;
    input.camPitch = Math.max(0.12, Math.min(1.15, input.camPitch + dy * 0.0055));
  });
  window.addEventListener("pointerup", (e) => {
    if (e.pointerId === activeOrbitPointerId) {
      isDragging = false;
      activeOrbitPointerId = null;
    }
  });
  window.addEventListener("wheel", (e) => {
    input.camDist = Math.max(4.5, Math.min(20, input.camDist + e.deltaY * 0.01));
  }, { passive: true });

  // Mobile Virtual Joystick
  const joyZone = document.getElementById("joystick-zone");
  const joyKnob = document.getElementById("joystick-knob");
  let joyPointerId = null;

  function updateJoy(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    input.joyInput.x = dx / maxR;
    input.joyInput.y = dy / maxR;
  }

  joyZone.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    joyPointerId = e.pointerId;
    updateJoy(e.clientX, e.clientY);
  });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerId === joyPointerId) updateJoy(e.clientX, e.clientY);
  });
  window.addEventListener("pointerup", (e) => {
    if (e.pointerId === joyPointerId) {
      joyPointerId = null;
      input.joyInput.x = 0;
      input.joyInput.y = 0;
      joyKnob.style.transform = "translate(-50%, -50%)";
    }
  });

  const btnJump = document.getElementById("btn-jump");
  btnJump.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    input.jumpPressed = true;
    btnJump.classList.add("active");
  });
  btnJump.addEventListener("pointerup", () => btnJump.classList.remove("active"));

  const btnSprint = document.getElementById("btn-sprint");
  btnSprint.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    input.touchSprint = !input.touchSprint;
    btnSprint.classList.toggle("active", input.touchSprint);
  });

  MHI.input = input;
})(window.MHI = window.MHI || {});
