(function () {
  const resultEl = document.getElementById('result');
  const exprEl = document.getElementById('expression');
  const modeBadge = document.getElementById('modeBadge');

  let current = '0';
  let previous = null;
  let operator = null;
  let overwrite = true;
  let isDegrees = true;
  let invActive = false;
  let lastAnswer = 0;

  function formatNumber(numStr) {
    if (numStr === 'Error') return numStr;
    const [intPart, decPart] = numStr.split('.');
    const negative = intPart.startsWith('-');
    const digits = negative ? intPart.slice(1) : intPart;
    const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    let out = (negative ? '-' : '') + withCommas;
    if (decPart !== undefined) out += '.' + decPart;
    return out;
  }

  function trimResult(n) {
    if (typeof n !== 'number' || !isFinite(n)) return 'Error';
    if (Math.abs(n) > 1e15 || (Math.abs(n) < 1e-9 && n !== 0)) {
      return n.toExponential(6).replace(/0+e/, 'e').replace(/\.e/, 'e');
    }
    let s = n.toFixed(10).replace(/0+$/, '').replace(/\.$/, '');
    if (s === '' || s === '-0') s = '0';
    return s;
  }

  function updateScreen() {
    resultEl.textContent = formatNumber(current);
    if (operator && previous !== null) {
      const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷', '^': '^' }[operator];
      exprEl.textContent = formatNumber(previous) + ' ' + opSymbol;
    } else {
      exprEl.textContent = '\u00A0';
    }
    document.querySelectorAll('.op[data-op]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.op === operator && !overwrite);
    });
    modeBadge.textContent = isDegrees ? 'DEG' : 'RAD';
    document.querySelector('[data-action="mode"]').textContent = isDegrees ? 'DEG' : 'RAD';
    document.querySelector('[data-action="inv"]').classList.toggle('active', invActive);
  }

  function inputDigit(d) {
    if (overwrite) {
      current = (d === '0') ? '0' : d;
      overwrite = false;
    } else {
      if (current.replace('-', '').replace('.', '').length >= 14) return;
      current = current === '0' ? d : current + d;
    }
  }

  function inputDecimal() {
    if (overwrite) { current = '0.'; overwrite = false; return; }
    if (!current.includes('.')) current += '.';
  }

  function negate() {
    if (current === '0') return;
    current = current.startsWith('-') ? current.slice(1) : '-' + current;
  }

  function percent() {
    current = trimResult(parseFloat(current) / 100);
  }

  function toRad(x) { return isDegrees ? (x * Math.PI / 180) : x; }
  function fromRad(x) { return isDegrees ? (x * 180 / Math.PI) : x; }

  function factorial(n) {
    if (n < 0 || Math.floor(n) !== n) return NaN;
    if (n > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function applyFn(fn) {
    const x = parseFloat(current);
    let r;
    switch (fn) {
      case 'sin': r = invActive ? fromRad(Math.asin(x)) : Math.sin(toRad(x)); break;
      case 'cos': r = invActive ? fromRad(Math.acos(x)) : Math.cos(toRad(x)); break;
      case 'tan': r = invActive ? fromRad(Math.atan(x)) : Math.tan(toRad(x)); break;
      case 'ln':  r = invActive ? Math.exp(x) : Math.log(x); break;
      case 'log': r = invActive ? Math.pow(10, x) : Math.log10(x); break;
      case 'sqrt': r = invActive ? x * x : Math.sqrt(x); break;
      default: r = x;
    }
    current = trimResult(r);
    overwrite = true;
    invActive = false;
  }

  function applyAction(action) {
    const x = parseFloat(current);
    switch (action) {
      case 'square': current = trimResult(x * x); overwrite = true; break;
      case 'fact': current = trimResult(factorial(x)); overwrite = true; break;
      case 'pi': current = trimResult(Math.PI); overwrite = false; break;
      case 'e': current = trimResult(Math.E); overwrite = false; break;
    }
  }

  function compute(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? NaN : a / b;
      case '^': return Math.pow(a, b);
      default: return b;
    }
  }

  function chooseOperator(op) {
    if (operator && !overwrite) {
      const result = compute(parseFloat(previous), parseFloat(current), operator);
      current = trimResult(result);
    }
    previous = current;
    operator = op;
    overwrite = true;
  }

  function equals() {
    if (operator === null || previous === null) return;
    const result = compute(parseFloat(previous), parseFloat(current), operator);
    current = trimResult(result);
    lastAnswer = parseFloat(current);
    previous = null;
    operator = null;
    overwrite = true;
  }

  function clearAll() {
    current = '0';
    previous = null;
    operator = null;
    overwrite = true;
    invActive = false;
  }

  function handleInsert(sym) {
    if (sym === '^') { chooseOperator('^'); return; }
  }

  document.querySelectorAll('button[data-num]').forEach(btn => {
    btn.addEventListener('click', () => { inputDigit(btn.dataset.num); updateScreen(); });
  });

  document.querySelectorAll('button[data-op]').forEach(btn => {
    btn.addEventListener('click', () => { chooseOperator(btn.dataset.op); updateScreen(); });
  });

  document.querySelectorAll('button[data-fn]').forEach(btn => {
    btn.addEventListener('click', () => { applyFn(btn.dataset.fn); updateScreen(); });
  });

  document.querySelectorAll('button[data-insert]').forEach(btn => {
    btn.addEventListener('click', () => { handleInsert(btn.dataset.insert); updateScreen(); });
  });

  document.querySelector('[data-action="clear"]').addEventListener('click', () => { clearAll(); updateScreen(); });
  document.querySelector('[data-action="negate"]').addEventListener('click', () => { negate(); updateScreen(); });
  document.querySelector('[data-action="percent"]').addEventListener('click', () => { percent(); updateScreen(); });
  document.querySelector('[data-action="decimal"]').addEventListener('click', () => { inputDecimal(); updateScreen(); });
  document.querySelector('[data-action="equals"]').addEventListener('click', () => { equals(); updateScreen(); });
  document.querySelector('[data-action="square"]').addEventListener('click', () => { applyAction('square'); updateScreen(); });
  document.querySelector('[data-action="fact"]').addEventListener('click', () => { applyAction('fact'); updateScreen(); });
  document.querySelector('[data-action="pi"]').addEventListener('click', () => { applyAction('pi'); updateScreen(); });
  document.querySelector('[data-action="e"]').addEventListener('click', () => { applyAction('e'); updateScreen(); });
  document.querySelector('[data-action="mode"]').addEventListener('click', () => { isDegrees = !isDegrees; updateScreen(); });
  document.querySelector('[data-action="inv"]').addEventListener('click', () => { invActive = !invActive; updateScreen(); });
  document.getElementById('resetBtn').addEventListener('click', () => { clearAll(); updateScreen(); });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') { inputDigit(e.key); updateScreen(); }
    else if (e.key === '.') { inputDecimal(); updateScreen(); }
    else if (['+', '-', '*', '/'].includes(e.key)) { chooseOperator(e.key); updateScreen(); }
    else if (e.key === '^') { chooseOperator('^'); updateScreen(); }
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); updateScreen(); }
    else if (e.key === 'Backspace') {
      if (!overwrite) {
        current = current.length > 1 ? current.slice(0, -1) : '0';
        if (current === '-') current = '0';
      }
      updateScreen();
    }
    else if (e.key === 'Escape') { clearAll(); updateScreen(); }
    else if (e.key === '%') { percent(); updateScreen(); }
  });

  updateScreen();
})();


