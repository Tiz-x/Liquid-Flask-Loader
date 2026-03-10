// ── Canvas liquid wave ──────────────────────
const cv   = document.getElementById('liquid-canvas');
const ctx  = cv.getContext('2d');
const W    = 160, H = 240;

// liquid color (RGBA components)
let lR = 0, lG = 212, lB = 255;

// fill progress: 0–1, cycles
let fillPct   = 0;
let fillDir   = 1;
let phase1    = 0;
let phase2    = 0;

// DOM
const pctLabel   = document.getElementById('pctLabel');
const blobScene  = document.getElementById('blobScene');

function draw() {
  requestAnimationFrame(draw);

  // advance fill
  fillPct += 0.003 * fillDir;
  if (fillPct >= 1) { fillPct = 1; fillDir = -1; }
  if (fillPct <= 0) { fillPct = 0; fillDir =  1; }

  phase1 += 0.04;
  phase2 += 0.027;

  // update % label
  pctLabel.innerHTML = Math.round(fillPct * 100) + '<sup>%</sup>';

  ctx.clearRect(0, 0, W, H);

  // water level inside flask
  // flask body starts ~70px from top, ends at ~238px
  const flaskTop    = 70;
  const flaskBottom = 236;
  const flaskHeight = flaskBottom - flaskTop;
  const waterLevel  = flaskBottom - fillPct * flaskHeight;

  // ── draw fill body ──
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(W, H);
  ctx.lineTo(W, waterLevel);
  ctx.lineTo(0, waterLevel);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, waterLevel, 0, H);
  grad.addColorStop(0,   `rgba(${lR},${lG},${lB},0.85)`);
  grad.addColorStop(.4,  `rgba(${lR},${lG},${lB},0.7)`);
  grad.addColorStop(1,   `rgba(${Math.max(lR-30,0)},${Math.max(lG-30,0)},${Math.max(lB-30,0)},0.95)`);
  ctx.fillStyle = grad;
  ctx.fill();

  // ── primary wave on surface ──
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, waterLevel);

  for (let x = 0; x <= W; x++) {
    const y = waterLevel
      + Math.sin((x / W) * Math.PI * 4 + phase1) * 5
      + Math.sin((x / W) * Math.PI * 2.3 + phase2) * 3.5;
    ctx.lineTo(x, y);
  }

  ctx.lineTo(W, H);
  ctx.closePath();

  const wgrad = ctx.createLinearGradient(0, waterLevel - 8, 0, waterLevel + 12);
  wgrad.addColorStop(0, `rgba(${lR},${lG},${lB},0.35)`);
  wgrad.addColorStop(1, `rgba(${lR},${lG},${lB},0.9)`);
  ctx.fillStyle = wgrad;
  ctx.fill();

  // ── secondary wave (foam) ──
  ctx.beginPath();
  for (let x = 0; x <= W; x++) {
    const y = waterLevel
      + Math.sin((x / W) * Math.PI * 3 + phase1 * .7 + 1.5) * 4
      + Math.sin((x / W) * Math.PI * 5 + phase2 * 1.2) * 2;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = `rgba(255,255,255,0.18)`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // ── foam dots ──
  for (let i = 0; i < 5; i++) {
    const fx = ((Math.sin(phase1 * .8 + i * 1.9) * .5 + .5)) * W;
    const fy = waterLevel
      + Math.sin((fx / W) * Math.PI * 4 + phase1) * 5
      + Math.sin((fx / W) * Math.PI * 2.3 + phase2) * 3.5 - 2;
    ctx.beginPath();
    ctx.arc(fx, fy, 1.5 + i * .3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.3 + i * .05})`;
    ctx.fill();
  }

  // ── inner glow reflection ──
  const refGrad = ctx.createLinearGradient(20, waterLevel, 50, waterLevel + 80);
  refGrad.addColorStop(0, `rgba(255,255,255,0.08)`);
  refGrad.addColorStop(1, `rgba(255,255,255,0)`);
  ctx.fillStyle = refGrad;
  ctx.fillRect(18, waterLevel, 22, Math.min(80, H - waterLevel));
}

draw();

// ── Color switcher ──────────────────────────
function setColor(el) {
  document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
  el.classList.add('active');

  const color = el.dataset.color;
  lR = parseInt(el.dataset.r);
  lG = parseInt(el.dataset.g);
  lB = parseInt(el.dataset.b);

  // update CSS var for blobs & drips
  blobScene.style.setProperty('--liq-color', color);

  // update bubble color
  document.querySelectorAll('.bubble').forEach(b => {
    b.style.background = `rgba(${lR},${lG},${lB},0.3)`;
  });
}