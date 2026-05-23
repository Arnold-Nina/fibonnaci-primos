// script.js
// Herramienta educativa: Fibonacci + niveles de retroceso + proyecciones simples

// Ratios Fibonacci comunes para retrocesos
const FIB_RATIOS = [0.236, 0.382, 0.5, 0.618, 0.786];

function generateFibonacci(n) {
  const fib = [0, 1];
  while (fib.length < n) {
    const len = fib.length;
    fib.push(fib[len - 1] + fib[len - 2]);
  }
  return fib;
}

function formatCurrency(v) {
  return Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function computeRetracements(high, low) {
  const range = high - low;
  return FIB_RATIOS.map(r => {
    const level = high - range * r;
    return { ratio: r, level: level };
  });
}

function computeProjectionsFromFibs(fib, currentPrice) {
  // Usamos razones entre términos consecutivos para proyectar
  const projections = [];
  for (let i = 2; i < Math.min(fib.length, 12); i++) {
    const ratio = fib[i] / fib[i - 1] || 1;
    const projectedUp = currentPrice * ratio;
    const projectedDown = currentPrice / ratio;
    projections.push({
      i,
      ratio: Number(ratio.toFixed(4)),
      up: projectedUp,
      down: projectedDown
    });
  }
  return projections;
}

/* UI bindings */
document.addEventListener('DOMContentLoaded', () => {
  const currentPriceEl = document.getElementById('currentPrice');
  const highPriceEl = document.getElementById('highPrice');
  const lowPriceEl = document.getElementById('lowPrice');
  const termsEl = document.getElementById('terms');
  const calcBtn = document.getElementById('calcBtn');
  const resetBtn = document.getElementById('resetBtn');

  const fibListEl = document.getElementById('fibList');
  const fibLevelsEl = document.getElementById('fibLevels');
  const projectionsEl = document.getElementById('projections');
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');

  function clearResults() {
    fibListEl.textContent = '';
    fibLevelsEl.innerHTML = '';
    projectionsEl.innerHTML = '';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function drawChart(high, low, current, levels) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Mapa simple: price -> y
    const padding = 30;
    const minP = Math.min(low, current, ...levels.map(l => l.level));
    const maxP = Math.max(high, current, ...levels.map(l => l.level));
    const range = maxP - minP || 1;

    function yForPrice(p) {
      return padding + (1 - (p - minP) / range) * (h - padding * 2);
    }

    // Fondo
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Niveles
    levels.forEach((lvl, idx) => {
      ctx.beginPath();
      ctx.moveTo(0, yForPrice(lvl.level));
      ctx.lineTo(w, yForPrice(lvl.level));
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(99,102,241,0.12)' : 'rgba(16,185,129,0.08)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#0b1220';
      ctx.font = '12px Inter, sans-serif';
      ctx.fillText(`${(lvl.ratio*100).toFixed(1)}% → ${formatCurrency(lvl.level)}`, 8, yForPrice(lvl.level) - 6);
    });

    // High / Low / Current markers
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(w - 110, yForPrice(high) - 6, 8, 8);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(w - 110, yForPrice(low) - 6, 8, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w - 110, yForPrice(current) - 6, 8, 8);

    ctx.fillStyle = '#0b1220';
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText(`High ${formatCurrency(high)}`, w - 94, yForPrice(high) - 0);
    ctx.fillText(`Low ${formatCurrency(low)}`, w - 94, yForPrice(low) + 12);
    ctx.fillText(`Now ${formatCurrency(current)}`, w - 94, yForPrice(current) + 24);
  }

  calcBtn.addEventListener('click', () => {
    clearResults();

    const current = parseFloat(currentPriceEl.value);
    const high = parseFloat(highPriceEl.value);
    const low = parseFloat(lowPriceEl.value);
    const terms = Math.max(2, Math.min(30, parseInt(termsEl.value, 10) || 12));

    if (isNaN(current) || isNaN(high) || isNaN(low)) {
      alert('Introduce valores numéricos válidos para precio actual, máximo y mínimo.');
      return;
    }
    if (low >= high) {
      alert('El mínimo debe ser menor que el máximo.');
      return;
    }

    // Fibonacci
    const fib = generateFibonacci(terms);
    fibListEl.textContent = fib.join(', ');

    // Niveles de retroceso
    const levels = computeRetracements(high, low);
    levels.forEach(l => {
      const li = document.createElement('li');
      li.textContent = `${(l.ratio*100).toFixed(1)}% — ${formatCurrency(l.level)}`;
      fibLevelsEl.appendChild(li);
    });

    // Proyecciones
    const projections = computeProjectionsFromFibs(fib, current);
    projections.forEach(p => {
      const li = document.createElement('li');
      li.textContent = `ratio ${p.ratio} → up ${formatCurrency(p.up)} ; down ${formatCurrency(p.down)}`;
      projectionsEl.appendChild(li);
    });

    // Dibujar gráfica
    drawChart(high, low, current, levels);
  });

  resetBtn.addEventListener('click', () => {
    currentPriceEl.value = '';
    highPriceEl.value = '';
    lowPriceEl.value = '';
    termsEl.value = 12;
    clearResults();
  });

  // Ejecutar cálculo inicial para mostrar algo
  calcBtn.click();
});
