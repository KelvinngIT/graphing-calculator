const canvas = document.getElementById('graph');
const ctx = canvas.getContext('2d');
const formulaInput = document.getElementById('formula');
const plotBtn = document.getElementById('plotBtn');
const clearBtn = document.getElementById('clearBtn');

// Graph settings
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PADDING = 40;

// Visible range (you can change these)
let xMin = -10;
let xMax = 10;
let yMin = -6;
let yMax = 6;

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

  // Grid lines
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;

  // Vertical grid lines
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
    const cx = toCanvasX(x);
    ctx.beginPath();
    ctx.moveTo(cx, PADDING);
    ctx.lineTo(cx, HEIGHT - PADDING);
    ctx.stroke();
  }

  // Horizontal grid lines
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
    const cy = toCanvasY(y);
    ctx.beginPath();
    ctx.moveTo(PADDING, cy);
    ctx.lineTo(WIDTH - PADDING, cy);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = '#4a5568';
  ctx.lineWidth = 2;

  // X-axis
  const y0 = toCanvasY(0);
  ctx.beginPath();
  ctx.moveTo(PADDING, y0);
  ctx.lineTo(WIDTH - PADDING, y0);
  ctx.stroke();

  // Y-axis
  const x0 = toCanvasX(0);
  ctx.beginPath();
  ctx.moveTo(x0, PADDING);
  ctx.lineTo(x0, HEIGHT - PADDING);
  ctx.stroke();

  // Axis labels
  ctx.fillStyle = '#2d3748';
  ctx.font = '12px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // X labels
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
    if (x === 0) continue;
    const cx = toCanvasX(x);
    ctx.fillText(x.toString(), cx, y0 + 6);
  }

  // Y labels
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
    if (y === 0) continue;
    const cy = toCanvasY(y);
    ctx.fillText(y.toString(), x0 - 8, cy);
  }

  // Origin label
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText('0', x0 - 8, y0 + 4);
}

function safeEval(expr, x) {
  // Replace common math functions and constants
  let code = expr
    .replace(/\^/g, '**')                     // power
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

  // Only allow safe characters
  if (!/^[0-9x+\-*/().,\sMath]*$/.test(code.replace(/Math\.\w+/g, ''))) {
    throw new Error('Invalid characters in formula');
  }

  try {
    // Create a function that only has access to Math and x
    const fn = new Function('x', `with(Math) { return ${code}; }`);
    return fn(x);
  } catch (e) {
    throw new Error('Could not evaluate formula');
  }
}

function plotFunction(formula) {
  drawGrid();

  ctx.strokeStyle = '#e53e3e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  const steps = 800;
  let firstPoint = true;

  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    let y;

    try {
      y = safeEval(formula, x);
    } catch (e) {
      firstPoint = true;
      continue;
    }

    if (!isFinite(y)) {
      firstPoint = true;
      continue;
    }

    const cx = toCanvasX(x);
    const cy = toCanvasY(y);

    // Skip if way outside the canvas
    if (cy < -100 || cy > HEIGHT + 100) {
      firstPoint = true;
      continue;
    }

    if (firstPoint) {
      ctx.moveTo(cx, cy);
      firstPoint = false;
    } else {
      ctx.lineTo(cx, cy);
    }
  }

  ctx.stroke();
}

// Event listeners
plotBtn.addEventListener('click', () => {
  const formula = formulaInput.value.trim();
  if (!formula) return;

  try {
    plotFunction(formula);
  } catch (err) {
    alert('Error: ' + err.message);
  }
});

clearBtn.addEventListener('click', () => {
  drawGrid();
});

formulaInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    plotBtn.click();
  }
});

// Initial draw
drawGrid();
plotFunction(formulaInput.value);
