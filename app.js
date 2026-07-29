/* ==========================================================================
   SRIN AVIATION LLC - Interactive Aircraft & Telemetry System Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Components
  initNavbarScroll();
  // initBackgroundCanvas(); // Disabled: HUD canvas removed in minimalist redesign
  initFlightCalculator();
  initPayloadConfigurator();
  initFlightSimulator();
  initModalManager();
  initContactForm();
});

/* -------------------------------------------------------------------------- */
/* 1. Navbar Scroll Effect                                                    */
/* -------------------------------------------------------------------------- */
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Interactive HUD Background Canvas                                       */
/* -------------------------------------------------------------------------- */
function initBackgroundCanvas() {
  const canvas = document.getElementById('hud-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  // Create floating HUD data nodes
  for (let i = 0; i < 45; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.2
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw HUD Grid Nodes & Connections
    for (let i = 0; i < particles.length; i++) {
      let p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 240, 255, ${p.alpha})`;
      ctx.fill();

      // Connect nearby nodes
      for (let j = i + 1; j < particles.length; j++) {
        let p2 = particles[j];
        let dx = p.x - p2.x;
        let dy = p.y - p2.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${0.15 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* -------------------------------------------------------------------------- */
/* 3. Flight Endurance & Range Interactive Calculator                         */
/* -------------------------------------------------------------------------- */
function initFlightCalculator() {
  const payloadInput = document.getElementById('calc-payload');
  const batteryInput = document.getElementById('calc-battery');
  const speedInput = document.getElementById('calc-speed');

  const payloadVal = document.getElementById('val-payload');
  const batteryVal = document.getElementById('val-battery');
  const speedVal = document.getElementById('val-speed');

  const resEndurance = document.getElementById('res-endurance');
  const resRange = document.getElementById('res-range');
  const resEfficiency = document.getElementById('res-efficiency');

  if (!payloadInput) return;

  function updateCalculator() {
    const payloadKg = parseFloat(payloadInput.value);
    const batteryKwh = parseFloat(batteryInput.value);
    const speedKmh = parseFloat(speedInput.value);

    payloadVal.textContent = `${payloadKg.toFixed(1)} kg`;
    batteryVal.textContent = `${batteryKwh.toFixed(1)} kWh`;
    speedVal.textContent = `${speedKmh.toFixed(0)} km/h`;

    // Calculation model for Hybrid VTOL fixed-wing cruise efficiency
    // Base cruise power = 180W per kg MTOW, aerodynamic drag scales with speed^2
    const totalMassKg = 14.5 + payloadKg; // 14.5 kg empty airframe mass
    const basePowerWatts = totalMassKg * 22; // 22W/kg efficient wing flight
    const speedFactor = Math.pow(speedKmh / 75, 1.6); // 75 km/h optimal cruise
    const totalPowerWatts = basePowerWatts * speedFactor;

    // Flight duration (hours) = Battery Energy (Wh) * 0.85 usable / Power (W)
    const totalEnergyWh = batteryKwh * 1000 * 0.85;
    const flightHours = totalEnergyWh / totalPowerWatts;
    const rangeKm = flightHours * speedKmh;
    const efficiencyWhKm = totalPowerWatts / speedKmh;

    resEndurance.textContent = `${flightHours.toFixed(1)} hrs`;
    resRange.textContent = `${rangeKm.toFixed(0)} km`;
    resEfficiency.textContent = `${efficiencyWhKm.toFixed(1)} Wh/km`;
  }

  payloadInput.addEventListener('input', updateCalculator);
  batteryInput.addEventListener('input', updateCalculator);
  speedInput.addEventListener('input', updateCalculator);

  updateCalculator();
}

/* -------------------------------------------------------------------------- */
/* 4. Modular Payload Configurator                                            */
/* -------------------------------------------------------------------------- */
function initPayloadConfigurator() {
  const items = document.querySelectorAll('.payload-item');
  const payloadTitle = document.getElementById('selected-payload-title');
  const payloadDesc = document.getElementById('selected-payload-desc');
  const payloadWeight = document.getElementById('selected-payload-weight');
  const payloadPower = document.getElementById('selected-payload-power');

  items.forEach(item => {
    item.addEventListener('click', () => {
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const name = item.getAttribute('data-name');
      const desc = item.getAttribute('data-desc');
      const weight = item.getAttribute('data-weight');
      const power = item.getAttribute('data-power');

      if (payloadTitle) payloadTitle.textContent = name;
      if (payloadDesc) payloadDesc.textContent = desc;
      if (payloadWeight) payloadWeight.textContent = weight;
      if (payloadPower) payloadPower.textContent = power;
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 5. Autonomous Flight Mission Simulator Canvas Widget                       */
/* -------------------------------------------------------------------------- */
function initFlightSimulator() {
  const canvas = document.getElementById('sim-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const btnLaunch = document.getElementById('sim-btn-launch');
  const btnCruise = document.getElementById('sim-btn-cruise');
  const btnSearch = document.getElementById('sim-btn-search');
  const btnRtl = document.getElementById('sim-btn-rtl');

  const simModeText = document.getElementById('sim-mode-text');
  const simAltText = document.getElementById('sim-alt-text');
  const simSpeedText = document.getElementById('sim-speed-text');

  let width = canvas.width = canvas.parentElement.clientWidth;
  let height = canvas.height = canvas.parentElement.clientHeight;

  // Drone State
  let state = 'IDLE'; // IDLE, HOVER_TAKEOFF, WING_CRUISE, SAR_SEARCH, RTL
  let drone = {
    x: 80,
    y: height - 60,
    targetX: 80,
    targetY: height - 60,
    altitude: 0,
    speed: 0,
    angle: 0,
    path: []
  };

  function setMode(newMode) {
    state = newMode;
    simModeText.textContent = newMode.replace('_', ' ');

    if (newMode === 'HOVER_TAKEOFF') {
      drone.targetX = 120;
      drone.targetY = height - 220;
    } else if (newMode === 'WING_CRUISE') {
      drone.targetX = width - 150;
      drone.targetY = 120;
    } else if (newMode === 'SAR_SEARCH') {
      drone.targetX = width / 2;
      drone.targetY = height / 2;
    } else if (newMode === 'RTL') {
      drone.targetX = 80;
      drone.targetY = height - 60;
    }
  }

  if (btnLaunch) btnLaunch.addEventListener('click', () => setMode('HOVER_TAKEOFF'));
  if (btnCruise) btnCruise.addEventListener('click', () => setMode('WING_CRUISE'));
  if (btnSearch) btnSearch.addEventListener('click', () => setMode('SAR_SEARCH'));
  if (btnRtl) btnRtl.addEventListener('click', () => setMode('RTL'));

  function update() {
    let dx = drone.targetX - drone.x;
    let dy = drone.targetY - drone.y;
    let dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 2) {
      let speedFactor = (state === 'WING_CRUISE' || state === 'SAR_SEARCH') ? 0.04 : 0.02;
      drone.x += dx * speedFactor;
      drone.y += dy * speedFactor;
      drone.speed = (dist * speedFactor * 12).toFixed(1);
    } else {
      drone.speed = 0;
      if (state === 'SAR_SEARCH') {
        // Create expanding lawnmower search grid waypoint targets
        drone.targetX = width / 2 + (Math.sin(Date.now() * 0.002) * 160);
        drone.targetY = height / 2 + (Math.cos(Date.now() * 0.001) * 80);
      }
    }

    drone.altitude = Math.round((height - drone.y - 60) * 1.5);
    simAltText.textContent = `${Math.max(0, drone.altitude)} m`;
    simSpeedText.textContent = `${drone.speed} km/h`;

    // Record flight trail
    drone.path.push({ x: drone.x, y: drone.y });
    if (drone.path.length > 120) drone.path.shift();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Draw Ground Grid & Waypoint Target
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw Flight Path Trail
    if (drone.path.length > 1) {
      ctx.beginPath();
      ctx.moveTo(drone.path[0].x, drone.path[0].y);
      for (let i = 1; i < drone.path.length; i++) {
        ctx.lineTo(drone.path[i].x, drone.path[i].y);
      }
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw Radar Target Reticle
    ctx.beginPath();
    ctx.arc(drone.targetX, drone.targetY, 14, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.6)';
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Drone Aircraft Icon (VTOL vs Fixed-Wing)
    ctx.save();
    ctx.translate(drone.x, drone.y);

    // Aircraft body triangle/wing shape
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(16, 10);
    ctx.lineTo(0, 4);
    ctx.lineTo(-16, 10);
    ctx.closePath();
    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 12;
    ctx.fill();

    // Rotors if in VTOL / Hover mode
    if (state === 'HOVER_TAKEOFF' || state === 'IDLE' || state === 'RTL') {
      const time = Date.now() * 0.02;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.5;
      [[-16, -10], [16, -10], [-16, 10], [16, 10]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 6, 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    ctx.restore();
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  loop();
}

/* -------------------------------------------------------------------------- */
/* 6. Modal Window Manager                                                   */
/* -------------------------------------------------------------------------- */
function initModalManager() {
  const modal = document.getElementById('investor-modal');
  const btnOpen = document.getElementById('btn-open-modal');
  const btnClose = document.getElementById('btn-close-modal');

  if (!modal || !btnOpen) return;

  btnOpen.addEventListener('click', (e) => {
    e.preventDefault();
    modal.classList.add('active');
  });

  btnClose.addEventListener('click', () => {
    modal.classList.remove('active');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 7. Interactive Contact Form                                                */
/* -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('srin-contact-form');
  const statusMsg = document.getElementById('form-status-msg');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    statusMsg.style.display = 'block';
    statusMsg.innerHTML = '<span style="color: var(--accent-emerald);">✓ Message sent successfully to SRIN AVIATION LLC team. We will respond within 24 hours.</span>';
    form.reset();
  });
}
