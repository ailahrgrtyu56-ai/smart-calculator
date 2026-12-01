// ==========================================
// 1. حاسبة الإحصاء الوصفية (Descriptive Statistics)
// ==========================================
const statsInput = document.getElementById('stats-input');
const calcStatsBtn = document.getElementById('calc-stats-btn');
const resMean = document.getElementById('res-mean');
const resMedian = document.getElementById('res-median');
const resMode = document.getElementById('res-mode');
const resStd = document.getElementById('res-std');

calcStatsBtn.addEventListener('click', () => {
  const rawText = statsInput.value.trim();
  if (!rawText) {
    alert('Please enter some numbers first (e.g., 10, 20, 30)');
    return;
  }

  // تحويل النص إلى مصفوفة أرقام (يقبل الفاصلة أو المسافة)
  const numbers = rawText
    .split(/[\s,]+/)
    .filter((item) => item !== '')
    .map(Number);

  if (numbers.some(isNaN) || numbers.length === 0) {
    alert('Invalid input! Please enter numbers only separated by commas.');
    return;
  }

  const n = numbers.length;

  // 1. المتوسط الحسابي (Mean)
  const sum = numbers.reduce((acc, val) => acc + val, 0);
  const mean = sum / n;

  // 2. الوسيط (Median)
  const sorted = [...numbers].sort((a, b) => a - b);
  let median;
  const mid = Math.floor(n / 2);
  if (n % 2 === 0) {
    median = (sorted[mid - 1] + sorted[mid]) / 2;
  } else {
    median = sorted[mid];
  }

  // 3. المنوال (Mode)
  const freqMap = {};
  let maxFreq = 0;
  numbers.forEach((num) => {
    freqMap[num] = (freqMap[num] || 0) + 1;
    if (freqMap[num] > maxFreq) maxFreq = freqMap[num];
  });

  let modeText;
  if (maxFreq === 1) {
    modeText = 'No Mode';
  } else {
    const modes = Object.keys(freqMap).filter((k) => freqMap[k] === maxFreq);
    modeText = modes.join(', ');
  }

  // 4. الانحراف المعياري للعينات (Sample Standard Deviation)
  let stdDev = 0;
  if (n > 1) {
    const squaredDiffs = numbers.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
    stdDev = Math.sqrt(squaredDiffs / (n - 1));
  }

  // عرض النتائج
  resMean.textContent = Number(mean.toFixed(4));
  resMedian.textContent = Number(median.toFixed(4));
  resMode.textContent = modeText;
  resStd.textContent = Number(stdDev.toFixed(4));
});

// ==========================================
// 2. محول الزوايا الفوري (Degrees <-> Radians)
// ==========================================
const degInput = document.getElementById('deg-input');
const radInput = document.getElementById('rad-input');

degInput.addEventListener('input', () => {
  if (degInput.value === '') {
    radInput.value = '';
    return;
  }
  const deg = parseFloat(degInput.value);
  const rad = deg * (Math.PI / 180);
  radInput.value = Number(rad.toFixed(6));
});

radInput.addEventListener('input', () => {
  if (radInput.value === '') {
    degInput.value = '';
    return;
  }
  const rad = parseFloat(radInput.value);
  const deg = rad * (180 / Math.PI);
  degInput.value = Number(deg.toFixed(6));
});

// ==========================================
// 3. الطرق العددية: طريقة التنصيف (Bisection Method)
// ==========================================
const eqInput = document.getElementById('eq-input');
const aInput = document.getElementById('a-input');
const bInput = document.getElementById('b-input');
const tolInput = document.getElementById('tol-input');
const solveBisectionBtn = document.getElementById('solve-bisection-btn');
const bisectionResult = document.getElementById('bisection-result');
const bisectionTbody = document.getElementById('bisection-tbody');

// تحويل المعادلة الرياضية المكتوبة إلى دالة تفهمها جافاسكريبت
function buildMathFunction(rawExpr) {
  let expr = rawExpr.toLowerCase().trim();

  // دعم الضرب الضمني مثل 2x أو 3(x+1)
  expr = expr.replace(/(\d)(x)/g, '$1*$2');
  expr = expr.replace(/(\d)\(/g, '$1*(');
  expr = expr.replace(/(x)\(/g, '$1*(');

  // استبدال الأسس والدوال الرياضية
  expr = expr
    .replace(/\^/g, '**')
    .replace(/\bsin\(/g, 'Math.sin(')
    .replace(/\bcos\(/g, 'Math.cos(')
    .replace(/\btan\(/g, 'Math.tan(')
    .replace(/\bsqrt\(/g, 'Math.sqrt(')
    .replace(/\bln\(/g, 'Math.log(')
    .replace(/\blog\(/g, 'Math.log10(')
    .replace(/\babs\(/g, 'Math.abs(')
    .replace(/\bexp\(/g, 'Math.exp(')
    .replace(/\bpi\b/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E');

  const fn = new Function('x', `"use strict"; return (${expr});`);
  // اختبار مبدئي للتأكد من صحة صيغة المعادلة
  const testVal = fn(1);
  if (typeof testVal !== 'number') throw new Error('Invalid function');
  return fn;
}

solveBisectionBtn.addEventListener('click', () => {
  bisectionTbody.innerHTML = '';
  bisectionResult.className = 'status-box';
  bisectionResult.textContent = '';

  const eqText = eqInput.value.trim();
  let a = parseFloat(aInput.value);
  let b = parseFloat(bInput.value);
  const tol = parseFloat(tolInput.value);

  if (!eqText || isNaN(a) || isNaN(b) || isNaN(tol) || tol <= 0) {
    bisectionResult.className = 'status-box error';
    bisectionResult.textContent = 'Please enter a valid equation, interval [a, b], and positive tolerance.';
    return;
  }

  if (a >= b) {
    bisectionResult.className = 'status-box error';
    bisectionResult.textContent = 'Start of interval (a) must be less than end (b).';
    return;
  }

  let f;
  try {
    f = buildMathFunction(eqText);
  } catch {
    bisectionResult.className = 'status-box error';
    bisectionResult.textContent = 'Syntax Error in f(x). Use standard math format like: x^3 - x - 2';
    return;
  }

  let fa = f(a);
  let fb = f(b);

  if (!isFinite(fa) || !isFinite(fb)) {
    bisectionResult.className = 'status-box error';
    bisectionResult.textContent = 'Function is undefined at interval endpoints.';
    return;
  }

  // شرط نظرية القيمة المتوسطة (تغير الإشارة)
  if (fa * fb >= 0) {
    bisectionResult.className = 'status-box error';
    bisectionResult.textContent = `No guaranteed root in [${a}, ${b}]: f(${a}) = ${fa.toFixed(3)} and f(${b}) = ${fb.toFixed(3)} have the same sign.`;
    return;
  }

  let c = a;
  let fc = 0;
  let iter = 0;
  const maxIter = 100;

  while (iter < maxIter) {
    iter++;
    c = (a + b) / 2;
    fc = f(c);

    // إضافة صف جديد لجدول المحاولات
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${iter}</td>
      <td>${a.toFixed(5)}</td>
      <td>${b.toFixed(5)}</td>
      <td><strong>${c.toFixed(5)}</strong></td>
      <td>${fc.toFixed(5)}</td>
    `;
    bisectionTbody.appendChild(row);

    // شرط التوقف عند الوصول للدقة المطلوبة
    if (Math.abs(fc) < tol || (b - a) / 2 < tol) {
      break;
    }

    if (fa * fc < 0) {
      b = c;
      fb = fc;
    } else {
      a = c;
      fa = fc;
    }
  }

  bisectionResult.className = 'status-box success';
  bisectionResult.textContent = `Approximate Root: x ≈ ${c.toFixed(6)} (Found in ${iter} iterations)`;
});