// ==========================================
// 1. برمجة التنقل بين التبويبات (Tabs)
// ==========================================
const tabButtons = document.querySelectorAll('.tab-btn');
const toolSections = document.querySelectorAll('.tool-section');

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    // إزالة التفعيل من كل الأزرار والأقسام
    tabButtons.forEach((b) => b.classList.remove('active'));
    toolSections.forEach((sec) => sec.classList.remove('active'));

    // تفعيل الزرار اللي اتداس عليه والقسم المرتبط بيه
    btn.classList.add('active');
    const targetId = btn.getAttribute('data-target');
    document.getElementById(targetId).classList.add('active');
  });
});

// ==========================================
// 2. برمجة الآلة الحاسبة الأساسية
// ==========================================
const display = document.getElementById('display');
const calcButtons = document.querySelectorAll('.buttons-grid .btn');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

let currentExpr = '';
let historyData = [];
let isErrorState = false;

// تحديث شاشة الآلة الحاسبة بشكل مقروء
function updateDisplay() {
  display.value = currentExpr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷');
}

// تنفيذ العملية الحسابية بأمان
function evaluateExpression(expr) {
  // تحويل علامة الأس ^ إلى ** التي تفهمها جافاسكريبت
  const jsExpr = expr.replace(/\^/g, '**');

  // التأكد أن التعبير يحتوي فقط على أرقام ورموز حسابية مسموحة
  if (!/^[0-9+\-*/.() ]+$/.test(jsExpr)) {
    throw new Error('Invalid Input');
  }

  const result = Function('"use strict"; return (' + jsExpr + ')')();

  if (!isFinite(result) || isNaN(result)) {
    throw new Error('Math Error');
  }

  // تقريب الكسور العشرية الطويلة (مثل 0.1 + 0.2)
  return Number(result.toFixed(10));
}

// التعامل مع ضغطات الأزرار
function handleInput(val) {
  if (isErrorState) {
    currentExpr = '';
    isErrorState = false;
  }

  if (val === 'C') {
    currentExpr = '';
    updateDisplay();
    return;
  }

  if (val === 'DEL') {
    currentExpr = currentExpr.slice(0, -1);
    updateDisplay();
    return;
  }

  // حساب الجذر التربيعي للرقم أو الناتج الحالي
  if (val === 'sqrt') {
    if (!currentExpr) return;
    try {
      const evaluated = evaluateExpression(currentExpr);
      if (evaluated < 0) {
        display.value = 'Error (Negative √)';
        isErrorState = true;
        return;
      }
      const rootResult = Number(Math.sqrt(evaluated).toFixed(10));
      addToHistory(`√(${display.value})`, rootResult);
      currentExpr = String(rootResult);
      updateDisplay();
    } catch {
      display.value = 'Error';
      isErrorState = true;
    }
    return;
  }

  // حساب النتيجة النهائية (=)
  if (val === '=') {
    if (!currentExpr) return;
    try {
      const prettyExpr = display.value;
      const finalResult = evaluateExpression(currentExpr);
      addToHistory(prettyExpr, finalResult);
      currentExpr = String(finalResult);
      updateDisplay();
    } catch {
      display.value = 'Math Error';
      isErrorState = true;
    }
    return;
  }

  // منع تكرار العلامات الحسابية ورا بعض (مثل ++ أو *÷)
  const operators = ['+', '-', '*', '/', '^'];
  const lastChar = currentExpr.slice(-1);
  if (operators.includes(val) && operators.includes(lastChar)) {
    currentExpr = currentExpr.slice(0, -1) + val;
    updateDisplay();
    return;
  }

  // منع كتابة نقطتين عشريتين في نفس الرقم (مثل 5.2.3)
  if (val === '.') {
    const parts = currentExpr.split(/[+\-*/^]/);
    const currentNumber = parts[parts.length - 1];
    if (currentNumber.includes('.')) return;
  }

  currentExpr += val;
  updateDisplay();
}

// ربط الأزرار بالضغط
calcButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const val = button.getAttribute('data-val');
    handleInput(val);
  });
});

// دعم الكتابة من الكيبورد في قسم الحاسبة
document.addEventListener('keydown', (e) => {
  const isCalcActive = document.getElementById('calc-section').classList.contains('active');
  if (!isCalcActive) return;

  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '.', '^'].includes(e.key)) {
    handleInput(e.key);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    handleInput('=');
  } else if (e.key === 'Backspace') {
    handleInput('DEL');
  } else if (e.key === 'Escape') {
    handleInput('C');
  }
});

// ==========================================
// 3. برمجة سجل العمليات (History)
// ==========================================
function addToHistory(expression, result) {
  historyData.unshift({ expression, result });
  if (historyData.length > 15) historyData.pop(); // الاحتفاظ بآخر 15 عملية
  renderHistory();
}

function renderHistory() {
  if (historyData.length === 0) {
    historyList.innerHTML = '<li class="empty-msg">No calculations yet</li>';
    return;
  }

  historyList.innerHTML = '';
  historyData.forEach((item) => {
    const li = document.createElement('li');
    li.style.cursor = 'pointer';
    li.title = 'Click to reuse result';
    li.innerHTML = `<span>${item.expression}</span><strong>= ${item.result}</strong>`;

    // عند الضغط على أي عملية قديمة، ينقل ناتجها للشاشة
    li.addEventListener('click', () => {
      currentExpr = String(item.result);
      isErrorState = false;
      updateDisplay();
    });

    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener('click', () => {
  historyData = [];
  renderHistory();
});