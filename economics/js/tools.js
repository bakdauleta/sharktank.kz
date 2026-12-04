/*
 * js/tools.js — интерактивные инструменты приложения «Экономика 11–12».
 * Задаёт window.FinTools = { renderCalculator, renderQuiz, renderPersonalTools }.
 * Чистый JS без библиотек. Формулы разбираются собственным парсером
 * (токенайзер + рекурсивный спуск), без eval и new Function.
 */
(function () {
  'use strict';

  var root = (typeof window !== 'undefined') ? window : globalThis;

  /* ======================================================================
   * 1. Безопасный парсер выражений
   * ==================================================================== */

  function ExprError(message) {
    this.name = 'ExprError';
    this.message = message;
  }
  ExprError.prototype = Object.create(Error.prototype);
  ExprError.prototype.constructor = ExprError;

  var FUNCS = {
    'Math.pow': { arity: 2, fn: Math.pow },
    'Math.sqrt': { arity: 1, fn: Math.sqrt },
    'Math.log': { arity: 1, fn: Math.log },
    'Math.abs': { arity: 1, fn: Math.abs },
    'Math.round': { arity: 1, fn: Math.round }
  };

  var IDENT_START = /[A-Za-z_Ѐ-ӿ]/;
  var IDENT_PART = /[A-Za-z0-9_Ѐ-ӿ]/;

  function tokenize(src) {
    if (typeof src !== 'string') throw new ExprError('Формула не задана');
    var tokens = [];
    var i = 0;
    var n = src.length;
    while (i < n) {
      var c = src.charAt(i);
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }

      // Число: 12, 3.5, .5, 1e-3
      if ((c >= '0' && c <= '9') || (c === '.' && /[0-9]/.test(src.charAt(i + 1)))) {
        var m = /^(\d*\.?\d+(?:[eE][+-]?\d+)?|\d+\.(?:[eE][+-]?\d+)?)/.exec(src.slice(i));
        if (!m) throw new ExprError('Неверная запись числа в позиции ' + (i + 1));
        tokens.push({ type: 'num', value: parseFloat(m[1]), pos: i });
        i += m[1].length;
        continue;
      }

      // Имя переменной или Math.функция
      if (IDENT_START.test(c)) {
        var start = i;
        while (i < n && (IDENT_PART.test(src.charAt(i)) || src.charAt(i) === '.')) i++;
        tokens.push({ type: 'id', value: src.slice(start, i), pos: start });
        continue;
      }

      if (c === '*' && src.charAt(i + 1) === '*') {
        tokens.push({ type: 'op', value: '**', pos: i });
        i += 2;
        continue;
      }
      if ('+-*/'.indexOf(c) !== -1) { tokens.push({ type: 'op', value: c, pos: i }); i++; continue; }
      if (c === '(' || c === ')') { tokens.push({ type: c, value: c, pos: i }); i++; continue; }
      if (c === ',') { tokens.push({ type: ',', value: c, pos: i }); i++; continue; }

      throw new ExprError('Недопустимый символ «' + c + '» в позиции ' + (i + 1));
    }
    tokens.push({ type: 'end', value: '', pos: n });
    return tokens;
  }

  /*
   * Грамматика:
   *   expr    := term (('+'|'-') term)*
   *   term    := unary (('*'|'/') unary)*
   *   unary   := ('+'|'-') unary | power
   *   power   := primary ('**' unary)?        (правоассоциативно)
   *   primary := num | var | func '(' args ')' | '(' expr ')'
   */
  function parse(src, allowedVars) {
    var tokens = tokenize(src);
    var p = 0;
    var allowed = null;
    if (allowedVars) {
      allowed = {};
      for (var k = 0; k < allowedVars.length; k++) allowed[allowedVars[k]] = true;
    }

    function peek() { return tokens[p]; }
    function next() { return tokens[p++]; }
    function describe(t) {
      return t.type === 'end' ? 'конец формулы' : '«' + t.value + '» (позиция ' + (t.pos + 1) + ')';
    }
    function expect(type) {
      var t = next();
      if (t.type !== type) {
        throw new ExprError('Ожидалось «' + type + '», а встретилось ' + describe(t));
      }
      return t;
    }

    function parseExpr() {
      var node = parseTerm();
      while (peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        var op = next().value;
        node = { k: 'bin', op: op, a: node, b: parseTerm() };
      }
      return node;
    }
    function parseTerm() {
      var node = parseUnary();
      while (peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
        var op = next().value;
        node = { k: 'bin', op: op, a: node, b: parseUnary() };
      }
      return node;
    }
    function parseUnary() {
      var t = peek();
      if (t.type === 'op' && (t.value === '-' || t.value === '+')) {
        next();
        var arg = parseUnary();
        return t.value === '-' ? { k: 'neg', a: arg } : arg;
      }
      return parsePower();
    }
    function parsePower() {
      var base = parsePrimary();
      if (peek().type === 'op' && peek().value === '**') {
        next();
        return { k: 'bin', op: '**', a: base, b: parseUnary() };
      }
      return base;
    }
    function parsePrimary() {
      var t = next();
      if (t.type === 'num') return { k: 'num', v: t.value };
      if (t.type === '(') {
        var inner = parseExpr();
        if (peek().type !== ')') throw new ExprError('Не закрыта скобка, открытая в позиции ' + (t.pos + 1));
        next();
        return inner;
      }
      if (t.type === 'id') {
        if (peek().type === '(') {
          var f = Object.prototype.hasOwnProperty.call(FUNCS, t.value) ? FUNCS[t.value] : null;
          if (!f) throw new ExprError('Неизвестная функция «' + t.value + '». Разрешены: ' + Object.keys(FUNCS).join(', '));
          next(); // (
          var args = [];
          if (peek().type !== ')') {
            args.push(parseExpr());
            while (peek().type === ',') { next(); args.push(parseExpr()); }
          }
          expect(')');
          if (args.length !== f.arity) {
            throw new ExprError('Функция ' + t.value + ' принимает аргументов: ' + f.arity + ', передано: ' + args.length);
          }
          return { k: 'call', name: t.value, args: args };
        }
        if (t.value.indexOf('.') !== -1) throw new ExprError('Неизвестное имя «' + t.value + '»');
        if (allowed && !Object.prototype.hasOwnProperty.call(allowed, t.value)) {
          throw new ExprError('Неизвестная переменная «' + t.value + '»');
        }
        return { k: 'var', name: t.value };
      }
      throw new ExprError('Неожиданно встретилось ' + describe(t));
    }

    var ast = parseExpr();
    if (peek().type !== 'end') throw new ExprError('Лишний фрагмент: ' + describe(peek()));
    return ast;
  }

  function evalAst(node, vars) {
    switch (node.k) {
      case 'num': return node.v;
      case 'var':
        if (!vars || !Object.prototype.hasOwnProperty.call(vars, node.name)) {
          throw new ExprError('Неизвестная переменная «' + node.name + '»');
        }
        var v = vars[node.name];
        if (typeof v !== 'number' || !isFinite(v)) throw new ExprError('Значение «' + node.name + '» не является числом');
        return v;
      case 'neg': return -evalAst(node.a, vars);
      case 'bin': {
        var a = evalAst(node.a, vars);
        var b = evalAst(node.b, vars);
        if (node.op === '+') return a + b;
        if (node.op === '-') return a - b;
        if (node.op === '*') return a * b;
        if (node.op === '/') {
          if (b === 0) throw new ExprError('Деление на ноль: знаменатель равен 0');
          return a / b;
        }
        var r = Math.pow(a, b);
        if (isNaN(r)) throw new ExprError('Степень не определена для этих значений');
        return r;
      }
      case 'call': {
        var args = [];
        for (var i = 0; i < node.args.length; i++) args.push(evalAst(node.args[i], vars));
        if (node.name === 'Math.sqrt' && args[0] < 0) throw new ExprError('Корень из отрицательного числа не определён');
        if (node.name === 'Math.log' && args[0] <= 0) throw new ExprError('Логарифм определён только для положительных чисел');
        var res = FUNCS[node.name].fn.apply(null, args);
        if (isNaN(res)) throw new ExprError('Функция ' + node.name + ' не определена для этих значений');
        return res;
      }
    }
    throw new ExprError('Внутренняя ошибка разбора');
  }

  function compile(src, allowedVars) {
    var ast = parse(src, allowedVars);
    return function (vars) {
      var r = evalAst(ast, vars);
      if (!isFinite(r)) throw new ExprError('Результат слишком велик или не определён');
      return r;
    };
  }

  function evaluate(src, vars) {
    return compile(src, vars ? Object.keys(vars) : null)(vars || {});
  }

  /* ======================================================================
   * 2. Утилиты DOM и форматирование
   * ==================================================================== */

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function fmt(x, digits) {
    var d = (digits === undefined) ? 2 : digits;
    try {
      return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: d, minimumFractionDigits: 0 }).format(x);
    } catch (e) {
      return String(Math.round(x * Math.pow(10, d)) / Math.pow(10, d));
    }
  }
  function tenge(x) { return fmt(x, 0) + ' ₸'; }

  // Разбор числа из поля: допускает пробелы и запятую как десятичный знак.
  function readNumber(raw, label) {
    var s = String(raw == null ? '' : raw).replace(/[\s ]/g, '').replace(',', '.');
    if (s === '') throw new ExprError('Заполните поле «' + label + '»');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) {
      throw new ExprError('В поле «' + label + '» должно быть число');
    }
    return parseFloat(s);
  }

  var uid = 0;
  function field(parent, label, value, opts) {
    opts = opts || {};
    var id = 'ft-f-' + (++uid);
    var wrap = el('div', 'ft-field');
    var lab = el('label', 'ft-label', label);
    lab.setAttribute('for', id);
    var inp = el('input', 'ft-input');
    inp.id = id;
    inp.type = 'text';
    inp.setAttribute('inputmode', 'decimal');
    inp.autocomplete = 'off';
    if (value !== undefined && value !== null) inp.value = String(value);
    wrap.appendChild(lab);
    wrap.appendChild(inp);
    parent.appendChild(wrap);
    return inp;
  }

  function selectField(parent, label, options, value) {
    var id = 'ft-f-' + (++uid);
    var wrap = el('div', 'ft-field');
    var lab = el('label', 'ft-label', label);
    lab.setAttribute('for', id);
    var sel = el('select', 'ft-input');
    sel.id = id;
    for (var i = 0; i < options.length; i++) {
      var o = el('option', null, options[i][1]);
      o.value = String(options[i][0]);
      if (String(options[i][0]) === String(value)) o.selected = true;
      sel.appendChild(o);
    }
    wrap.appendChild(lab);
    wrap.appendChild(sel);
    parent.appendChild(wrap);
    return sel;
  }

  function table(headers, rows) {
    var wrap = el('div', 'ft-table-wrap');
    var t = el('table', 'ft-table');
    var thead = el('thead');
    var tr = el('tr');
    for (var i = 0; i < headers.length; i++) tr.appendChild(el('th', null, headers[i]));
    thead.appendChild(tr);
    t.appendChild(thead);
    var tbody = el('tbody');
    for (var r = 0; r < rows.length; r++) {
      var row = el('tr');
      for (var c = 0; c < rows[r].length; c++) row.appendChild(el('td', null, rows[r][c]));
      tbody.appendChild(row);
    }
    t.appendChild(tbody);
    wrap.appendChild(t);
    return wrap;
  }

  function statLine(parent, label, value, strong) {
    var row = el('div', 'ft-stat' + (strong ? ' ft-stat-main' : ''));
    row.appendChild(el('span', 'ft-stat-label', label));
    row.appendChild(el('span', 'ft-stat-value', value));
    parent.appendChild(row);
  }

  function showError(box, msg) {
    clear(box);
    box.appendChild(el('div', 'ft-error', msg));
  }

  /* ======================================================================
   * 3. Стили
   * ==================================================================== */

  var CSS = [
    '.ft-card{background:#F4F0E8;color:#1C1B19;border:1px solid rgba(28,27,25,.15);border-radius:10px;padding:16px 18px;margin:16px 0;font:inherit;}',
    '.ft-card h3{margin:0 0 10px;color:#2A4B73;font-size:1.1em;}',
    '.ft-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px 14px;margin-bottom:12px;}',
    '.ft-field{display:flex;flex-direction:column;gap:4px;}',
    '.ft-label{font-size:.9em;color:#1C1B19;}',
    '.ft-input{font:inherit;padding:7px 9px;border:1px solid rgba(28,27,25,.3);border-radius:6px;background:#fff;color:#1C1B19;}',
    '.ft-input:focus{outline:2px solid #2A4B73;outline-offset:1px;}',
    '.ft-result{border-top:1px solid rgba(28,27,25,.15);padding-top:10px;}',
    '.ft-stat{display:flex;justify-content:space-between;gap:12px;padding:3px 0;}',
    '.ft-stat-main{font-size:1.15em;font-weight:700;color:#2A4B73;}',
    '.ft-error{color:#8a2a1f;background:rgba(138,42,31,.08);border-radius:6px;padding:8px 10px;}',
    '.ft-note{font-size:.9em;color:rgba(28,27,25,.8);margin-top:10px;line-height:1.45;}',
    '.ft-formula{font-family:ui-monospace,Menlo,Consolas,monospace;background:rgba(42,75,115,.08);padding:2px 6px;border-radius:4px;}',
    '.ft-table-wrap{max-height:320px;overflow:auto;margin-top:10px;border:1px solid rgba(28,27,25,.15);border-radius:6px;}',
    '.ft-table{border-collapse:collapse;width:100%;font-size:.9em;font-variant-numeric:tabular-nums;}',
    '.ft-table th{position:sticky;top:0;background:#2A4B73;color:#F4F0E8;text-align:right;padding:6px 8px;font-weight:600;}',
    '.ft-table td{text-align:right;padding:5px 8px;border-top:1px solid rgba(28,27,25,.1);background:#fff;}',
    '.ft-table th:first-child,.ft-table td:first-child{text-align:left;}',
    '.ft-btn{font:inherit;cursor:pointer;border:1px solid #2A4B73;background:#2A4B73;color:#F4F0E8;border-radius:6px;padding:7px 14px;margin-top:10px;}',
    '.ft-btn:hover{filter:brightness(1.1);}',
    '.ft-btn:disabled{opacity:.5;cursor:default;}',
    '.ft-quiz-progress{font-size:.85em;color:rgba(28,27,25,.7);margin-bottom:6px;}',
    '.ft-quiz-q{font-weight:600;margin:0 0 10px;}',
    '.ft-options{display:flex;flex-direction:column;gap:6px;}',
    '.ft-option{font:inherit;text-align:left;cursor:pointer;border:1px solid rgba(28,27,25,.25);background:#fff;color:#1C1B19;border-radius:6px;padding:8px 10px;}',
    '.ft-option:hover:not(:disabled){border-color:#2A4B73;}',
    '.ft-option:disabled{cursor:default;}',
    '.ft-option.ft-correct{border-color:#2f6b3a;background:rgba(47,107,58,.12);}',
    '.ft-option.ft-wrong{border-color:#8a2a1f;background:rgba(138,42,31,.1);}',
    '.ft-feedback{margin-top:10px;padding:8px 10px;border-radius:6px;background:rgba(42,75,115,.08);}',
    '.ft-feedback strong{display:block;margin-bottom:4px;}',
    '.ft-score{font-size:1.2em;font-weight:700;color:#2A4B73;}',
    '.ft-bars{display:flex;height:22px;border-radius:6px;overflow:hidden;margin:10px 0;}',
    '.ft-bar{display:flex;align-items:center;justify-content:center;color:#F4F0E8;font-size:.8em;}',
    '.ft-bar-1{background:#2A4B73;}.ft-bar-2{background:#5b7ea6;}.ft-bar-3{background:#1C1B19;}'
  ].join('\n');

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('ft-styles')) return;
    var s = document.createElement('style');
    s.id = 'ft-styles';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ======================================================================
   * 4. Калькулятор по формуле
   * ==================================================================== */

  function renderCalculator(container, formula) {
    injectStyles();
    if (!container) return;
    clear(container);
    var card = el('div', 'ft-card ft-calc');
    container.appendChild(card);
    if (formula && formula.name) card.appendChild(el('h3', null, formula.name));

    var calc = formula && formula.calc;
    if (!calc || !Array.isArray(calc.inputs) || !calc.inputs.length || typeof calc.expr !== 'string') {
      card.appendChild(el('div', 'ft-note', 'Для этой формулы калькулятор не предусмотрен.'));
      return;
    }

    var keys = calc.inputs.map(function (inp) { return inp.key; });
    var resultBox = el('div', 'ft-result');
    var run;
    try {
      run = compile(calc.expr, keys);
    } catch (e) {
      card.appendChild(resultBox);
      showError(resultBox, 'Формула калькулятора записана с ошибкой: ' + e.message);
      return;
    }

    var fieldsBox = el('div', 'ft-fields');
    card.appendChild(fieldsBox);
    var inputs = calc.inputs.map(function (inp) {
      var def = (inp.default !== undefined) ? inp.default : '';
      var node = field(fieldsBox, inp.label || inp.key, def);
      return { key: inp.key, label: inp.label || inp.key, node: node };
    });
    card.appendChild(resultBox);

    function update() {
      var vars = {};
      try {
        for (var i = 0; i < inputs.length; i++) {
          vars[inputs[i].key] = readNumber(inputs[i].node.value, inputs[i].label);
        }
        var r = run(vars);
        clear(resultBox);
        var label = calc.resultLabel || 'Результат';
        var unit = calc.resultUnit ? ' ' + calc.resultUnit : '';
        statLine(resultBox, label + ' =', fmt(r, 4) + unit, true);
      } catch (e) {
        if (e instanceof ExprError) showError(resultBox, e.message);
        else showError(resultBox, 'Не удалось посчитать: ' + (e && e.message ? e.message : e));
      }
    }

    inputs.forEach(function (i) { i.node.addEventListener('input', update); });
    update();
  }

  /* ======================================================================
   * 5. Квиз
   * ==================================================================== */

  function renderQuiz(container, quiz, onDone) {
    injectStyles();
    if (!container) return;
    clear(container);
    var card = el('div', 'ft-card ft-quiz');
    container.appendChild(card);

    var questions = Array.isArray(quiz) ? quiz.filter(function (q) {
      return q && typeof q.q === 'string' && Array.isArray(q.options) && q.options.length;
    }) : [];
    if (!questions.length) {
      card.appendChild(el('div', 'ft-note', 'Вопросы к этой теме готовятся.'));
      return;
    }

    var idx = 0;
    var correct = 0;

    function showQuestion() {
      clear(card);
      var q = questions[idx];
      card.appendChild(el('div', 'ft-quiz-progress', 'Вопрос ' + (idx + 1) + ' из ' + questions.length));
      card.appendChild(el('p', 'ft-quiz-q', q.q));
      var opts = el('div', 'ft-options');
      card.appendChild(opts);
      var buttons = [];
      q.options.forEach(function (text, i) {
        var b = el('button', 'ft-option', text);
        b.type = 'button';
        b.addEventListener('click', function () { choose(i); });
        opts.appendChild(b);
        buttons.push(b);
      });

      function choose(i) {
        var right = (i === q.answer);
        if (right) correct++;
        buttons.forEach(function (b, j) {
          b.disabled = true;
          if (j === q.answer) b.classList.add('ft-correct');
          else if (j === i) b.classList.add('ft-wrong');
        });
        var fb = el('div', 'ft-feedback');
        fb.appendChild(el('strong', null, right ? 'Правильно!' : 'Неправильно.'));
        if (!right && q.options[q.answer] !== undefined) {
          fb.appendChild(el('div', null, 'Верный ответ: ' + q.options[q.answer]));
        }
        if (q.explain) fb.appendChild(el('div', null, q.explain));
        card.appendChild(fb);
        var last = (idx === questions.length - 1);
        var nextBtn = el('button', 'ft-btn', last ? 'Показать результат' : 'Следующий вопрос');
        nextBtn.type = 'button';
        nextBtn.addEventListener('click', function () {
          idx++;
          if (idx < questions.length) showQuestion(); else showResult();
        });
        card.appendChild(nextBtn);
        nextBtn.focus();
      }
    }

    function showResult() {
      clear(card);
      card.appendChild(el('div', 'ft-score', 'Результат: ' + correct + ' из ' + questions.length));
      var pct = correct / questions.length;
      var msg = pct === 1 ? 'Отлично, все ответы верные!'
        : pct >= 0.7 ? 'Хороший результат. Просмотрите вопросы с ошибками.'
          : 'Стоит перечитать урок и попробовать ещё раз.';
      card.appendChild(el('div', 'ft-note', msg));
      var shark = el('div', 'ft-note');
      shark.textContent = pct === 1 ? 'Настоящая акула 🦈'
        : pct >= 0.7 ? 'Почти акула. Ещё круг!'
          : 'Ещё круг — и ты акула';
      card.appendChild(shark);
      var again = el('button', 'ft-btn', 'Ещё раз');
      again.type = 'button';
      again.addEventListener('click', function () { idx = 0; correct = 0; showQuestion(); });
      card.appendChild(again);
      if (typeof onDone === 'function') {
        try { onDone({ correct: correct, total: questions.length }); } catch (e) { /* ошибка колбэка не ломает квиз */ }
      }
    }

    showQuestion();
  }

  /* ======================================================================
   * 6. Личные финансы
   * ==================================================================== */

  function toolCard(container, title) {
    var card = el('div', 'ft-card ft-personal');
    card.appendChild(el('h3', null, title));
    var fields = el('div', 'ft-fields');
    var result = el('div', 'ft-result');
    card.appendChild(fields);
    card.appendChild(result);
    container.appendChild(card);
    return { card: card, fields: fields, result: result };
  }

  function note(card, parts) {
    var p = el('div', 'ft-note');
    parts.forEach(function (part) {
      if (typeof part === 'string') p.appendChild(document.createTextNode(part));
      else p.appendChild(el('span', 'ft-formula', part.f));
    });
    card.appendChild(p);
  }

  function liveUpdate(nodes, fn, resultBox) {
    function run() {
      try { fn(); } catch (e) { showError(resultBox, e.message || String(e)); }
    }
    nodes.forEach(function (n) {
      n.addEventListener('input', run);
      n.addEventListener('change', run);
    });
    run();
  }

  function need(cond, msg) { if (!cond) throw new ExprError(msg); }

  // 6.1 Депозит со сложным процентом, капитализацией и пополнением
  function depositTool(container) {
    var t = toolCard(container, 'Депозит: сложный процент с пополнением');
    var fP = field(t.fields, 'Начальная сумма, ₸', 500000);
    var fR = field(t.fields, 'Ставка, % годовых', 14);
    var fN = field(t.fields, 'Срок, лет', 5);
    var fM = selectField(t.fields, 'Капитализация', [[12, 'ежемесячно'], [4, 'ежеквартально'], [1, 'раз в год']], 12);
    var fD = field(t.fields, 'Пополнение в месяц, ₸', 20000);
    note(t.card, [
      'Без пополнений: ', { f: 'S = P · (1 + r/m)^(m·n)' },
      ', где P — начальная сумма, r — годовая ставка (доля), m — число капитализаций в год, n — срок в годах. ',
      'Проценты начисляются и на прошлые проценты, поэтому сумма растёт быстрее, чем при простом проценте. ',
      'Пополнения вносятся в конце каждого месяца и тоже начинают приносить доход. Расчёт без учёта налогов.'
    ]);

    liveUpdate([fP, fR, fN, fM, fD], function () {
      var P = readNumber(fP.value, 'Начальная сумма');
      var r = readNumber(fR.value, 'Ставка') / 100;
      var n = readNumber(fN.value, 'Срок');
      var m = parseInt(fM.value, 10);
      var D = readNumber(fD.value, 'Пополнение в месяц');
      need(P >= 0 && D >= 0, 'Суммы не могут быть отрицательными');
      need(r >= 0 && r <= 1, 'Ставка должна быть от 0 до 100%');
      need(n >= 1 && n <= 50 && Math.floor(n) === n, 'Срок — целое число лет от 1 до 50');

      var step = 12 / m;            // месяцев между капитализациями
      var balance = P;
      var pending = 0;              // начисленные, но ещё не капитализированные проценты
      var contributed = P;
      var rows = [];
      for (var y = 1; y <= n; y++) {
        var interestYear = 0;
        for (var mo = 1; mo <= 12; mo++) {
          var monthInterest = balance * r / 12;
          pending += monthInterest;
          interestYear += monthInterest;
          if (mo % step === 0) { balance += pending; pending = 0; }
          balance += D;
          contributed += D;
        }
        rows.push([String(y), tenge(contributed), tenge(interestYear), tenge(balance)]);
      }
      clear(t.result);
      statLine(t.result, 'Итог через ' + n + ' лет', tenge(balance), true);
      statLine(t.result, 'Вложено своих денег', tenge(contributed));
      statLine(t.result, 'Доход от процентов', tenge(balance - contributed));
      t.result.appendChild(table(['Год', 'Вложено всего', 'Проценты за год', 'Сумма на конец года'], rows));
    }, t.result);
  }

  // 6.2 Кредит: аннуитет
  function loanTool(container) {
    var t = toolCard(container, 'Кредит: аннуитетный платёж');
    var fS = field(t.fields, 'Сумма кредита, ₸', 1000000);
    var fR = field(t.fields, 'Ставка, % годовых', 20);
    var fN = field(t.fields, 'Срок, месяцев', 12);
    note(t.card, [
      'Аннуитет — одинаковый платёж каждый месяц: ', { f: 'A = S · i / (1 − (1 + i)^(−n))' },
      ', где S — сумма кредита, i — ставка за месяц (годовая / 12 / 100), n — число месяцев. ',
      'В начале большая часть платежа уходит на проценты, к концу — на погашение долга. ',
      'Переплата = A · n − S. Реальный банк добавляет комиссии, смотрите ГЭСВ в договоре.'
    ]);

    liveUpdate([fS, fR, fN], function () {
      var S = readNumber(fS.value, 'Сумма кредита');
      var rate = readNumber(fR.value, 'Ставка');
      var n = readNumber(fN.value, 'Срок');
      need(S > 0, 'Сумма кредита должна быть больше нуля');
      need(rate >= 0 && rate <= 100, 'Ставка должна быть от 0 до 100%');
      need(n >= 1 && n <= 360 && Math.floor(n) === n, 'Срок — целое число месяцев от 1 до 360');
      var i = rate / 12 / 100;
      var A = i === 0 ? S / n : S * i / (1 - Math.pow(1 + i, -n));
      var balance = S;
      var rows = [];
      var totalPaid = 0;
      for (var k = 1; k <= n; k++) {
        var interest = balance * i;
        var principal = A - interest;
        var pay = A;
        if (k === n) { principal = balance; pay = principal + interest; }
        balance -= principal;
        if (Math.abs(balance) < 0.005) balance = 0;
        totalPaid += pay;
        rows.push([String(k), tenge(pay), tenge(interest), tenge(principal), tenge(balance)]);
      }
      clear(t.result);
      statLine(t.result, 'Ежемесячный платёж', tenge(A), true);
      statLine(t.result, 'Всего выплатите', tenge(totalPaid));
      statLine(t.result, 'Переплата', tenge(totalPaid - S));
      t.result.appendChild(table(['Месяц', 'Платёж', 'Проценты', 'Основной долг', 'Остаток'], rows));
    }, t.result);
  }

  // 6.3 Бюджет 50/30/20
  function budgetTool(container) {
    var t = toolCard(container, 'Бюджет 50/30/20');
    var fI = field(t.fields, 'Доход в месяц после налогов, ₸', 300000);
    note(t.card, [
      'Правило делит доход на три части: ', { f: '50% нужды · 30% желания · 20% сбережения' },
      '. Нужды — жильё, еда, транспорт, коммунальные услуги, обязательные платежи по кредитам. ',
      'Желания — кафе, развлечения, покупки сверх необходимого. Сбережения — подушка безопасности (3–6 месячных расходов) и инвестиции. ',
      'Это ориентир: при небольшом доходе доля нужд обычно выше.'
    ]);

    liveUpdate([fI], function () {
      var I = readNumber(fI.value, 'Доход');
      need(I >= 0, 'Доход не может быть отрицательным');
      clear(t.result);
      var parts = [['Нужды (50%)', 0.5], ['Желания (30%)', 0.3], ['Сбережения (20%)', 0.2]];
      var bars = el('div', 'ft-bars');
      parts.forEach(function (p, i) {
        var b = el('div', 'ft-bar ft-bar-' + (i + 1), Math.round(p[1] * 100) + '%');
        b.style.width = (p[1] * 100) + '%';
        bars.appendChild(b);
      });
      t.result.appendChild(bars);
      parts.forEach(function (p) { statLine(t.result, p[0], tenge(I * p[1])); });
      statLine(t.result, 'Сбережения за год', tenge(I * 0.2 * 12), true);
    }, t.result);
  }

  // 6.4 Инфляция
  function inflationTool(container) {
    var t = toolCard(container, 'Инфляция: сколько будут стоить деньги');
    var fA = field(t.fields, 'Сумма сегодня, ₸', 100000);
    var fPi = field(t.fields, 'Инфляция, % в год', 8.5);
    var fN = field(t.fields, 'Через сколько лет', 10);
    note(t.card, [
      'Покупательная способность суммы через n лет: ', { f: 'S / (1 + π)^n' },
      ', а цена той же корзины товаров вырастет до ', { f: 'S · (1 + π)^n' },
      ', где π — годовая инфляция (доля). Чтобы сбережения не «таяли», их доходность должна быть выше инфляции.'
    ]);

    liveUpdate([fA, fPi, fN], function () {
      var S = readNumber(fA.value, 'Сумма');
      var pi = readNumber(fPi.value, 'Инфляция') / 100;
      var n = readNumber(fN.value, 'Срок');
      need(S >= 0, 'Сумма не может быть отрицательной');
      need(pi > -1 && pi <= 10, 'Инфляция должна быть больше −100% и не больше 1000%');
      need(n >= 1 && n <= 50 && Math.floor(n) === n, 'Срок — целое число лет от 1 до 50');
      var rows = [];
      for (var y = 1; y <= n; y++) {
        var k = Math.pow(1 + pi, y);
        rows.push([String(y), tenge(S * k), tenge(S / k)]);
      }
      var K = Math.pow(1 + pi, n);
      clear(t.result);
      statLine(t.result, 'Купит столько же, сколько сегодня', tenge(S / K), true);
      statLine(t.result, 'Те же покупки будут стоить', tenge(S * K));
      statLine(t.result, 'Потеря покупательной способности', fmt((1 - 1 / K) * 100, 1) + '%');
      t.result.appendChild(table(['Год', 'Цена сегодняшней корзины', 'Реальная стоимость суммы'], rows));
    }, t.result);
  }

  function renderPersonalTools(container) {
    injectStyles();
    if (!container) return;
    clear(container);
    var wrap = el('div', 'ft-personal-tools');
    container.appendChild(wrap);
    depositTool(wrap);
    loanTool(wrap);
    budgetTool(wrap);
    inflationTool(wrap);
  }

  /* ======================================================================
   * 7. Экспорт
   * ==================================================================== */

  root.FinTools = {
    renderCalculator: renderCalculator,
    renderQuiz: renderQuiz,
    renderPersonalTools: renderPersonalTools,
    // вспомогательное: безопасное вычисление выражения (используется в самопроверке)
    evaluate: evaluate,
    ExprError: ExprError
  };
})();

/* ========================================================================
 * Самопроверка парсера: запускается только под Node (node js/tools.js)
 * ====================================================================== */
if (typeof window === 'undefined') {
  (function () {
    var T = globalThis.FinTools;
    var cases = [
      { expr: '2 + 3 * 4', vars: {}, expect: 14 },
      { expr: '2 ** 3 ** 2', vars: {}, expect: 512 },
      { expr: 'Math.pow(1 + r / 100, n)', vars: { r: 10, n: 2 }, expect: 1.21 },
      { expr: 'Math.sqrt(16) + Math.abs(-3) * (2 - 1)', vars: {}, expect: 7 },
      { expr: 'Math.round(Math.log(100) / Math.log(10))', vars: {}, expect: 2 },
      { expr: 'dq / dp', vars: { dq: 10, dp: 0 }, error: 'Деление на ноль' },
      { expr: '2 + * 3', vars: {}, error: 'Неожиданно' },
      { expr: 'alert(1)', vars: {}, error: 'Неизвестная функция' },
      { expr: 'x + 1', vars: { y: 1 }, error: 'Неизвестная переменная' },
      { expr: '2; process.exit(1)', vars: {}, error: 'Недопустимый символ' }
    ];
    var failed = 0;
    cases.forEach(function (c, i) {
      var label = (i + 1) + '. ' + c.expr;
      try {
        var r = T.evaluate(c.expr, c.vars);
        if (c.error) { failed++; console.log('FAIL ' + label + ' -> ' + r + ' (ожидалась ошибка)'); }
        else if (Math.abs(r - c.expect) > 1e-9) { failed++; console.log('FAIL ' + label + ' -> ' + r + ', ожидалось ' + c.expect); }
        else console.log('ok   ' + label + ' = ' + r);
      } catch (e) {
        if (c.error && e instanceof T.ExprError && e.message.indexOf(c.error) !== -1) {
          console.log('ok   ' + label + ' -> ошибка: ' + e.message);
        } else {
          failed++;
          console.log('FAIL ' + label + ' -> ' + (e && e.message));
        }
      }
    });
    console.log((cases.length - failed) + '/' + cases.length + ' тестов пройдено');
    if (failed) process.exitCode = 1;
  })();
}
