const canvas = document.getElementById('graph');
const ctx = canvas.getContext('2d');
const formulaInput = document.getElementById('formula');
const plotBtn = document.getElementById('plotBtn');
const clearBtn = document.getElementById('clearBtn');
const plotQuadraticBtn = document.getElementById('plotQuadratic');

const coefA = document.getElementById('coefA');
const coefB = document.getElementById('coefB');
const coefC = document.getElementById('coefC');

// Graph settings
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PADDING = 40;

let xMin = -10;
let xMax = 10;
let yMin = -8;
let yMax = 8;

function toCanvasX(x) {
  return PADDING + ((x - xMin) / (xMax - xMin)) * (WIDTH - 2 * PADDING);
}

function toCanvasY(y) {
  return HEIGHT - PADDING - ((y - yMin) / (yMax - yMin)) * (HEIGHT - 2 * PADDING);
}

function drawGrid() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Light grid
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;

  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
    const cx = toCanvasX(x);
    ctx.beginPath();
    ctx.moveTo(cx, PADDING);
    ctx.lineTo(cx, HEIGHT - PADDING);
    ctx.stroke();
  }

  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
    const cy = toCanvasY(y);
    ctx.beginPath();
    ctx.moveTo(PADDING, cy);
    ctx.lineTo(WIDTH - PADDING, cy);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = '#4a5568';
  ctx.lineWidth = 2.2;

  const y0 = toCanvasY(0);
  ctx.beginPath();
  ctx.moveTo(PADDING, y0);
  ctx.lineTo(WIDTH - PADDING, y0);
  ctx.stroke();

  const x0 = toCanvasX(0);
  ctx.beginPath();
  ctx.moveTo(x0, PADDING);
  ctx.lineTo(x0, HEIGHT - PADDING);
  ctx.stroke();

  // Labels
  ctx.fillStyle = '#2d3748';
  ctx.font = '12px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
    if (x === 0) continue;
    ctx.fillText(x.toString(), toCanvasX(x), y0 + 6);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
    if (y === 0) continue;
    ctx.fillText(y.toString(), x0 - 8, toCanvasY(y));
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText('0', x0 - 8, y0 + 4);
}

function safeEval(expr, x) {
  let code = expr
    .replace(/\^/g, '**')
    .replace(/\bsin\b/g, 'Math.sin')
    .replace(/\bcos\b/g, 'Math.cos')
    .replace(/\btan\b/g, 'Math.tan')
    .replace(/\bsqrt\b/g, 'Math.sqrt')
    .replace(/\babs\b/g, 'Math.abs')
    .replace(/\blog\b/g, 'Math.log10')
    .replace(/\bln\b/g, 'Math.log')
    .replace(/\bexp\b/g, 'Math.exp')
    .replace(/\bpi\b/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E');

  // Basic safety check
  if (/[^0-9x+\-*/().,\sMath]/.test(code.replace(/Math\.\w+/g, ''))) {
    throw new Error('Invalid characters in formula');
  }

  try {
    const fn = new Function('x', `with (Math) { return (${code}); }`);
    return fn(x);
  } catch (e) {
    throw new Error('Could not evaluate formula');
  }
}

function plotFunction(formula) {
  drawGrid();

  ctx.strokeStyle = '#e53e3e';
  ctx.lineWidth = 2.8;
  ctx.beginPath();

  const steps = 900;
  let started = false;

  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    let y;

    try {
      y = safeEval(formula, x);
    } catch (e) {
      started = false;
      continue;
    }

    if (!isFinite(y)) {
      started = false;
      continue;
    }

    const cx = toCanvasX(x);
    const cy = toCanvasY(y);

    if (cy < -50 || cy > HEIGHT + 50) {
      started = false;
      continue;
    }

    if (!started) {
      ctx.moveTo(cx, cy);
      started = true;
    } else {
      ctx.lineTo(cx, cy);
    }
  }

  ctx.stroke();
}

// ===== Event Listeners =====

// Plot free formula
plotBtn.addEventListener('click', () => {
  const formula = formulaInput.value.trim();
  if (!formula) return;

  try {
    plotFunction(formula);
  } catch (err) {
    alert(err.message);
  }
});

// Plot Quadratic from a, b, c
plotQuadraticBtn.addEventListener('click', () => {
  const a = parseFloat(coefA.value) || 0;
  const b = parseFloat(coefB.value) || 0;
  const c = parseFloat(coefC.value) || 0;

  // Build formula string: a*x^2 + b*x + c
  let formula = '';

  if (a !== 0) {
    formula += (a === 1 ? '' : a === -1 ? '-' : a) + 'x^2';
  }

  if (b !== 0) {
    if (formula && b > 0) formula += '+';
    formula += (b === 1 ? '' : b === -1 ? '-' : b) + 'x';
  }

  if (c !== 0) {
    if (formula && c > 0) formula += '+';
    formula += c;
  }

  if (!formula) formula = '0';

  // Also put it in the free formula box so user can see it
  formulaInput.value = formula;

  try {
    plotFunction(formula);
  } catch (err) {
    alert(err.message);
  }
});

clearBtn.addEventListener('click', () => {
  drawGrid();
});

formulaInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') plotBtn.click();
});

// Also allow Enter on a/b/c inputs
[coefA, coefB, coefC].forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') plotQuadraticBtn.click();
  });
});

// Initial draw
drawGrid();
plotFunction('x^2');   // default example
