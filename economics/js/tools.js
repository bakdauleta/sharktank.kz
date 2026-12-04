/*
 * js/tools.js — интерактивные инструменты приложения «Экономика 11–12».
 * Задаёт window.FinTools = { renderCalculator, renderQuiz, renderPersonalTools,
 *   setLang('ru'|'en'), getLang(), lang }. Тексты — в словаре I18N, функция tr(key).
 * Чистый JS без библиотек. Формулы разбираются собственным парсером
 * (токенайзер + рекурсивный спуск), без eval и new Function.
 */
(function () {
  'use strict';

  var root = (typeof window !== 'undefined') ? window : globalThis;

  /* ======================================================================
   * 0. Язык интерфейса (RU / EN)
   * ==================================================================== */

  var lang = 'ru';
  var I18N = {
    ru: {
      'e.noFormula': 'Формула не задана',
      'e.badNumber': 'Неверная запись числа в позиции {pos}',
      'e.badChar': 'Недопустимый символ «{c}» в позиции {pos}',
      'e.end': 'конец формулы',
      'e.tok': '«{v}» (позиция {pos})',
      'e.expected': 'Ожидалось «{t}», а встретилось {d}',
      'e.unclosed': 'Не закрыта скобка, открытая в позиции {pos}',
      'e.unknownFn': 'Неизвестная функция «{f}». Разрешены: {list}',
      'e.arity': 'Функция {f} принимает аргументов: {a}, передано: {n}',
      'e.unknownName': 'Неизвестное имя «{v}»',
      'e.unknownVar': 'Неизвестная переменная «{v}»',
      'e.unexpected': 'Неожиданно встретилось {d}',
      'e.extra': 'Лишний фрагмент: {d}',
      'e.notNumber': 'Значение «{v}» не является числом',
      'e.div0': 'Деление на ноль: знаменатель равен 0',
      'e.pow': 'Степень не определена для этих значений',
      'e.sqrt': 'Корень из отрицательного числа не определён',
      'e.log': 'Логарифм определён только для положительных чисел',
      'e.fnNaN': 'Функция {f} не определена для этих значений',
      'e.internal': 'Внутренняя ошибка разбора',
      'e.inf': 'Результат слишком велик или не определён',
      'e.fill': 'Заполните поле «{l}»',
      'e.nan': 'В поле «{l}» должно быть число',

      'calc.none': 'Для этой формулы калькулятор не предусмотрен.',
      'calc.badExpr': 'Формула калькулятора записана с ошибкой: ',
      'calc.result': 'Результат',
      'calc.fail': 'Не удалось посчитать: ',

      'quiz.soon': 'Вопросы к этой теме готовятся.',
      'quiz.progress': 'Вопрос {i} из {n}',
      'quiz.right': 'Правильно!',
      'quiz.wrong': 'Неправильно.',
      'quiz.correctAnswer': 'Верный ответ: ',
      'quiz.show': 'Показать результат',
      'quiz.next': 'Следующий вопрос',
      'quiz.score': 'Результат: {c} из {n}',
      'quiz.msg.all': 'Отлично, все ответы верные!',
      'quiz.msg.good': 'Хороший результат. Просмотрите вопросы с ошибками.',
      'quiz.msg.low': 'Стоит перечитать урок и попробовать ещё раз.',
      'quiz.shark.all': 'Настоящая акула 🦈',
      'quiz.shark.good': 'Почти акула. Ещё круг!',
      'quiz.shark.low': 'Ещё круг — и ты акула',
      'quiz.again': 'Ещё раз',

      'dep.title': 'Депозит: сложный процент с пополнением',
      'dep.P': 'Начальная сумма, ₸',
      'dep.R': 'Ставка, % годовых',
      'dep.N': 'Срок, лет',
      'dep.M': 'Капитализация',
      'dep.m12': 'ежемесячно',
      'dep.m4': 'ежеквартально',
      'dep.m1': 'раз в год',
      'dep.D': 'Пополнение в месяц, ₸',
      'dep.n1': 'Без пополнений: ',
      'dep.n2': ', где P — начальная сумма, r — годовая ставка (доля), m — число капитализаций в год, n — срок в годах. Проценты начисляются и на прошлые проценты, поэтому сумма растёт быстрее, чем при простом проценте. Пополнения вносятся в конце каждого месяца и тоже начинают приносить доход. Расчёт без учёта налогов.',
      'dep.lP': 'Начальная сумма',
      'dep.lR': 'Ставка',
      'dep.lN': 'Срок',
      'dep.lD': 'Пополнение в месяц',
      'dep.eNeg': 'Суммы не могут быть отрицательными',
      'dep.eRate': 'Ставка должна быть от 0 до 100%',
      'dep.eYears': 'Срок — целое число лет от 1 до 50',
      'dep.total': 'Итог через {n}',
      'dep.own': 'Вложено своих денег',
      'dep.income': 'Доход от процентов',
      'dep.h.year': 'Год',
      'dep.h.contrib': 'Вложено всего',
      'dep.h.interest': 'Проценты за год',
      'dep.h.balance': 'Сумма на конец года',

      'loan.title': 'Кредит: аннуитетный платёж',
      'loan.S': 'Сумма кредита, ₸',
      'loan.R': 'Ставка, % годовых',
      'loan.N': 'Срок, месяцев',
      'loan.n1': 'Аннуитет — одинаковый платёж каждый месяц: ',
      'loan.n2': ', где S — сумма кредита, i — ставка за месяц (годовая / 12 / 100), n — число месяцев. В начале большая часть платежа уходит на проценты, к концу — на погашение долга. Переплата = A · n − S. Реальный банк добавляет комиссии, смотрите ГЭСВ в договоре.',
      'loan.lS': 'Сумма кредита',
      'loan.lR': 'Ставка',
      'loan.lN': 'Срок',
      'loan.eS': 'Сумма кредита должна быть больше нуля',
      'loan.eRate': 'Ставка должна быть от 0 до 100%',
      'loan.eN': 'Срок — целое число месяцев от 1 до 360',
      'loan.pay': 'Ежемесячный платёж',
      'loan.total': 'Всего выплатите',
      'loan.over': 'Переплата',
      'loan.h.month': 'Месяц',
      'loan.h.pay': 'Платёж',
      'loan.h.interest': 'Проценты',
      'loan.h.principal': 'Основной долг',
      'loan.h.left': 'Остаток',

      'bud.title': 'Бюджет 50/30/20',
      'bud.I': 'Доход в месяц после налогов, ₸',
      'bud.n1': 'Правило делит доход на три части: ',
      'bud.f': '50% нужды · 30% желания · 20% сбережения',
      'bud.n2': '. Нужды — жильё, еда, транспорт, коммунальные услуги, обязательные платежи по кредитам. Желания — кафе, развлечения, покупки сверх необходимого. Сбережения — подушка безопасности (3–6 месячных расходов) и инвестиции. Это ориентир: при небольшом доходе доля нужд обычно выше.',
      'bud.lI': 'Доход',
      'bud.eNeg': 'Доход не может быть отрицательным',
      'bud.needs': 'Нужды (50%)',
      'bud.wants': 'Желания (30%)',
      'bud.save': 'Сбережения (20%)',
      'bud.year': 'Сбережения за год',

      'inf.title': 'Инфляция: сколько будут стоить деньги',
      'inf.A': 'Сумма сегодня, ₸',
      'inf.Pi': 'Инфляция, % в год',
      'inf.N': 'Через сколько лет',
      'inf.n1': 'Покупательная способность суммы через n лет: ',
      'inf.n2': ', а цена той же корзины товаров вырастет до ',
      'inf.n3': ', где π — годовая инфляция (доля). Чтобы сбережения не «таяли», их доходность должна быть выше инфляции.',
      'inf.lA': 'Сумма',
      'inf.lPi': 'Инфляция',
      'inf.lN': 'Срок',
      'inf.eNeg': 'Сумма не может быть отрицательной',
      'inf.ePi': 'Инфляция должна быть больше −100% и не больше 1000%',
      'inf.eN': 'Срок — целое число лет от 1 до 50',
      'inf.buys': 'Купит столько же, сколько сегодня',
      'inf.cost': 'Те же покупки будут стоить',
      'inf.loss': 'Потеря покупательной способности',
      'inf.h.year': 'Год',
      'inf.h.basket': 'Цена сегодняшней корзины',
      'inf.h.real': 'Реальная стоимость суммы'
    },
    en: {
      'e.noFormula': 'The formula is missing',
      'e.badNumber': 'Invalid number at position {pos}',
      'e.badChar': 'Invalid character “{c}” at position {pos}',
      'e.end': 'end of formula',
      'e.tok': '“{v}” (position {pos})',
      'e.expected': 'Expected “{t}” but found {d}',
      'e.unclosed': 'Unclosed bracket opened at position {pos}',
      'e.unknownFn': 'Unknown function “{f}”. Allowed: {list}',
      'e.arity': 'Function {f} takes {a} argument(s), got {n}',
      'e.unknownName': 'Unknown name “{v}”',
      'e.unknownVar': 'Unknown variable “{v}”',
      'e.unexpected': 'Unexpected {d}',
      'e.extra': 'Unexpected extra input: {d}',
      'e.notNumber': 'Value “{v}” is not a number',
      'e.div0': 'Division by zero: the denominator is 0',
      'e.pow': 'The power is undefined for these values',
      'e.sqrt': 'The square root of a negative number is undefined',
      'e.log': 'The logarithm is defined only for positive numbers',
      'e.fnNaN': 'Function {f} is undefined for these values',
      'e.internal': 'Internal parsing error',
      'e.inf': 'The result is too large or undefined',
      'e.fill': 'Fill in “{l}”',
      'e.nan': '“{l}” must be a number',

      'calc.none': 'There is no calculator for this formula.',
      'calc.badExpr': 'The calculator formula contains an error: ',
      'calc.result': 'Result',
      'calc.fail': 'Could not calculate: ',

      'quiz.soon': 'Questions for this topic are on their way.',
      'quiz.progress': 'Question {i} of {n}',
      'quiz.right': 'Correct!',
      'quiz.wrong': 'Incorrect.',
      'quiz.correctAnswer': 'Correct answer: ',
      'quiz.show': 'Show result',
      'quiz.next': 'Next question',
      'quiz.score': 'Score: {c} of {n}',
      'quiz.msg.all': 'Excellent, every answer is correct!',
      'quiz.msg.good': 'Good result. Review the questions you got wrong.',
      'quiz.msg.low': 'Reread the lesson and try again.',
      'quiz.shark.all': 'A true shark 🦈',
      'quiz.shark.good': 'Almost a shark. One more round!',
      'quiz.shark.low': 'One more round and you\'re a shark',
      'quiz.again': 'Try again',

      'dep.title': 'Deposit: compound interest with top-ups',
      'dep.P': 'Initial amount, ₸',
      'dep.R': 'Interest rate, % per year',
      'dep.N': 'Term, years',
      'dep.M': 'Compounding',
      'dep.m12': 'monthly',
      'dep.m4': 'quarterly',
      'dep.m1': 'yearly',
      'dep.D': 'Monthly top-up, ₸',
      'dep.n1': 'Without top-ups: ',
      'dep.n2': ', where P is the initial amount, r is the annual rate (as a fraction), m is the number of compounding periods per year, n is the term in years. Interest is also earned on past interest, so the amount grows faster than with simple interest. Top-ups are made at the end of each month and start earning too. Taxes are not included.',
      'dep.lP': 'Initial amount',
      'dep.lR': 'Interest rate',
      'dep.lN': 'Term',
      'dep.lD': 'Monthly top-up',
      'dep.eNeg': 'Amounts cannot be negative',
      'dep.eRate': 'The rate must be between 0 and 100%',
      'dep.eYears': 'The term must be a whole number of years from 1 to 50',
      'dep.total': 'Total after {n}',
      'dep.own': 'Your own money put in',
      'dep.income': 'Interest earned',
      'dep.h.year': 'Year',
      'dep.h.contrib': 'Total put in',
      'dep.h.interest': 'Interest for the year',
      'dep.h.balance': 'Balance at year end',

      'loan.title': 'Loan: annuity payment',
      'loan.S': 'Loan amount, ₸',
      'loan.R': 'Interest rate, % per year',
      'loan.N': 'Term, months',
      'loan.n1': 'An annuity is the same payment every month: ',
      'loan.n2': ', where S is the loan amount, i is the monthly rate (annual / 12 / 100), n is the number of months. At first most of the payment goes to interest, towards the end to repaying the debt. Overpayment = A · n − S. A real bank adds fees, so check the effective annual rate (GESV) in the contract.',
      'loan.lS': 'Loan amount',
      'loan.lR': 'Interest rate',
      'loan.lN': 'Term',
      'loan.eS': 'The loan amount must be greater than zero',
      'loan.eRate': 'The rate must be between 0 and 100%',
      'loan.eN': 'The term must be a whole number of months from 1 to 360',
      'loan.pay': 'Monthly payment',
      'loan.total': 'Total you will pay',
      'loan.over': 'Overpayment',
      'loan.h.month': 'Month',
      'loan.h.pay': 'Payment',
      'loan.h.interest': 'Interest',
      'loan.h.principal': 'Principal',
      'loan.h.left': 'Balance',

      'bud.title': 'The 50/30/20 budget',
      'bud.I': 'Monthly income after tax, ₸',
      'bud.n1': 'The rule splits income into three parts: ',
      'bud.f': '50% needs · 30% wants · 20% savings',
      'bud.n2': '. Needs are housing, food, transport, utilities and required loan payments. Wants are cafés, entertainment and purchases beyond the essentials. Savings are an emergency fund (3–6 months of expenses) and investments. It is a guideline: on a small income the share of needs is usually higher.',
      'bud.lI': 'Income',
      'bud.eNeg': 'Income cannot be negative',
      'bud.needs': 'Needs (50%)',
      'bud.wants': 'Wants (30%)',
      'bud.save': 'Savings (20%)',
      'bud.year': 'Savings per year',

      'inf.title': 'Inflation: what your money will be worth',
      'inf.A': 'Amount today, ₸',
      'inf.Pi': 'Inflation, % per year',
      'inf.N': 'In how many years',
      'inf.n1': 'Purchasing power of the amount in n years: ',
      'inf.n2': ', while the price of the same basket of goods will rise to ',
      'inf.n3': ', where π is annual inflation (as a fraction). To keep savings from “melting”, their return must beat inflation.',
      'inf.lA': 'Amount',
      'inf.lPi': 'Inflation',
      'inf.lN': 'Term',
      'inf.eNeg': 'The amount cannot be negative',
      'inf.ePi': 'Inflation must be above −100% and no more than 1000%',
      'inf.eN': 'The term must be a whole number of years from 1 to 50',
      'inf.buys': 'Will buy as much as today',
      'inf.cost': 'The same purchases will cost',
      'inf.loss': 'Loss of purchasing power',
      'inf.h.year': 'Year',
      'inf.h.basket': 'Price of today\'s basket',
      'inf.h.real': 'Real value of the amount'
    }
  };

  function tr(key, vars) {
    var s = (I18N[lang] && I18N[lang][key] != null) ? I18N[lang][key] : (I18N.ru[key] != null ? I18N.ru[key] : key);
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? String(vars[k]) : m; });
    return s;
  }
  function setLang(l) { lang = (l === 'en') ? 'en' : 'ru'; return lang; }
  function getLang() { return lang; }
  function locale() { return lang === 'en' ? 'en-US' : 'ru-RU'; }
  function yearsLabel(n) {
    if (lang === 'en') return n + (n === 1 ? ' year' : ' years');
    var m10 = n % 10, m100 = n % 100;
    return n + ' ' + ((m10 === 1 && m100 !== 11) ? 'год' : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? 'года' : 'лет');
  }
  // Язык по умолчанию — из <html lang> или сохранённого выбора (app.js всё равно вызывает setLang).
  try {
    if (typeof document !== 'undefined' && document.documentElement && /^en/i.test(document.documentElement.lang)) lang = 'en';
    else if (typeof window !== 'undefined' && window.localStorage && window.localStorage.getItem('econ1112.lang') === 'en') lang = 'en';
  } catch (e) { /* нет доступа к хранилищу */ }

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
    if (typeof src !== 'string') throw new ExprError(tr('e.noFormula'));
    var tokens = [];
    var i = 0;
    var n = src.length;
    while (i < n) {
      var c = src.charAt(i);
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }

      // Число: 12, 3.5, .5, 1e-3
      if ((c >= '0' && c <= '9') || (c === '.' && /[0-9]/.test(src.charAt(i + 1)))) {
        var m = /^(\d*\.?\d+(?:[eE][+-]?\d+)?|\d+\.(?:[eE][+-]?\d+)?)/.exec(src.slice(i));
        if (!m) throw new ExprError(tr('e.badNumber', { pos: i + 1 }));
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

      throw new ExprError(tr('e.badChar', { c: c, pos: i + 1 }));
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
      return t.type === 'end' ? tr('e.end') : tr('e.tok', { v: t.value, pos: t.pos + 1 });
    }
    function expect(type) {
      var t = next();
      if (t.type !== type) {
        throw new ExprError(tr('e.expected', { t: type, d: describe(t) }));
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
        if (peek().type !== ')') throw new ExprError(tr('e.unclosed', { pos: t.pos + 1 }));
        next();
        return inner;
      }
      if (t.type === 'id') {
        if (peek().type === '(') {
          var f = Object.prototype.hasOwnProperty.call(FUNCS, t.value) ? FUNCS[t.value] : null;
          if (!f) throw new ExprError(tr('e.unknownFn', { f: t.value, list: Object.keys(FUNCS).join(', ') }));
          next(); // (
          var args = [];
          if (peek().type !== ')') {
            args.push(parseExpr());
            while (peek().type === ',') { next(); args.push(parseExpr()); }
          }
          expect(')');
          if (args.length !== f.arity) {
            throw new ExprError(tr('e.arity', { f: t.value, a: f.arity, n: args.length }));
          }
          return { k: 'call', name: t.value, args: args };
        }
        if (t.value.indexOf('.') !== -1) throw new ExprError(tr('e.unknownName', { v: t.value }));
        if (allowed && !Object.prototype.hasOwnProperty.call(allowed, t.value)) {
          throw new ExprError(tr('e.unknownVar', { v: t.value }));
        }
        return { k: 'var', name: t.value };
      }
      throw new ExprError(tr('e.unexpected', { d: describe(t) }));
    }

    var ast = parseExpr();
    if (peek().type !== 'end') throw new ExprError(tr('e.extra', { d: describe(peek()) }));
    return ast;
  }

  function evalAst(node, vars) {
    switch (node.k) {
      case 'num': return node.v;
      case 'var':
        if (!vars || !Object.prototype.hasOwnProperty.call(vars, node.name)) {
          throw new ExprError(tr('e.unknownVar', { v: node.name }));
        }
        var v = vars[node.name];
        if (typeof v !== 'number' || !isFinite(v)) throw new ExprError(tr('e.notNumber', { v: node.name }));
        return v;
      case 'neg': return -evalAst(node.a, vars);
      case 'bin': {
        var a = evalAst(node.a, vars);
        var b = evalAst(node.b, vars);
        if (node.op === '+') return a + b;
        if (node.op === '-') return a - b;
        if (node.op === '*') return a * b;
        if (node.op === '/') {
          if (b === 0) throw new ExprError(tr('e.div0'));
          return a / b;
        }
        var r = Math.pow(a, b);
        if (isNaN(r)) throw new ExprError(tr('e.pow'));
        return r;
      }
      case 'call': {
        var args = [];
        for (var i = 0; i < node.args.length; i++) args.push(evalAst(node.args[i], vars));
        if (node.name === 'Math.sqrt' && args[0] < 0) throw new ExprError(tr('e.sqrt'));
        if (node.name === 'Math.log' && args[0] <= 0) throw new ExprError(tr('e.log'));
        var res = FUNCS[node.name].fn.apply(null, args);
        if (isNaN(res)) throw new ExprError(tr('e.fnNaN', { f: node.name }));
        return res;
      }
    }
    throw new ExprError(tr('e.internal'));
  }

  function compile(src, allowedVars) {
    var ast = parse(src, allowedVars);
    return function (vars) {
      var r = evalAst(ast, vars);
      if (!isFinite(r)) throw new ExprError(tr('e.inf'));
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
      return new Intl.NumberFormat(locale(), { maximumFractionDigits: d, minimumFractionDigits: 0 }).format(x);
    } catch (e) {
      return String(Math.round(x * Math.pow(10, d)) / Math.pow(10, d));
    }
  }
  function tenge(x) { return fmt(x, 0) + ' ₸'; }

  // Разбор числа из поля: допускает пробелы и запятую как десятичный знак.
  function readNumber(raw, label) {
    var s = String(raw == null ? '' : raw).replace(/[\s ]/g, '');
    // В EN «1,000,000» — разделители тысяч; иначе запятая — десятичный знак.
    if (lang === 'en' && /^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    if (s === '') throw new ExprError(tr('e.fill', { l: label }));
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) {
      throw new ExprError(tr('e.nan', { l: label }));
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
      card.appendChild(el('div', 'ft-note', tr('calc.none')));
      return;
    }

    var keys = calc.inputs.map(function (inp) { return inp.key; });
    var resultBox = el('div', 'ft-result');
    var run;
    try {
      run = compile(calc.expr, keys);
    } catch (e) {
      card.appendChild(resultBox);
      showError(resultBox, tr('calc.badExpr') + e.message);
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
        var label = calc.resultLabel || tr('calc.result');
        var unit = calc.resultUnit ? ' ' + calc.resultUnit : '';
        statLine(resultBox, label + ' =', fmt(r, 4) + unit, true);
      } catch (e) {
        if (e instanceof ExprError) showError(resultBox, e.message);
        else showError(resultBox, tr('calc.fail') + (e && e.message ? e.message : e));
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
      card.appendChild(el('div', 'ft-note', tr('quiz.soon')));
      return;
    }

    var idx = 0;
    var correct = 0;

    function showQuestion() {
      clear(card);
      var q = questions[idx];
      card.appendChild(el('div', 'ft-quiz-progress', tr('quiz.progress', { i: idx + 1, n: questions.length })));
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
        fb.appendChild(el('strong', null, right ? tr('quiz.right') : tr('quiz.wrong')));
        if (!right && q.options[q.answer] !== undefined) {
          fb.appendChild(el('div', null, tr('quiz.correctAnswer') + q.options[q.answer]));
        }
        if (q.explain) fb.appendChild(el('div', null, q.explain));
        card.appendChild(fb);
        var last = (idx === questions.length - 1);
        var nextBtn = el('button', 'ft-btn', last ? tr('quiz.show') : tr('quiz.next'));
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
      card.appendChild(el('div', 'ft-score', tr('quiz.score', { c: correct, n: questions.length })));
      var pct = correct / questions.length;
      var msg = pct === 1 ? tr('quiz.msg.all')
        : pct >= 0.7 ? tr('quiz.msg.good')
          : tr('quiz.msg.low');
      card.appendChild(el('div', 'ft-note', msg));
      var shark = el('div', 'ft-note');
      shark.textContent = pct === 1 ? tr('quiz.shark.all')
        : pct >= 0.7 ? tr('quiz.shark.good')
          : tr('quiz.shark.low');
      card.appendChild(shark);
      var again = el('button', 'ft-btn', tr('quiz.again'));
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
    var t = toolCard(container, tr('dep.title'));
    var fP = field(t.fields, tr('dep.P'), 500000);
    var fR = field(t.fields, tr('dep.R'), 14);
    var fN = field(t.fields, tr('dep.N'), 5);
    var fM = selectField(t.fields, tr('dep.M'), [[12, tr('dep.m12')], [4, tr('dep.m4')], [1, tr('dep.m1')]], 12);
    var fD = field(t.fields, tr('dep.D'), 20000);
    note(t.card, [
      tr('dep.n1'), { f: 'S = P · (1 + r/m)^(m·n)' }, tr('dep.n2')
    ]);

    liveUpdate([fP, fR, fN, fM, fD], function () {
      var P = readNumber(fP.value, tr('dep.lP'));
      var r = readNumber(fR.value, tr('dep.lR')) / 100;
      var n = readNumber(fN.value, tr('dep.lN'));
      var m = parseInt(fM.value, 10);
      var D = readNumber(fD.value, tr('dep.lD'));
      need(P >= 0 && D >= 0, tr('dep.eNeg'));
      need(r >= 0 && r <= 1, tr('dep.eRate'));
      need(n >= 1 && n <= 50 && Math.floor(n) === n, tr('dep.eYears'));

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
      statLine(t.result, tr('dep.total', { n: yearsLabel(n) }), tenge(balance), true);
      statLine(t.result, tr('dep.own'), tenge(contributed));
      statLine(t.result, tr('dep.income'), tenge(balance - contributed));
      t.result.appendChild(table([tr('dep.h.year'), tr('dep.h.contrib'), tr('dep.h.interest'), tr('dep.h.balance')], rows));
    }, t.result);
  }

  // 6.2 Кредит: аннуитет
  function loanTool(container) {
    var t = toolCard(container, tr('loan.title'));
    var fS = field(t.fields, tr('loan.S'), 1000000);
    var fR = field(t.fields, tr('loan.R'), 20);
    var fN = field(t.fields, tr('loan.N'), 12);
    note(t.card, [
      tr('loan.n1'), { f: 'A = S · i / (1 − (1 + i)^(−n))' }, tr('loan.n2')
    ]);

    liveUpdate([fS, fR, fN], function () {
      var S = readNumber(fS.value, tr('loan.lS'));
      var rate = readNumber(fR.value, tr('loan.lR'));
      var n = readNumber(fN.value, tr('loan.lN'));
      need(S > 0, tr('loan.eS'));
      need(rate >= 0 && rate <= 100, tr('loan.eRate'));
      need(n >= 1 && n <= 360 && Math.floor(n) === n, tr('loan.eN'));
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
      statLine(t.result, tr('loan.pay'), tenge(A), true);
      statLine(t.result, tr('loan.total'), tenge(totalPaid));
      statLine(t.result, tr('loan.over'), tenge(totalPaid - S));
      t.result.appendChild(table([tr('loan.h.month'), tr('loan.h.pay'), tr('loan.h.interest'), tr('loan.h.principal'), tr('loan.h.left')], rows));
    }, t.result);
  }

  // 6.3 Бюджет 50/30/20
  function budgetTool(container) {
    var t = toolCard(container, tr('bud.title'));
    var fI = field(t.fields, tr('bud.I'), 300000);
    note(t.card, [
      tr('bud.n1'), { f: tr('bud.f') }, tr('bud.n2')
    ]);

    liveUpdate([fI], function () {
      var I = readNumber(fI.value, tr('bud.lI'));
      need(I >= 0, tr('bud.eNeg'));
      clear(t.result);
      var parts = [[tr('bud.needs'), 0.5], [tr('bud.wants'), 0.3], [tr('bud.save'), 0.2]];
      var bars = el('div', 'ft-bars');
      parts.forEach(function (p, i) {
        var b = el('div', 'ft-bar ft-bar-' + (i + 1), Math.round(p[1] * 100) + '%');
        b.style.width = (p[1] * 100) + '%';
        bars.appendChild(b);
      });
      t.result.appendChild(bars);
      parts.forEach(function (p) { statLine(t.result, p[0], tenge(I * p[1])); });
      statLine(t.result, tr('bud.year'), tenge(I * 0.2 * 12), true);
    }, t.result);
  }

  // 6.4 Инфляция
  function inflationTool(container) {
    var t = toolCard(container, tr('inf.title'));
    var fA = field(t.fields, tr('inf.A'), 100000);
    var fPi = field(t.fields, tr('inf.Pi'), 8.5);
    var fN = field(t.fields, tr('inf.N'), 10);
    note(t.card, [
      tr('inf.n1'), { f: 'S / (1 + π)^n' }, tr('inf.n2'), { f: 'S · (1 + π)^n' }, tr('inf.n3')
    ]);

    liveUpdate([fA, fPi, fN], function () {
      var S = readNumber(fA.value, tr('inf.lA'));
      var pi = readNumber(fPi.value, tr('inf.lPi')) / 100;
      var n = readNumber(fN.value, tr('inf.lN'));
      need(S >= 0, tr('inf.eNeg'));
      need(pi > -1 && pi <= 10, tr('inf.ePi'));
      need(n >= 1 && n <= 50 && Math.floor(n) === n, tr('inf.eN'));
      var rows = [];
      for (var y = 1; y <= n; y++) {
        var k = Math.pow(1 + pi, y);
        rows.push([String(y), tenge(S * k), tenge(S / k)]);
      }
      var K = Math.pow(1 + pi, n);
      clear(t.result);
      statLine(t.result, tr('inf.buys'), tenge(S / K), true);
      statLine(t.result, tr('inf.cost'), tenge(S * K));
      statLine(t.result, tr('inf.loss'), fmt((1 - 1 / K) * 100, 1) + '%');
      t.result.appendChild(table([tr('inf.h.year'), tr('inf.h.basket'), tr('inf.h.real')], rows));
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
    // язык интерфейса инструментов: 'ru' (по умолчанию) или 'en'
    setLang: setLang,
    getLang: getLang,
    // вспомогательное: безопасное вычисление выражения (используется в самопроверке)
    evaluate: evaluate,
    ExprError: ExprError
  };
  Object.defineProperty(root.FinTools, 'lang', { get: getLang, set: setLang, enumerable: true });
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
    // Язык: EN-сообщения и возврат к RU.
    cases.push({ expr: 'lang' });
    T.setLang('en');
    try { T.evaluate('1 / 0', {}); failed++; console.log('FAIL EN: нет ошибки'); } catch (e) {
      if (e.message.indexOf('Division by zero') === 0 && T.lang === 'en') console.log('ok   EN -> ' + e.message);
      else { failed++; console.log('FAIL EN -> ' + e.message); }
    }
    T.lang = 'ru';
    if (T.getLang() !== 'ru') { failed++; console.log('FAIL setLang ru'); }
    console.log((cases.length - failed) + '/' + cases.length + ' тестов пройдено');
    if (failed) process.exitCode = 1;
  })();
}
