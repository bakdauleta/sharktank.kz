/* Экономика 11–12 — каркас приложения: роутинг, экраны, поиск, прогресс, язык RU/EN.
   Контент: content/*.json (RU) и content/en/*.json (EN, с фолбэком на RU).
   Инструменты: window.FinTools (js/tools.js). */
(function () {
  'use strict';

  // ---------- Язык ----------
  var LANG_KEY = 'econ1112.lang';
  var LANGS = ['ru', 'en'];

  function detectLang() {
    var m = /[?&]lang=(ru|en)(?:&|$)/i.exec(location.search);
    if (m) {
      var l = m[1].toLowerCase();
      try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* приватный режим */ }
      return l;
    }
    try {
      var s = localStorage.getItem(LANG_KEY);
      if (LANGS.indexOf(s) >= 0) return s;
    } catch (e) { /* приватный режим */ }
    return 'ru';
  }
  var lang = detectLang();

  var I18N = {
    ru: {
      'doc.title': 'SharkLab · Экономика 11–12',
      'doc.desc': 'SharkLab — учебное приложение по основам экономики и финансовой грамотности для 11–12 классов.',
      'skip': 'К содержимому',
      'brand.aria': 'SharkLab, экономика 11–12, на главную',
      'brand.grade': 'экономика 11–12',
      'nav.aria': 'Основная навигация',
      'nav.home': 'Темы',
      'nav.personal': 'Мои финансы',
      'nav.glossary': 'Термины EN',
      'search.label': 'Поиск по темам, формулам и терминам',
      'search.ph': 'Поиск: термин, формула, тема',
      'search.btn': 'Найти',
      'lang.aria': 'Switch to English',
      'lang.title': 'Язык: русский. Нажмите, чтобы переключить на английский',
      'loading': 'Загрузка…',
      'footer.club': 'SharkLab — клуб разбора финансов.',
      'footer.disclaimer': 'Учебное приложение. Не финансовая рекомендация.',

      'ph.title': 'Контент готовится',
      'ph.text': 'Этот раздел скоро появится. Загляните позже.',
      'tool.ph.title': 'Инструмент готовится',
      'tool.ph.text': 'Интерактивная часть ещё не подключена. Остальные материалы уже доступны.',
      'tool.err.title': 'Инструмент временно недоступен',
      'tool.err.text': 'Попробуйте обновить страницу позже.',

      'progress.best': 'Квиз: лучший результат {pct}%',
      'progress.none': 'Квиз ещё не пройден',
      'progress.aria': 'Прогресс по теме',

      'home.eyebrow': 'SharkLab · клуб разбора финансов',
      'home.h1': 'Экономика 11–12. ',
      'home.h1em': 'Считаем цифры.',
      'home.lead': 'Короткие уроки, формулы с калькуляторами и квизы по базовой экономике 11–12 классов от клуба SharkLab. Всё, чтобы понимать, как устроены рынки, деньги и собственный бюджет.',
      'home.why1': 'Повторить тему перед уроком или СОР/СОЧ за 15 минут.',
      'home.why2': 'Разобрать формулу на примере и сразу посчитать свои числа.',
      'home.why3': 'Применить знания к своим деньгам: вклад, кредит, бюджет, инфляция в тенге.',
      'home.start': 'Начать с первой темы',
      'home.topics': 'Темы курса',
      'home.done': 'Квизы пройдены: {done} из {total}',
      'home.about': 'О клубе',
      'home.about1': 'SharkLab — клуб разбора финансов. Мы разбираем отчётности компаний, читаем кейсы и встречаемся с фаундерами, чтобы смотреть на деньги трезво.',
      'home.about2': 'Считаем цифры. Говорим честно. Sharks only.',
      'home.insta': 'Instagram клуба',
      'grade': '{g} класс',

      'tab.lesson': 'Урок',
      'tab.formulas': 'Формулы',
      'tab.quiz': 'Квиз',
      'topic.tabs.aria': 'Разделы темы',
      'topic.crumbs.aria': 'Навигация',
      'topic.back': '← Все темы',
      'topic.eyebrow': 'Тема {n}',
      'topic.subtopics': 'Подтемы',
      'topic.advanced': 'Сложные: стартапы и инвестиции',

      'tg.h': 'Термины на английском',
      'tg.all': 'Все термины темы →',

      'gl.eyebrow': 'Словарь',
      'gl.h1': 'Термины EN',
      'gl.lead': 'Английские экономические термины с переводом на русский и казахский. Полезно для билингвальных заданий и экзаменов.',
      'gl.lead.ruDefs': '',
      'gl.empty': 'Словарь пуст',
      'gl.loading': 'Словарь загружается или недоступен',
      'gl.soon': 'Термины появятся здесь, как только словарь будет готов. Загляните позже.',
      'gl.filter.ph': 'Фильтр: слово на EN, RU или KZ',
      'gl.filter.label': 'Фильтр терминов',
      'gl.chips.aria': 'Фильтр по темам',
      'gl.cards': 'Режим карточек',
      'gl.cards.on': 'Режим карточек: вкл',
      'gl.all': 'Все',
      'gl.none': 'Ничего не найдено.',
      'gl.hint': 'нажмите, чтобы увидеть перевод',

      'lesson.soon': 'Текст урока по этой теме скоро появится.',
      'lesson.terms': 'Ключевые термины',
      'formulas.soon': 'Формулы по этой теме скоро появятся.',
      'formula.aria': 'Формула',
      'formula.vars': 'Переменные',
      'formula.example': 'Пример. ',
      'formula.solution': 'Решение. ',
      'formula.answer': 'Ответ: ',
      'formula.calc': 'Посчитать',
      'formula.hide': 'Скрыть калькулятор',

      'quiz.soon': 'Вопросы квиза по этой теме скоро появятся.',
      'quiz.prev': 'Прошлый результат: {c} из {t} · лучший {best}%',
      'quiz.saved': 'Результат сохранён: {c} из {t}. ',
      'quiz.best': 'Лучший результат по теме: {pct}%. ',
      'quiz.toTopics': 'К списку тем',

      'personal.eyebrow': 'Практика',
      'personal.h1': 'Мои финансы',
      'personal.lead': 'Калькуляторы для своих денег в тенге: сложный процент и депозит, кредит и аннуитет, бюджет 50/30/20, инфляция. Расчёты учебные и приблизительные.',

      'search.h1q': 'Поиск: «{q}»',
      'search.h1': 'Поиск',
      'search.hint': 'Введите слово в строку поиска: например, «эластичность», «инфляция» или «ВВП».',
      'search.found': 'Найдено: {n}',
      'search.none': 'Ничего не найдено.',
      'search.partial': 'Часть материалов ещё готовится, поэтому результатов может быть меньше.',
      'search.g.topics': 'Темы',
      'search.g.formulas': 'Формулы',
      'search.g.terms': 'Термины',
      'search.g.gloss': 'Термины EN',
      'search.m.topic': 'Тема',
      'search.m.formula': 'Формула · {t}',
      'search.m.term': 'Термин · {t}',
      'search.m.gloss': 'Термин EN · {t}',

      'nf.h1': 'Страница не найдена',
      'nf.text': 'Такого раздела нет. ',
      'nf.back': 'Вернуться к темам'
    },
    en: {
      'doc.title': 'SharkLab · Economics 11–12',
      'doc.desc': 'SharkLab is a learning app on basic economics and financial literacy for grades 11–12.',
      'skip': 'Skip to content',
      'brand.aria': 'SharkLab, economics 11–12, home',
      'brand.grade': 'economics 11–12',
      'nav.aria': 'Main navigation',
      'nav.home': 'Topics',
      'nav.personal': 'My finances',
      'nav.glossary': 'Glossary',
      'search.label': 'Search topics, formulas and terms',
      'search.ph': 'Search: term, formula, topic',
      'search.btn': 'Search',
      'lang.aria': 'Переключить на русский',
      'lang.title': 'Language: English. Click to switch to Russian',
      'loading': 'Loading…',
      'footer.club': 'SharkLab — a club for breaking down finance.',
      'footer.disclaimer': 'Educational app. Not financial advice.',

      'ph.title': 'Content is on its way',
      'ph.text': 'This section is coming soon. Check back later.',
      'tool.ph.title': 'Tool is on its way',
      'tool.ph.text': 'The interactive part is not connected yet. The rest of the material is already available.',
      'tool.err.title': 'Tool is temporarily unavailable',
      'tool.err.text': 'Try reloading the page later.',

      'progress.best': 'Quiz: best score {pct}%',
      'progress.none': 'Quiz not taken yet',
      'progress.aria': 'Topic progress',

      'home.eyebrow': 'SharkLab · finance breakdown club',
      'home.h1': 'Economics 11–12. ',
      'home.h1em': 'We run the numbers.',
      'home.lead': 'Short lessons, formulas with calculators and quizzes on basic economics for grades 11–12 from the SharkLab club. Everything you need to understand how markets, money and your own budget work.',
      'home.why1': 'Review a topic before class or a test in 15 minutes.',
      'home.why2': 'Work through a formula with an example and plug in your own numbers.',
      'home.why3': 'Apply it to your own money: deposits, loans, budget, inflation in tenge.',
      'home.start': 'Start with the first topic',
      'home.topics': 'Course topics',
      'home.done': 'Quizzes completed: {done} of {total}',
      'home.about': 'About the club',
      'home.about1': 'SharkLab is a club for breaking down finance. We analyse company reports, study cases and meet founders to look at money with a clear head.',
      'home.about2': 'We run the numbers. We speak honestly. Sharks only.',
      'home.insta': 'Club Instagram',
      'grade': 'Grade {g}',

      'tab.lesson': 'Lesson',
      'tab.formulas': 'Formulas',
      'tab.quiz': 'Quiz',
      'topic.tabs.aria': 'Topic sections',
      'topic.crumbs.aria': 'Breadcrumbs',
      'topic.back': '← All topics',
      'topic.eyebrow': 'Topic {n}',
      'topic.subtopics': 'Subtopics',
      'topic.advanced': 'Advanced: startups & investing',

      'tg.h': 'Terms in English',
      'tg.all': 'All terms for this topic →',

      'gl.eyebrow': 'Glossary',
      'gl.h1': 'Glossary',
      'gl.lead': 'English economics terms with Russian and Kazakh translations. Useful for bilingual assignments and exams.',
      'gl.lead.ruDefs': ' Some definitions are in Russian for now.',
      'gl.empty': 'The glossary is empty',
      'gl.loading': 'The glossary is loading or unavailable',
      'gl.soon': 'Terms will appear here as soon as the glossary is ready. Check back later.',
      'gl.filter.ph': 'Filter: a word in EN, RU or KZ',
      'gl.filter.label': 'Filter terms',
      'gl.chips.aria': 'Filter by topic',
      'gl.cards': 'Flashcards',
      'gl.cards.on': 'Flashcards: on',
      'gl.all': 'All',
      'gl.none': 'Nothing found.',
      'gl.hint': 'tap to see the translation',

      'lesson.soon': 'The lesson for this topic is coming soon.',
      'lesson.terms': 'Key terms',
      'formulas.soon': 'Formulas for this topic are coming soon.',
      'formula.aria': 'Formula',
      'formula.vars': 'Variables',
      'formula.example': 'Example. ',
      'formula.solution': 'Solution. ',
      'formula.answer': 'Answer: ',
      'formula.calc': 'Calculate',
      'formula.hide': 'Hide calculator',

      'quiz.soon': 'Quiz questions for this topic are coming soon.',
      'quiz.prev': 'Last score: {c} of {t} · best {best}%',
      'quiz.saved': 'Score saved: {c} of {t}. ',
      'quiz.best': 'Best score for this topic: {pct}%. ',
      'quiz.toTopics': 'Back to topics',

      'personal.eyebrow': 'Practice',
      'personal.h1': 'My finances',
      'personal.lead': 'Calculators for your own money in tenge: compound interest and deposits, loans and annuities, the 50/30/20 budget, inflation. The results are educational and approximate.',

      'search.h1q': 'Search: “{q}”',
      'search.h1': 'Search',
      'search.hint': 'Type a word into the search box, for example “elasticity”, “inflation” or “GDP”.',
      'search.found': 'Found: {n}',
      'search.none': 'Nothing found.',
      'search.partial': 'Some material is still being prepared, so there may be fewer results.',
      'search.g.topics': 'Topics',
      'search.g.formulas': 'Formulas',
      'search.g.terms': 'Terms',
      'search.g.gloss': 'Glossary',
      'search.m.topic': 'Topic',
      'search.m.formula': 'Formula · {t}',
      'search.m.term': 'Term · {t}',
      'search.m.gloss': 'Glossary · {t}',

      'nf.h1': 'Page not found',
      'nf.text': 'There is no such section. ',
      'nf.back': 'Back to topics'
    }
  };

  // t('key', { name: value }) — строка интерфейса на текущем языке (фолбэк на RU, затем на сам ключ).
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key] != null) ? I18N[lang][key] : (I18N.ru[key] != null ? I18N.ru[key] : key);
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? String(vars[k]) : m; });
    return s;
  }
  function termsCount(n) {
    if (lang === 'en') return n + (n === 1 ? ' term' : ' terms');
    var m10 = n % 10, m100 = n % 100;
    var word = (m10 === 1 && m100 !== 11) ? 'термин' : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? 'термина' : 'терминов';
    return n + ' ' + word;
  }

  // ---------- Запасной список тем (если topics.json ещё не готов) ----------
  var FALLBACK_TOPICS_I18N = {
    ru: [
      { id: 'basics', title: 'Основы экономики', grade: '11', subtopics: ['Потребности', 'Ресурсы', 'Альтернативная стоимость', 'КПВ'] },
      { id: 'supply-demand', title: 'Спрос и предложение', grade: '11', subtopics: ['Закон спроса', 'Эластичность', 'Равновесие'] },
      { id: 'firm', title: 'Фирма', grade: '11', subtopics: ['Издержки', 'Выручка', 'Прибыль'] },
      { id: 'markets', title: 'Рыночные структуры', grade: '11', subtopics: ['Конкуренция', 'Монополия', 'Олигополия'] },
      { id: 'money-banks', title: 'Деньги и банки', grade: '12', subtopics: ['Инфляция', 'Простой и сложный процент', 'Депозиты', 'Кредиты'] },
      { id: 'macro', title: 'Макроэкономика', grade: '12', subtopics: ['ВВП', 'Безработица', 'Инфляция', 'Фискальная и монетарная политика'] },
      { id: 'trade', title: 'Международная торговля', grade: '12', subtopics: ['Торговля', 'Валютный курс'] },
      { id: 'personal', title: 'Личные финансы', grade: '12', subtopics: ['Бюджет', 'Налоги РК', 'Инвестиции', 'Риск'] }
    ],
    en: [
      { id: 'basics', title: 'Economics basics', grade: '11', subtopics: ['Needs', 'Resources', 'Opportunity cost', 'PPF'] },
      { id: 'supply-demand', title: 'Supply and demand', grade: '11', subtopics: ['Law of demand', 'Elasticity', 'Equilibrium'] },
      { id: 'firm', title: 'The firm', grade: '11', subtopics: ['Costs', 'Revenue', 'Profit'] },
      { id: 'markets', title: 'Market structures', grade: '11', subtopics: ['Competition', 'Monopoly', 'Oligopoly'] },
      { id: 'money-banks', title: 'Money and banks', grade: '12', subtopics: ['Inflation', 'Simple and compound interest', 'Deposits', 'Loans'] },
      { id: 'macro', title: 'Macroeconomics', grade: '12', subtopics: ['GDP', 'Unemployment', 'Inflation', 'Fiscal and monetary policy'] },
      { id: 'trade', title: 'International trade', grade: '12', subtopics: ['Trade', 'Exchange rate'] },
      { id: 'personal', title: 'Personal finance', grade: '12', subtopics: ['Budget', 'Taxes in Kazakhstan', 'Investing', 'Risk'] }
    ]
  };
  function fallbackTopics() { return FALLBACK_TOPICS_I18N[lang] || FALLBACK_TOPICS_I18N.ru; }
  var TOPIC_ORDER = FALLBACK_TOPICS_I18N.ru.map(function (x) { return x.id; });
  // Категория словаря без своей темы в topics.json.
  var ADVANCED = 'advanced';

  var PROGRESS_KEY = 'econ1112.progress.v1';
  var main = document.getElementById('main');

  // ---------- Утилиты ----------
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    append(node, children);
    return node;
  }
  function append(node, children) {
    if (children == null) return node;
    if (!Array.isArray(children)) children = [children];
    children.forEach(function (c) {
      if (c == null || c === false) return;
      node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return node;
  }
  function str(v) { return v == null ? '' : String(v); }
  function norm(s) { return str(s).toLowerCase().replace(/ё/g, 'е'); }
  function arr(v) { return Array.isArray(v) ? v : []; }

  function placeholder(title, text) {
    return el('div', { class: 'placeholder', role: 'status' }, [
      el('strong', { text: title || t('ph.title') }),
      el('p', { text: text || t('ph.text') })
    ]);
  }
  function toolsPlaceholder() {
    return placeholder(t('tool.ph.title'), t('tool.ph.text'));
  }
  function hasTool(name) {
    return !!(window.FinTools && typeof window.FinTools[name] === 'function');
  }
  // Безопасный вызов инструмента: ошибки внутри не роняют всё приложение.
  function runTool(name, container, args) {
    if (!hasTool(name)) { container.replaceChildren(toolsPlaceholder()); return; }
    try {
      window.FinTools[name].apply(window.FinTools, [container].concat(args || []));
    } catch (e) {
      console.error('FinTools.' + name + ':', e);
      container.replaceChildren(placeholder(t('tool.err.title'), t('tool.err.text')));
    }
  }

  // ---------- Загрузка контента ----------
  // Переводимые файлы и поле, по которому записи EN сопоставляются с RU.
  var LOCALIZED = { topics: 'id', lessons: 'topic', formulas: 'id' };
  var cache = {};

  function fetchArray(path) {
    return fetch(path, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { if (!Array.isArray(data)) throw new Error('not an array'); return data; });
  }
  function loadRu(name) {
    var key = 'ru:' + name;
    if (!cache[key]) {
      cache[key] = fetchArray('content/' + name + '.json')
        .catch(function (e) { console.warn('content/' + name + '.json недоступен:', e.message || e); return null; });
    }
    return cache[key];
  }
  // В EN берём content/en/<name>.json; чего в нём нет (или файла нет / он битый) — из русского файла.
  function load(name) {
    if (lang !== 'en' || !LOCALIZED[name]) return loadRu(name);
    var key = 'en:' + name;
    if (!cache[key]) {
      var idField = LOCALIZED[name];
      cache[key] = fetchArray('content/en/' + name + '.json')
        .then(function (en) {
          return loadRu(name).then(function (ru) {
            var have = {};
            en.forEach(function (x) { if (x && x[idField] != null) have[x[idField]] = true; });
            arr(ru).forEach(function (x) { if (x && x[idField] != null && !have[x[idField]]) en.push(x); });
            return en;
          });
        }, function () { return loadRu(name); });
    }
    return cache[key];
  }
  function loadAll() {
    return Promise.all([load('topics'), load('formulas'), load('lessons'), load('glossary')]).then(function (res) {
      var topics = res[0];
      var list;
      if (topics && topics.length) {
        list = topics.filter(function (x) { return x && x.id; });
        list.sort(function (a, b) {
          var ia = TOPIC_ORDER.indexOf(a.id), ib = TOPIC_ORDER.indexOf(b.id);
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        });
        // Темы из контракта, которых нет в файле, всё равно показываем.
        fallbackTopics().forEach(function (f) {
          if (!list.some(function (x) { return x.id === f.id; })) list.push(f);
        });
      } else {
        list = fallbackTopics();
      }
      return {
        topics: list,
        formulas: (res[1] || []).filter(function (f) { return f && f.topic; }),
        lessons: (res[2] || []).filter(function (l) { return l && l.topic; }),
        glossary: (res[3] || []).filter(function (g) { return g && g.en; })
          .sort(function (a, b) { return str(a.en).toLowerCase().localeCompare(str(b.en).toLowerCase(), 'en'); }),
        has: { topics: !!topics, formulas: !!res[1], lessons: !!res[2], glossary: !!res[3] }
      };
    });
  }
  // Названия тем по id, включая категорию словаря «advanced».
  function topicTitles(data) {
    var titleOf = {};
    data.topics.forEach(function (x) { titleOf[x.id] = x.title; });
    titleOf[ADVANCED] = t('topic.advanced');
    return titleOf;
  }
  function glossDef(g) {
    return (lang === 'en' && g.def_en) ? g.def_en : g.def;
  }

  // ---------- Прогресс ----------
  function getProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveQuizResult(topicId, res) {
    var correct = Number(res && res.correct) || 0;
    var total = Number(res && res.total) || 0;
    if (!total) return;
    var all = getProgress();
    var prev = all[topicId] || {};
    var pct = Math.round(correct / total * 100);
    all[topicId] = {
      last: { correct: correct, total: total },
      best: Math.max(prev.best || 0, pct),
      attempts: (prev.attempts || 0) + 1,
      updated: new Date().toISOString()
    };
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(all)); } catch (e) { /* приватный режим */ }
  }
  function progressBlock(topicId) {
    var p = getProgress()[topicId];
    var pct = p ? p.best : 0;
    var label = p ? t('progress.best', { pct: pct }) : t('progress.none');
    return el('div', { class: 'progress' + (pct >= 80 ? ' done' : '') }, [
      el('div', { class: 'progress-label' }, [el('span', { text: label })]),
      el('div', {
        class: 'progress-bar', role: 'progressbar',
        'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct,
        'aria-label': t('progress.aria')
      }, el('div', { class: 'progress-fill', style: 'width:' + pct + '%' }))
    ]);
  }

  // ---------- Роутинг ----------
  function parseHash() {
    var raw = location.hash.replace(/^#/, '');
    var h;
    try { h = decodeURIComponent(raw); } catch (e) { h = raw; }
    if (!h || h === 'home') return { view: 'home' };
    if (h === 'personal') return { view: 'personal' };
    if (h === 'glossary' || h.indexOf('glossary?') === 0) {
      var tm = h.match(/[?&]topic=([a-z0-9-]+)/);
      return { view: 'glossary', topic: tm ? tm[1] : '' };
    }
    if (h.indexOf('search') === 0) {
      var q = h.indexOf('?q=') >= 0 ? h.slice(h.indexOf('?q=') + 3) : '';
      return { view: 'search', q: q };
    }
    var m = h.match(/^topic-([a-z0-9-]+?)(?:\/(lesson|formulas|quiz))?(?:\/(.+))?$/);
    if (m) return { view: 'topic', id: m[1], tab: m[2] || 'lesson', anchor: m[3] || '' };
    return { view: 'notfound' };
  }

  var lastKey = '';
  var keepFocus = false; // после смены языка не уводить фокус с переключателя
  function render() {
    var route = parseHash();
    var key = route.view + ':' + (route.id || '');
    var sameTopic = key === lastKey && route.view === 'topic';
    lastKey = key;
    var holdFocus = keepFocus;
    keepFocus = false;
    var renderLang = lang;

    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var active = (a.getAttribute('data-nav') === 'home' && (route.view === 'home' || route.view === 'topic')) ||
        a.getAttribute('data-nav') === route.view;
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var si = document.getElementById('search-input');
    if (route.view === 'search' && si && document.activeElement !== si) si.value = route.q;

    loadAll().then(function (data) {
      if (renderLang !== lang) return; // язык сменился, пока грузился контент
      var view;
      if (route.view === 'home') view = viewHome(data);
      else if (route.view === 'topic') view = viewTopic(data, route);
      else if (route.view === 'personal') view = viewPersonal();
      else if (route.view === 'glossary') view = viewGlossary(data, route.topic);
      else if (route.view === 'search') view = viewSearch(data, route.q);
      else view = viewNotFound();

      main.replaceChildren(view);
      if (holdFocus) return;
      if (route.anchor) {
        var target = document.getElementById(route.anchor);
        if (target) {
          target.scrollIntoView({ block: 'start' });
          target.classList.add('flash');
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
          return;
        }
      }
      if (sameTopic) {
        var tab = main.querySelector('.tab[aria-selected="true"]');
        if (tab) tab.focus();
      } else if (route.view !== 'search' || document.activeElement !== si) {
        window.scrollTo(0, 0);
        var h1 = main.querySelector('h1');
        if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
      }
    });
  }

  // ---------- Главная ----------
  function topicNumber(id) {
    var i = TOPIC_ORDER.indexOf(id);
    return i >= 0 ? (i + 1 < 10 ? '0' : '') + (i + 1) : '';
  }

  function viewHome(data) {
    var progress = getProgress();
    var done = data.topics.filter(function (x) { return progress[x.id]; }).length;

    var hero = el('section', { class: 'hero' }, [
      el('p', { class: 'eyebrow', text: t('home.eyebrow') }),
      el('h1', null, [t('home.h1'), el('em', { class: 'hero-em', text: t('home.h1em') })]),
      el('p', { class: 'lead', text: t('home.lead') }),
      el('ul', { class: 'why-list' }, [
        el('li', { text: t('home.why1') }),
        el('li', { text: t('home.why2') }),
        el('li', { text: t('home.why3') })
      ]),
      el('p', { class: 'sig', text: 'Sharks only.' }),
      el('div', { class: 'hero-actions' }, [
        el('a', { class: 'btn btn-primary', href: '#topic-' + data.topics[0].id, text: t('home.start') }),
        el('a', { class: 'btn', href: '#personal', text: t('nav.personal') })
      ])
    ]);

    var grid = el('ul', { class: 'topic-grid' }, data.topics.map(function (x) {
      var lesson = data.lessons.find(function (l) { return l.topic === x.id; });
      var desc = arr(x.subtopics).join(' · ') || (lesson && lesson.summary) || '';
      return el('li', null, el('a', { class: 'topic-card', href: '#topic-' + x.id }, [
        el('span', { class: 'topic-num' }, [topicNumber(x.id) + ' ', x.grade ? el('span', { class: 'grade-badge', text: t('grade', { g: x.grade }) }) : null]),
        el('h3', { text: str(x.title) }),
        el('p', { text: desc }),
        progressBlock(x.id)
      ]));
    }));

    return el('div', null, [
      hero,
      el('section', { 'aria-labelledby': 'topics-h' }, [
        el('div', { class: 'section-head' }, [
          el('h2', { id: 'topics-h', text: t('home.topics') }),
          el('span', { class: 'overall', text: t('home.done', { done: done, total: data.topics.length }) })
        ]),
        grid
      ]),
      el('section', { class: 'about-club', 'aria-labelledby': 'about-h' }, [
        el('h2', { id: 'about-h', text: t('home.about') }),
        el('p', { text: t('home.about1') }),
        el('p', { text: t('home.about2') }),
        el('a', { class: 'btn', href: 'https://www.instagram.com/sharklab.vc/', target: '_blank', rel: 'noopener', text: t('home.insta') })
      ])
    ]);
  }

  // ---------- Экран темы ----------
  var TABS = ['lesson', 'formulas', 'quiz'];

  function viewTopic(data, route) {
    var topic = data.topics.find(function (x) { return x.id === route.id; });
    if (!topic) return viewNotFound();
    var lesson = data.lessons.find(function (l) { return l.topic === topic.id; });
    var formulas = data.formulas.filter(function (f) { return f.topic === topic.id; });

    var tablist = el('div', { class: 'tabs', role: 'tablist', 'aria-label': t('topic.tabs.aria') });
    TABS.forEach(function (tabId, i) {
      var selected = tabId === route.tab;
      tablist.appendChild(el('button', {
        class: 'tab', role: 'tab', type: 'button', id: 'tab-' + tabId,
        'aria-selected': selected ? 'true' : 'false',
        'aria-controls': 'panel',
        tabindex: selected ? '0' : '-1',
        text: t('tab.' + tabId),
        onclick: function () { location.hash = 'topic-' + topic.id + '/' + tabId; },
        onkeydown: function (e) {
          var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          var next = TABS[(i + dir + TABS.length) % TABS.length];
          location.hash = 'topic-' + topic.id + '/' + next;
        }
      }));
    });

    var panel = el('section', { class: 'panel', id: 'panel', role: 'tabpanel', 'aria-labelledby': 'tab-' + route.tab });
    if (route.tab === 'formulas') panel.appendChild(formulasPanel(formulas));
    else if (route.tab === 'quiz') panel.appendChild(quizPanel(topic, lesson));
    else panel.appendChild(lessonPanel(lesson));

    return el('div', null, [
      el('nav', { class: 'breadcrumbs', 'aria-label': t('topic.crumbs.aria') }, [
        el('a', { href: '#home', text: t('topic.back') })
      ]),
      el('header', { class: 'topic-head' }, [
        el('p', { class: 'eyebrow', text: t('topic.eyebrow', { n: topicNumber(topic.id) }) + (topic.grade ? ' · ' + t('grade', { g: topic.grade }) : '') }),
        el('h1', { text: str((lesson && lesson.title) || topic.title) }),
        arr(topic.subtopics).length ? el('ul', { class: 'subtopics', 'aria-label': t('topic.subtopics') },
          topic.subtopics.map(function (s) { return el('li', { text: str(s) }); })) : null,
        progressBlock(topic.id)
      ]),
      tablist,
      panel,
      topicGlossaryBlock(data, topic)
    ]);
  }

  // ---------- Термины EN ----------
  function topicGlossaryBlock(data, topic) {
    var items = arr(data.glossary).filter(function (g) { return g.topic === topic.id; });
    if (!items.length) return null;
    return el('section', { class: 'topic-glossary', 'aria-labelledby': 'tg-h' }, [
      el('h2', { id: 'tg-h', text: t('tg.h') }),
      el('ul', { class: 'tg-list' }, items.map(function (g) {
        return el('li', null, [el('strong', { lang: 'en', text: str(g.en) }), ' — ', el('span', { lang: 'ru', text: str(g.ru) })]);
      })),
      el('a', { class: 'btn', href: '#glossary?topic=' + encodeURIComponent(topic.id), text: t('tg.all') })
    ]);
  }

  function glossaryMatch(g, nq) {
    return !nq || [g.en, g.ru, g.kz, g.def, g.def_en].some(function (v) { return norm(v).indexOf(nq) >= 0; });
  }

  function viewGlossary(data, topicId) {
    var items = data.glossary;
    var topicIds = data.topics.map(function (x) { return x.id; }).concat([ADVANCED]);
    var titleOf = topicTitles(data);
    var state = { topic: topicIds.indexOf(topicId) >= 0 ? topicId : '', q: '', cards: false };
    var ruDefs = lang === 'en' && items.some(function (g) { return g.def && !g.def_en; });

    var out = el('div', null, [
      el('header', { class: 'hero glossary-head' }, [
        el('p', { class: 'eyebrow', text: t('gl.eyebrow') }),
        el('h1', { text: t('gl.h1') }),
        el('p', { class: 'lead', text: t('gl.lead') + (ruDefs ? t('gl.lead.ruDefs') : '') })
      ])
    ]);
    if (!items.length) {
      out.appendChild(placeholder(data.has.glossary ? t('gl.empty') : t('gl.loading'), t('gl.soon')));
      return out;
    }

    var filter = el('input', {
      type: 'search', id: 'gl-filter', class: 'gl-filter', autocomplete: 'off',
      placeholder: t('gl.filter.ph'),
      oninput: function () { state.q = filter.value; draw(); }
    });
    var count = el('p', { class: 'overall', role: 'status', 'aria-live': 'polite' });
    var chips = el('div', { class: 'chips', role: 'group', 'aria-label': t('gl.chips.aria') });
    var toggle = el('button', {
      class: 'btn', type: 'button', 'aria-pressed': 'false', text: t('gl.cards'),
      onclick: function () {
        state.cards = !state.cards;
        toggle.setAttribute('aria-pressed', String(state.cards));
        toggle.textContent = state.cards ? t('gl.cards.on') : t('gl.cards');
        draw();
      }
    });
    var list = el('ul', { class: 'gl-list' });

    function drawChips() {
      var opts = [{ id: '', title: t('gl.all') }].concat(data.topics.filter(function (x) {
        return items.some(function (g) { return g.topic === x.id; });
      }));
      if (items.some(function (g) { return g.topic === ADVANCED; })) opts.push({ id: ADVANCED, title: t('topic.advanced') });
      chips.replaceChildren.apply(chips, opts.map(function (o) {
        return el('button', {
          class: 'chip' + (o.id === ADVANCED ? ' chip-advanced' : ''), type: 'button', text: str(o.title), 'aria-pressed': String(state.topic === o.id),
          onclick: function () {
            state.topic = o.id;
            history.replaceState(null, '', location.pathname + location.search + '#glossary' + (o.id ? '?topic=' + encodeURIComponent(o.id) : ''));
            drawChips(); draw();
          }
        });
      }));
    }

    function draw() {
      var nq = norm(state.q).trim();
      var shown = items.filter(function (g) { return (!state.topic || g.topic === state.topic) && glossaryMatch(g, nq); });
      var n = shown.length;
      count.textContent = termsCount(n);
      list.className = 'gl-list' + (state.cards ? ' study' : '');
      if (!n) { list.replaceChildren(el('li', { class: 'gl-empty', text: t('gl.none') })); return; }
      list.replaceChildren.apply(list, shown.map(function (g) {
        var def = glossDef(g);
        var body = el('div', { class: 'gl-body' }, [
          el('p', { class: 'gl-tr' }, [el('span', { class: 'gl-lbl', text: 'RU' }), ' ', el('span', { lang: 'ru', text: str(g.ru) })]),
          g.kz ? el('p', { class: 'gl-tr' }, [el('span', { class: 'gl-lbl', text: 'KZ' }), ' ', el('span', { lang: 'kk', text: str(g.kz) })]) : null,
          def ? el('p', { class: 'gl-def', lang: def === g.def_en ? 'en' : 'ru', text: str(def) }) : null
        ]);
        var meta = g.topic && titleOf[g.topic] ? el('span', { class: 'gl-topic' + (g.topic === ADVANCED ? ' gl-topic-advanced' : ''), text: titleOf[g.topic] }) : null;
        if (!state.cards) {
          return el('li', { class: 'gl-card' }, [el('h3', { class: 'gl-en', lang: 'en', text: str(g.en) }), meta, body]);
        }
        var li = el('li', { class: 'gl-card study-card' });
        var btn = el('button', {
          class: 'gl-flip', type: 'button', 'aria-expanded': 'false',
          onclick: function () {
            var open = btn.getAttribute('aria-expanded') === 'true';
            btn.setAttribute('aria-expanded', String(!open));
            li.classList.toggle('open', !open);
          }
        }, [el('span', { class: 'gl-en', lang: 'en', text: str(g.en) }), el('span', { class: 'gl-hint', text: t('gl.hint') })]);
        li.appendChild(btn);
        li.appendChild(body);
        return li;
      }));
    }

    out.appendChild(el('div', { class: 'gl-tools' }, [
      el('label', { for: 'gl-filter', class: 'visually-hidden', text: t('gl.filter.label') }),
      filter, toggle
    ]));
    out.appendChild(chips);
    out.appendChild(count);
    out.appendChild(list);
    drawChips(); draw();
    return out;
  }

  function paragraphs(text) {
    return str(text).split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean)
      .map(function (p) { return el('p', { text: p }); });
  }
  function slug(s) { return norm(s).replace(/[^a-zа-я0-9]+/g, '-').replace(/^-|-$/g, ''); }

  function lessonPanel(lesson) {
    if (!lesson) return placeholder(t('ph.title'), t('lesson.soon'));
    var out = el('div');
    if (lesson.summary) out.appendChild(el('p', { class: 'summary', text: str(lesson.summary) }));
    arr(lesson.sections).forEach(function (s) {
      out.appendChild(el('section', { class: 'lesson-section' }, [
        s.heading ? el('h3', { text: str(s.heading) }) : null
      ].concat(paragraphs(s.text))));
    });
    var terms = arr(lesson.keyTerms);
    if (terms.length) {
      out.appendChild(el('section', { class: 'terms', 'aria-labelledby': 'terms-h' }, [
        el('h2', { id: 'terms-h', text: t('lesson.terms') }),
        el('dl', null, terms.map(function (x) {
          return el('div', { class: 'term-target', id: 'term-' + slug(x.term) }, [
            el('dt', { text: str(x.term) }),
            el('dd', { text: str(x.def) })
          ]);
        }))
      ]));
    }
    return out;
  }

  function formulasPanel(formulas) {
    if (!formulas.length) return placeholder(t('ph.title'), t('formulas.soon'));
    return el('div', { class: 'formula-list' }, formulas.map(formulaCard));
  }

  function formulaCard(f) {
    var id = 'f-' + slug(f.id || f.name);
    var card = el('article', { class: 'formula-card', id: id, 'aria-labelledby': id + '-h' }, [
      el('h3', { id: id + '-h', text: str(f.name) }),
      f.formula ? el('pre', { class: 'formula-expr', 'aria-label': t('formula.aria') }, str(f.formula)) : null,
      arr(f.variables).length ? el('ul', { class: 'vars', 'aria-label': t('formula.vars') }, f.variables.map(function (v) {
        return el('li', null, [el('code', { text: str(v.sym) }), ' — ', str(v.meaning), v.unit ? ', ' + v.unit : '']);
      })) : null,
      f.explain ? el('p', { text: str(f.explain) }) : null
    ]);
    if (f.example) {
      card.appendChild(el('div', { class: 'example' }, [
        f.example.given ? el('p', null, [el('span', { class: 'label', text: t('formula.example') }), str(f.example.given)]) : null,
        f.example.solution ? el('p', null, [el('span', { class: 'label', text: t('formula.solution') }), str(f.example.solution)]) : null,
        f.example.answer ? el('p', null, [el('span', { class: 'label', text: t('formula.answer') }), str(f.example.answer)]) : null
      ]));
    }
    if (f.calc) {
      var host = el('div', { class: 'calc-host tool-host', id: id + '-calc', hidden: true });
      var btn = el('button', {
        class: 'btn btn-primary', type: 'button', 'aria-expanded': 'false', 'aria-controls': id + '-calc',
        text: t('formula.calc'),
        onclick: function () {
          var open = btn.getAttribute('aria-expanded') === 'true';
          if (open) {
            host.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.textContent = t('formula.calc');
            return;
          }
          if (!host.dataset.ready) { runTool('renderCalculator', host, [f]); host.dataset.ready = '1'; }
          host.hidden = false; btn.setAttribute('aria-expanded', 'true'); btn.textContent = t('formula.hide');
          var first = host.querySelector('input, select, button');
          if (first) first.focus();
        }
      });
      card.appendChild(btn);
      card.appendChild(host);
    }
    return card;
  }

  function quizPanel(topic, lesson) {
    var quiz = lesson && arr(lesson.quiz);
    if (!quiz || !quiz.length) return placeholder(t('ph.title'), t('quiz.soon'));
    var wrap = el('div');
    var status = el('div', { 'aria-live': 'polite' });
    var host = el('div', { class: 'tool-host' });
    var p = getProgress()[topic.id];
    if (p && p.last) {
      status.appendChild(el('p', { class: 'overall', text: t('quiz.prev', { c: p.last.correct, t: p.last.total, best: p.best }) }));
    }
    wrap.appendChild(status);
    wrap.appendChild(host);
    runTool('renderQuiz', host, [quiz, function (res) {
      saveQuizResult(topic.id, res);
      var saved = getProgress()[topic.id];
      var pct = saved ? saved.best : 0;
      status.replaceChildren(el('div', { class: 'result-box' }, [
        el('strong', { text: t('quiz.saved', { c: res && res.correct, t: res && res.total }) }),
        t('quiz.best', { pct: pct }),
        el('a', { href: '#home', text: t('quiz.toTopics') })
      ]));
      var head = document.querySelector('.topic-head .progress');
      if (head) head.replaceWith(progressBlock(topic.id));
    }]);
    return wrap;
  }

  // ---------- Мои финансы ----------
  function viewPersonal() {
    var host = el('div', { class: 'tool-host' });
    runTool('renderPersonalTools', host);
    return el('div', null, [
      el('header', { class: 'hero' }, [
        el('p', { class: 'eyebrow', text: t('personal.eyebrow') }),
        el('h1', { text: t('personal.h1') }),
        el('p', { class: 'lead', text: t('personal.lead') })
      ]),
      host
    ]);
  }

  // ---------- Поиск ----------
  function highlight(text, q) {
    text = str(text);
    var i = norm(text).indexOf(norm(q));
    if (!q || i < 0) return [text];
    return [text.slice(0, i), el('mark', { text: text.slice(i, i + q.length) }), text.slice(i + q.length)];
  }
  function snippet(text, q) {
    text = str(text);
    var i = norm(text).indexOf(norm(q));
    if (i < 0 || text.length <= 160) return text.length > 160 ? text.slice(0, 157) + '…' : text;
    var start = Math.max(0, i - 60);
    return (start ? '…' : '') + text.slice(start, start + 160) + (start + 160 < text.length ? '…' : '');
  }

  function search(data, q) {
    var nq = norm(q).trim();
    var res = { topics: [], formulas: [], terms: [], gloss: [] };
    if (!nq) return res;
    var has = function () {
      for (var i = 0; i < arguments.length; i++) if (norm(arguments[i]).indexOf(nq) >= 0) return true;
      return false;
    };
    var titleOf = topicTitles(data);

    data.topics.forEach(function (x) {
      var lesson = data.lessons.find(function (l) { return l.topic === x.id; });
      if (has(x.title, arr(x.subtopics).join(' '), lesson && lesson.title, lesson && lesson.summary)) {
        res.topics.push({ href: '#topic-' + x.id, title: x.title, meta: t('search.m.topic'), snip: arr(x.subtopics).join(' · ') || (lesson && lesson.summary) });
      }
    });
    data.formulas.forEach(function (f) {
      if (has(f.name, f.formula, f.explain, arr(f.variables).map(function (v) { return v.sym + ' ' + v.meaning; }).join(' '))) {
        res.formulas.push({
          href: '#topic-' + f.topic + '/formulas/f-' + slug(f.id || f.name),
          title: f.name, meta: t('search.m.formula', { t: titleOf[f.topic] || f.topic }), snip: f.formula
        });
      }
    });
    data.lessons.forEach(function (l) {
      arr(l.keyTerms).forEach(function (x) {
        if (has(x.term, x.def)) {
          res.terms.push({
            href: '#topic-' + l.topic + '/lesson/term-' + slug(x.term),
            title: x.term, meta: t('search.m.term', { t: titleOf[l.topic] || l.topic }), snip: x.def
          });
        }
      });
    });
    arr(data.glossary).forEach(function (g) {
      if (glossaryMatch(g, nq)) {
        var def = glossDef(g);
        res.gloss.push({
          href: '#glossary' + (g.topic ? '?topic=' + encodeURIComponent(g.topic) : ''),
          title: g.en, meta: t('search.m.gloss', { t: titleOf[g.topic] || g.topic || '' }),
          snip: [g.ru, g.kz].filter(Boolean).join(' / ') + (def ? ' — ' + def : '')
        });
      }
    });
    return res;
  }

  function viewSearch(data, q) {
    q = str(q).trim();
    var out = el('div', null, [el('h1', { text: q ? t('search.h1q', { q: q }) : t('search.h1') })]);
    if (!q) {
      out.appendChild(el('p', { class: 'lead', text: t('search.hint') }));
      return out;
    }
    var r = search(data, q);
    var groups = [[t('search.g.topics'), r.topics], [t('search.g.formulas'), r.formulas], [t('search.g.terms'), r.terms], [t('search.g.gloss'), r.gloss]];
    var total = r.topics.length + r.formulas.length + r.terms.length + r.gloss.length;
    out.appendChild(el('p', { class: 'overall', role: 'status', text: total ? t('search.found', { n: total }) : t('search.none') }));
    if (!data.has.formulas || !data.has.lessons) {
      out.appendChild(el('p', { class: 'overall', text: t('search.partial') }));
    }
    groups.forEach(function (g) {
      if (!g[1].length) return;
      out.appendChild(el('section', { class: 'search-group' }, [
        el('h2', { text: g[0] + ' (' + g[1].length + ')' }),
        el('ul', { class: 'search-results' }, g[1].map(function (item) {
          return el('li', { class: 'search-item' }, el('a', { href: item.href }, [
            el('span', { class: 'meta', text: item.meta }),
            el('strong', null, highlight(item.title, q)),
            item.snip ? el('span', { class: 'snippet' }, highlight(snippet(item.snip, q), q)) : null
          ]));
        }))
      ]));
    });
    return out;
  }

  function viewNotFound() {
    return el('div', null, [
      el('h1', { text: t('nf.h1') }),
      el('p', null, [t('nf.text'), el('a', { href: '#home', text: t('nf.back') })])
    ]);
  }

  // ---------- Статичная разметка index.html на текущем языке ----------
  // data-i18n="key" — текст элемента; data-i18n-attr="attr:key;attr2:key2" — атрибуты.
  function applyStatic() {
    var html = document.documentElement;
    html.lang = lang;
    document.title = t('doc.title');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('doc.desc'));
    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      node.textContent = t(node.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (node) {
      node.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var kv = pair.split(':');
        if (kv.length === 2) node.setAttribute(kv[0].trim(), t(kv[1].trim()));
      });
    });
    var toggle = document.getElementById('lang-toggle');
    if (toggle) {
      toggle.setAttribute('aria-label', t('lang.aria'));
      toggle.setAttribute('title', t('lang.title'));
      toggle.setAttribute('data-lang', lang);
    }
    if (window.FinTools && typeof window.FinTools.setLang === 'function') window.FinTools.setLang(lang);
  }

  function setLang(next) {
    if (LANGS.indexOf(next) < 0 || next === lang) return;
    lang = next;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* приватный режим */ }
    // Параметр ?lang= в адресе имеет приоритет при загрузке — убираем его, чтобы выбор не «откатывался».
    if (/[?&]lang=/i.test(location.search)) {
      var qs = location.search.replace(/^\?/, '').split('&').filter(function (p) { return p && !/^lang=/i.test(p); }).join('&');
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    }
    applyStatic();
    lastKey = '';
    keepFocus = true;
    render();
  }

  // ---------- Старт ----------
  applyStatic();

  var langToggle = document.getElementById('lang-toggle');
  if (langToggle) {
    langToggle.addEventListener('click', function () { setLang(lang === 'en' ? 'ru' : 'en'); });
  }

  var form = document.getElementById('search-form');
  var input = document.getElementById('search-input');
  var debounce;
  if (form && input) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      location.hash = 'search?q=' + encodeURIComponent(input.value.trim());
    });
    input.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () {
        var v = input.value.trim();
        if (v.length >= 2) history.replaceState(null, '', location.pathname + location.search + '#search?q=' + encodeURIComponent(v));
        if (v.length >= 2) render();
      }, 250);
    });
  }

  // Ссылка «К содержимому» не должна менять hash-маршрут.
  var skip = document.querySelector('.skip-link');
  if (skip) skip.addEventListener('click', function (e) { e.preventDefault(); main.focus(); });

  window.addEventListener('hashchange', render);
  if (!location.hash) history.replaceState(null, '', location.pathname + location.search + '#home');
  render();
})();
