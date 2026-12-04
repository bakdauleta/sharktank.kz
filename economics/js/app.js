/* Экономика 11–12 — каркас приложения: роутинг, экраны, поиск, прогресс.
   Контент: content/*.json. Инструменты: window.FinTools (js/tools.js). */
(function () {
  'use strict';

  // ---------- Запасной список тем (если topics.json ещё не готов) ----------
  var FALLBACK_TOPICS = [
    { id: 'basics', title: 'Основы экономики', grade: '11', subtopics: ['Потребности', 'Ресурсы', 'Альтернативная стоимость', 'КПВ'] },
    { id: 'supply-demand', title: 'Спрос и предложение', grade: '11', subtopics: ['Закон спроса', 'Эластичность', 'Равновесие'] },
    { id: 'firm', title: 'Фирма', grade: '11', subtopics: ['Издержки', 'Выручка', 'Прибыль'] },
    { id: 'markets', title: 'Рыночные структуры', grade: '11', subtopics: ['Конкуренция', 'Монополия', 'Олигополия'] },
    { id: 'money-banks', title: 'Деньги и банки', grade: '12', subtopics: ['Инфляция', 'Простой и сложный процент', 'Депозиты', 'Кредиты'] },
    { id: 'macro', title: 'Макроэкономика', grade: '12', subtopics: ['ВВП', 'Безработица', 'Инфляция', 'Фискальная и монетарная политика'] },
    { id: 'trade', title: 'Международная торговля', grade: '12', subtopics: ['Торговля', 'Валютный курс'] },
    { id: 'personal', title: 'Личные финансы', grade: '12', subtopics: ['Бюджет', 'Налоги РК', 'Инвестиции', 'Риск'] }
  ];
  var TOPIC_ORDER = FALLBACK_TOPICS.map(function (t) { return t.id; });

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
      el('strong', { text: title || 'Контент готовится' }),
      el('p', { text: text || 'Этот раздел скоро появится. Загляните позже.' })
    ]);
  }
  function toolsPlaceholder() {
    return placeholder('Инструмент готовится', 'Интерактивная часть ещё не подключена. Остальные материалы уже доступны.');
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
      container.replaceChildren(placeholder('Инструмент временно недоступен', 'Попробуйте обновить страницу позже.'));
    }
  }

  // ---------- Загрузка контента ----------
  var cache = {};
  function load(name) {
    if (!cache[name]) {
      cache[name] = fetch('content/' + name + '.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (data) { return Array.isArray(data) ? data : null; })
        .catch(function (e) { console.warn('content/' + name + '.json недоступен:', e.message || e); return null; });
    }
    return cache[name];
  }
  function loadAll() {
    return Promise.all([load('topics'), load('formulas'), load('lessons'), load('glossary')]).then(function (res) {
      var topics = res[0];
      var list;
      if (topics && topics.length) {
        list = topics.filter(function (t) { return t && t.id; });
        list.sort(function (a, b) {
          var ia = TOPIC_ORDER.indexOf(a.id), ib = TOPIC_ORDER.indexOf(b.id);
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        });
        // Темы из контракта, которых нет в файле, всё равно показываем.
        FALLBACK_TOPICS.forEach(function (f) {
          if (!list.some(function (t) { return t.id === f.id; })) list.push(f);
        });
      } else {
        list = FALLBACK_TOPICS;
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
    var label = p ? ('Квиз: лучший результат ' + pct + '%') : 'Квиз ещё не пройден';
    return el('div', { class: 'progress' + (pct >= 80 ? ' done' : '') }, [
      el('div', { class: 'progress-label' }, [el('span', { text: label })]),
      el('div', {
        class: 'progress-bar', role: 'progressbar',
        'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct,
        'aria-label': 'Прогресс по теме'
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
  function render() {
    var route = parseHash();
    var key = route.view + ':' + (route.id || '');
    var sameTopic = key === lastKey && route.view === 'topic';
    lastKey = key;

    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var active = (a.getAttribute('data-nav') === 'home' && (route.view === 'home' || route.view === 'topic')) ||
        a.getAttribute('data-nav') === route.view;
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var si = document.getElementById('search-input');
    if (route.view === 'search' && si && document.activeElement !== si) si.value = route.q;

    loadAll().then(function (data) {
      var view;
      if (route.view === 'home') view = viewHome(data);
      else if (route.view === 'topic') view = viewTopic(data, route);
      else if (route.view === 'personal') view = viewPersonal();
      else if (route.view === 'glossary') view = viewGlossary(data, route.topic);
      else if (route.view === 'search') view = viewSearch(data, route.q);
      else view = viewNotFound();

      main.replaceChildren(view);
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
    var done = data.topics.filter(function (t) { return progress[t.id]; }).length;

    var hero = el('section', { class: 'hero' }, [
      el('p', { class: 'eyebrow', text: 'SharkLab · клуб разбора финансов' }),
      el('h1', null, ['Экономика 11–12. ', el('em', { class: 'hero-em', text: 'Считаем цифры.' })]),
      el('p', { class: 'lead', text: 'Короткие уроки, формулы с калькуляторами и квизы по базовой экономике 11–12 классов от клуба SharkLab. Всё, чтобы понимать, как устроены рынки, деньги и собственный бюджет.' }),
      el('ul', { class: 'why-list' }, [
        el('li', { text: 'Повторить тему перед уроком или СОР/СОЧ за 15 минут.' }),
        el('li', { text: 'Разобрать формулу на примере и сразу посчитать свои числа.' }),
        el('li', { text: 'Применить знания к своим деньгам: вклад, кредит, бюджет, инфляция в тенге.' })
      ]),
      el('p', { class: 'sig', text: 'Sharks only.' }),
      el('div', { class: 'hero-actions' }, [
        el('a', { class: 'btn btn-primary', href: '#topic-' + data.topics[0].id, text: 'Начать с первой темы' }),
        el('a', { class: 'btn', href: '#personal', text: 'Мои финансы' })
      ])
    ]);

    var grid = el('ul', { class: 'topic-grid' }, data.topics.map(function (t) {
      var lesson = data.lessons.find(function (l) { return l.topic === t.id; });
      var desc = arr(t.subtopics).join(' · ') || (lesson && lesson.summary) || '';
      return el('li', null, el('a', { class: 'topic-card', href: '#topic-' + t.id }, [
        el('span', { class: 'topic-num' }, [topicNumber(t.id) + ' ', t.grade ? el('span', { class: 'grade-badge', text: t.grade + ' класс' }) : null]),
        el('h3', { text: str(t.title) }),
        el('p', { text: desc }),
        progressBlock(t.id)
      ]));
    }));

    return el('div', null, [
      hero,
      el('section', { 'aria-labelledby': 'topics-h' }, [
        el('div', { class: 'section-head' }, [
          el('h2', { id: 'topics-h', text: 'Темы курса' }),
          el('span', { class: 'overall', text: 'Квизы пройдены: ' + done + ' из ' + data.topics.length })
        ]),
        grid
      ]),
      el('section', { class: 'about-club', 'aria-labelledby': 'about-h' }, [
        el('h2', { id: 'about-h', text: 'О клубе' }),
        el('p', { text: 'SharkLab — клуб разбора финансов. Мы разбираем отчётности компаний, читаем кейсы и встречаемся с фаундерами, чтобы смотреть на деньги трезво.' }),
        el('p', { text: 'Считаем цифры. Говорим честно. Sharks only.' }),
        el('a', { class: 'btn', href: 'https://www.instagram.com/sharklab.vc/', target: '_blank', rel: 'noopener', text: 'Instagram клуба' })
      ])
    ]);
  }

  // ---------- Экран темы ----------
  var TABS = [
    { id: 'lesson', label: 'Урок' },
    { id: 'formulas', label: 'Формулы' },
    { id: 'quiz', label: 'Квиз' }
  ];

  function viewTopic(data, route) {
    var topic = data.topics.find(function (t) { return t.id === route.id; });
    if (!topic) return viewNotFound();
    var lesson = data.lessons.find(function (l) { return l.topic === topic.id; });
    var formulas = data.formulas.filter(function (f) { return f.topic === topic.id; });

    var tablist = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Разделы темы' });
    TABS.forEach(function (t, i) {
      var selected = t.id === route.tab;
      tablist.appendChild(el('button', {
        class: 'tab', role: 'tab', type: 'button', id: 'tab-' + t.id,
        'aria-selected': selected ? 'true' : 'false',
        'aria-controls': 'panel',
        tabindex: selected ? '0' : '-1',
        text: t.label,
        onclick: function () { location.hash = 'topic-' + topic.id + '/' + t.id; },
        onkeydown: function (e) {
          var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          var next = TABS[(i + dir + TABS.length) % TABS.length];
          location.hash = 'topic-' + topic.id + '/' + next.id;
        }
      }));
    });

    var panel = el('section', { class: 'panel', id: 'panel', role: 'tabpanel', 'aria-labelledby': 'tab-' + route.tab });
    if (route.tab === 'formulas') panel.appendChild(formulasPanel(formulas));
    else if (route.tab === 'quiz') panel.appendChild(quizPanel(topic, lesson));
    else panel.appendChild(lessonPanel(lesson));

    return el('div', null, [
      el('nav', { class: 'breadcrumbs', 'aria-label': 'Навигация' }, [
        el('a', { href: '#home', text: '← Все темы' })
      ]),
      el('header', { class: 'topic-head' }, [
        el('p', { class: 'eyebrow', text: 'Тема ' + topicNumber(topic.id) + (topic.grade ? ' · ' + topic.grade + ' класс' : '') }),
        el('h1', { text: str((lesson && lesson.title) || topic.title) }),
        arr(topic.subtopics).length ? el('ul', { class: 'subtopics', 'aria-label': 'Подтемы' },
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
      el('h2', { id: 'tg-h', text: 'Термины на английском' }),
      el('ul', { class: 'tg-list' }, items.map(function (g) {
        return el('li', null, [el('strong', { text: str(g.en) }), ' — ' + str(g.ru)]);
      })),
      el('a', { class: 'btn', href: '#glossary?topic=' + encodeURIComponent(topic.id), text: 'Все термины темы →' })
    ]);
  }

  function glossaryMatch(g, nq) {
    return !nq || [g.en, g.ru, g.kz, g.def].some(function (v) { return norm(v).indexOf(nq) >= 0; });
  }

  function viewGlossary(data, topicId) {
    var items = data.glossary;
    var topicIds = data.topics.map(function (t) { return t.id; });
    var titleOf = {};
    data.topics.forEach(function (t) { titleOf[t.id] = t.title; });
    var state = { topic: topicIds.indexOf(topicId) >= 0 ? topicId : '', q: '', cards: false };

    var out = el('div', null, [
      el('header', { class: 'hero glossary-head' }, [
        el('p', { class: 'eyebrow', text: 'Словарь' }),
        el('h1', { text: 'Термины EN' }),
        el('p', { class: 'lead', text: 'Английские экономические термины с переводом на русский и казахский. Полезно для билингвальных заданий и экзаменов.' })
      ])
    ]);
    if (!items.length) {
      out.appendChild(placeholder(data.has.glossary ? 'Словарь пуст' : 'Словарь загружается или недоступен',
        'Термины появятся здесь, как только словарь будет готов. Загляните позже.'));
      return out;
    }

    var filter = el('input', {
      type: 'search', id: 'gl-filter', class: 'gl-filter', autocomplete: 'off',
      placeholder: 'Фильтр: слово на EN, RU или KZ',
      oninput: function () { state.q = filter.value; draw(); }
    });
    var count = el('p', { class: 'overall', role: 'status', 'aria-live': 'polite' });
    var chips = el('div', { class: 'chips', role: 'group', 'aria-label': 'Фильтр по темам' });
    var toggle = el('button', {
      class: 'btn', type: 'button', 'aria-pressed': 'false', text: 'Режим карточек',
      onclick: function () {
        state.cards = !state.cards;
        toggle.setAttribute('aria-pressed', String(state.cards));
        toggle.textContent = state.cards ? 'Режим карточек: вкл' : 'Режим карточек';
        draw();
      }
    });
    var list = el('ul', { class: 'gl-list' });

    function drawChips() {
      var opts = [{ id: '', title: 'Все' }].concat(data.topics.filter(function (t) {
        return items.some(function (g) { return g.topic === t.id; });
      }));
      chips.replaceChildren.apply(chips, opts.map(function (o) {
        return el('button', {
          class: 'chip', type: 'button', text: str(o.title), 'aria-pressed': String(state.topic === o.id),
          onclick: function () {
            state.topic = o.id;
            history.replaceState(null, '', '#glossary' + (o.id ? '?topic=' + encodeURIComponent(o.id) : ''));
            drawChips(); draw();
          }
        });
      }));
    }

    function draw() {
      var nq = norm(state.q).trim();
      var shown = items.filter(function (g) { return (!state.topic || g.topic === state.topic) && glossaryMatch(g, nq); });
      var n = shown.length, m10 = n % 10, m100 = n % 100;
      var word = (m10 === 1 && m100 !== 11) ? 'термин' : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? 'термина' : 'терминов';
      count.textContent = n + ' ' + word;
      list.className = 'gl-list' + (state.cards ? ' study' : '');
      if (!n) { list.replaceChildren(el('li', { class: 'gl-empty', text: 'Ничего не найдено.' })); return; }
      list.replaceChildren.apply(list, shown.map(function (g) {
        var body = el('div', { class: 'gl-body' }, [
          el('p', { class: 'gl-tr' }, [el('span', { class: 'gl-lbl', text: 'RU' }), ' ' + str(g.ru)]),
          g.kz ? el('p', { class: 'gl-tr' }, [el('span', { class: 'gl-lbl', text: 'KZ' }), ' ' + str(g.kz)]) : null,
          g.def ? el('p', { class: 'gl-def', text: str(g.def) }) : null
        ]);
        var meta = g.topic && titleOf[g.topic] ? el('span', { class: 'gl-topic', text: titleOf[g.topic] }) : null;
        if (!state.cards) {
          return el('li', { class: 'gl-card' }, [el('h3', { class: 'gl-en', text: str(g.en) }), meta, body]);
        }
        var li = el('li', { class: 'gl-card study-card' });
        var btn = el('button', {
          class: 'gl-flip', type: 'button', 'aria-expanded': 'false',
          onclick: function () {
            var open = btn.getAttribute('aria-expanded') === 'true';
            btn.setAttribute('aria-expanded', String(!open));
            li.classList.toggle('open', !open);
          }
        }, [el('span', { class: 'gl-en', text: str(g.en) }), el('span', { class: 'gl-hint', text: 'нажмите, чтобы увидеть перевод' })]);
        li.appendChild(btn);
        li.appendChild(body);
        return li;
      }));
    }

    out.appendChild(el('div', { class: 'gl-tools' }, [
      el('label', { for: 'gl-filter', class: 'visually-hidden', text: 'Фильтр терминов' }),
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
    if (!lesson) return placeholder('Контент готовится', 'Текст урока по этой теме скоро появится.');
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
        el('h2', { id: 'terms-h', text: 'Ключевые термины' }),
        el('dl', null, terms.map(function (t) {
          return el('div', { class: 'term-target', id: 'term-' + slug(t.term) }, [
            el('dt', { text: str(t.term) }),
            el('dd', { text: str(t.def) })
          ]);
        }))
      ]));
    }
    return out;
  }

  function formulasPanel(formulas) {
    if (!formulas.length) return placeholder('Контент готовится', 'Формулы по этой теме скоро появятся.');
    return el('div', { class: 'formula-list' }, formulas.map(formulaCard));
  }

  function formulaCard(f) {
    var id = 'f-' + slug(f.id || f.name);
    var card = el('article', { class: 'formula-card', id: id, 'aria-labelledby': id + '-h' }, [
      el('h3', { id: id + '-h', text: str(f.name) }),
      f.formula ? el('pre', { class: 'formula-expr', 'aria-label': 'Формула' }, str(f.formula)) : null,
      arr(f.variables).length ? el('ul', { class: 'vars', 'aria-label': 'Переменные' }, f.variables.map(function (v) {
        return el('li', null, [el('code', { text: str(v.sym) }), ' — ', str(v.meaning), v.unit ? ', ' + v.unit : '']);
      })) : null,
      f.explain ? el('p', { text: str(f.explain) }) : null
    ]);
    if (f.example) {
      card.appendChild(el('div', { class: 'example' }, [
        f.example.given ? el('p', null, [el('span', { class: 'label', text: 'Пример. ' }), str(f.example.given)]) : null,
        f.example.solution ? el('p', null, [el('span', { class: 'label', text: 'Решение. ' }), str(f.example.solution)]) : null,
        f.example.answer ? el('p', null, [el('span', { class: 'label', text: 'Ответ: ' }), str(f.example.answer)]) : null
      ]));
    }
    if (f.calc) {
      var host = el('div', { class: 'calc-host tool-host', id: id + '-calc', hidden: true });
      var btn = el('button', {
        class: 'btn btn-primary', type: 'button', 'aria-expanded': 'false', 'aria-controls': id + '-calc',
        text: 'Посчитать',
        onclick: function () {
          var open = btn.getAttribute('aria-expanded') === 'true';
          if (open) {
            host.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Посчитать';
            return;
          }
          if (!host.dataset.ready) { runTool('renderCalculator', host, [f]); host.dataset.ready = '1'; }
          host.hidden = false; btn.setAttribute('aria-expanded', 'true'); btn.textContent = 'Скрыть калькулятор';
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
    if (!quiz || !quiz.length) return placeholder('Контент готовится', 'Вопросы квиза по этой теме скоро появятся.');
    var wrap = el('div');
    var status = el('div', { 'aria-live': 'polite' });
    var host = el('div', { class: 'tool-host' });
    var p = getProgress()[topic.id];
    if (p && p.last) {
      status.appendChild(el('p', { class: 'overall', text: 'Прошлый результат: ' + p.last.correct + ' из ' + p.last.total + ' · лучший ' + p.best + '%' }));
    }
    wrap.appendChild(status);
    wrap.appendChild(host);
    runTool('renderQuiz', host, [quiz, function (res) {
      saveQuizResult(topic.id, res);
      var saved = getProgress()[topic.id];
      var pct = saved ? saved.best : 0;
      status.replaceChildren(el('div', { class: 'result-box' }, [
        el('strong', { text: 'Результат сохранён: ' + (res && res.correct) + ' из ' + (res && res.total) + '. ' }),
        'Лучший результат по теме: ' + pct + '%. ',
        el('a', { href: '#home', text: 'К списку тем' })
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
        el('p', { class: 'eyebrow', text: 'Практика' }),
        el('h1', { text: 'Мои финансы' }),
        el('p', { class: 'lead', text: 'Калькуляторы для своих денег в тенге: сложный процент и депозит, кредит и аннуитет, бюджет 50/30/20, инфляция. Расчёты учебные и приблизительные.' })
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
    var titleOf = {};
    data.topics.forEach(function (t) { titleOf[t.id] = t.title; });

    data.topics.forEach(function (t) {
      var lesson = data.lessons.find(function (l) { return l.topic === t.id; });
      if (has(t.title, arr(t.subtopics).join(' '), lesson && lesson.title, lesson && lesson.summary)) {
        res.topics.push({ href: '#topic-' + t.id, title: t.title, meta: 'Тема', snip: arr(t.subtopics).join(' · ') || (lesson && lesson.summary) });
      }
    });
    data.formulas.forEach(function (f) {
      if (has(f.name, f.formula, f.explain, arr(f.variables).map(function (v) { return v.sym + ' ' + v.meaning; }).join(' '))) {
        res.formulas.push({
          href: '#topic-' + f.topic + '/formulas/f-' + slug(f.id || f.name),
          title: f.name, meta: 'Формула · ' + (titleOf[f.topic] || f.topic), snip: f.formula
        });
      }
    });
    data.lessons.forEach(function (l) {
      arr(l.keyTerms).forEach(function (t) {
        if (has(t.term, t.def)) {
          res.terms.push({
            href: '#topic-' + l.topic + '/lesson/term-' + slug(t.term),
            title: t.term, meta: 'Термин · ' + (titleOf[l.topic] || l.topic), snip: t.def
          });
        }
      });
    });
    arr(data.glossary).forEach(function (g) {
      if (glossaryMatch(g, nq)) {
        res.gloss.push({
          href: '#glossary' + (g.topic ? '?topic=' + encodeURIComponent(g.topic) : ''),
          title: g.en, meta: 'Термин EN · ' + (titleOf[g.topic] || g.topic || ''),
          snip: [g.ru, g.kz].filter(Boolean).join(' / ') + (g.def ? ' — ' + g.def : '')
        });
      }
    });
    return res;
  }

  function viewSearch(data, q) {
    q = str(q).trim();
    var out = el('div', null, [el('h1', { text: q ? 'Поиск: «' + q + '»' : 'Поиск' })]);
    if (!q) {
      out.appendChild(el('p', { class: 'lead', text: 'Введите слово в строку поиска: например, «эластичность», «инфляция» или «ВВП».' }));
      return out;
    }
    var r = search(data, q);
    var groups = [['Темы', r.topics], ['Формулы', r.formulas], ['Термины', r.terms], ['Термины EN', r.gloss]];
    var total = r.topics.length + r.formulas.length + r.terms.length + r.gloss.length;
    out.appendChild(el('p', { class: 'overall', role: 'status', text: total ? 'Найдено: ' + total : 'Ничего не найдено.' }));
    if (!data.has.formulas || !data.has.lessons) {
      out.appendChild(el('p', { class: 'overall', text: 'Часть материалов ещё готовится, поэтому результатов может быть меньше.' }));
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
      el('h1', { text: 'Страница не найдена' }),
      el('p', null, ['Такого раздела нет. ', el('a', { href: '#home', text: 'Вернуться к темам' })])
    ]);
  }

  // ---------- Старт ----------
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
        if (v.length >= 2) history.replaceState(null, '', '#search?q=' + encodeURIComponent(v));
        if (v.length >= 2) render();
      }, 250);
    });
  }

  // Ссылка «К содержимому» не должна менять hash-маршрут.
  var skip = document.querySelector('.skip-link');
  if (skip) skip.addEventListener('click', function (e) { e.preventDefault(); main.focus(); });

  window.addEventListener('hashchange', render);
  if (!location.hash) history.replaceState(null, '', '#home');
  render();
})();
