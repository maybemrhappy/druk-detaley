// Ефекти, їх налаштування та локальний кабінет. Усе зберігається тільки в цьому браузері.
(() => {
  const nav = document.querySelector('header nav');
  if (!nav) return;
  const root = document.documentElement;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ефекти ---------- */
  const NAMES = { anim: 'Анімації', particles: 'Частинки на фоні', tilt: '3D-нахил карток' };
  const fx = Object.assign(Object.fromEntries(Object.keys(NAMES).map(k => [k, !calm])), load('pp-fx', {}));
  const dots = el('canvas', { id: 'ui-dots' });
  document.body.append(dots);
  const ctx = dots.getContext('2d');
  let P = [], frame = 0, dotScale = load('pp-dot-size', 1.6), dotCount = load('pp-dot-count', 48);   // за замовчуванням 20% шкали
  function size() {
    dots.width = innerWidth; dots.height = innerHeight;
    P = Array.from({ length: dotCount }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.8 + .6, v: Math.random() * .35 + .1 }));
  }
  // зони з текстом: там частинки не малюємо, щоб не заважали читати
  const TEXT = 'h1,h2,h3,p,li,label,.tag,.btn,.mt-wrap,.ostep,.pf,.card,.strip .wrap>div,.contacts,form,header .wrap,footer,.ui-panel,.vbar,.vtip';
  const PAD = 16;
  let zones = [], zonesAt = 0, zonesDirty = true;
  addEventListener('scroll', () => zonesDirty = true, { passive: true });
  function readZones(now) {
    if (!zonesDirty && now - zonesAt < 500) return;
    zonesDirty = false; zonesAt = now; zones = [];
    for (const n of document.querySelectorAll(TEXT)) {
      const r = n.getBoundingClientRect();
      if (r.width && r.height && r.bottom > -PAD && r.top < innerHeight + PAD) zones.push([r.left - PAD, r.top - PAD, r.right + PAD, r.bottom + PAD]);
    }
  }
  const inText = (x, y) => zones.some(z => x > z[0] && x < z[2] && y > z[1] && y < z[3]);
  function draw(now = 0) {
    readZones(now);
    ctx.clearRect(0, 0, dots.width, dots.height);
    ctx.fillStyle = 'rgba(255,150,70,.45)';
    for (const p of P) {
      p.y -= p.v; if (p.y < -5) { p.y = dots.height + 5; p.x = Math.random() * dots.width; }
      const y = ((p.y - scrollY) % dots.height + dots.height) % dots.height;
      if (inText(p.x, y)) continue;
      ctx.beginPath(); ctx.arc(p.x, y, p.r * dotScale, 0, 7); ctx.fill();
    }
    frame = requestAnimationFrame(draw);
  }
  function apply() {
    for (const k in NAMES) root.classList.toggle('fx-' + k, !!fx[k]);
    cancelAnimationFrame(frame);
    if (fx.particles) draw();
    if (!fx.tilt) document.querySelectorAll('.pf,.ostep').forEach(c => c.style.transform = '');
  }
  addEventListener('resize', size);
  document.querySelectorAll('.pf,.ostep').forEach(c => {
    c.addEventListener('pointermove', e => {
      if (!fx.tilt || e.pointerType !== 'mouse') return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(800px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  const gear = el('button', { type: 'button', className: 'ui-ib ui-gear', title: 'Налаштування ефектів' });
  gear.setAttribute('aria-label', gear.title); gear.setAttribute('aria-expanded', 'false');
  gear.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  const panel = el('div', { className: 'ui-panel', hidden: true }, el('h3', { textContent: 'Ефекти' }));
  for (const k in NAMES) {
    const box = el('input', { type: 'checkbox', checked: !!fx[k] });
    box.onchange = () => { fx[k] = box.checked; save('pp-fx', fx); apply(); };
    panel.append(el('label', { className: 'ui-sw' }, NAMES[k], box));
  }
  const dotSize = el('input', { type: 'range', min: 1, max: 4, step: .1, value: dotScale });
  dotSize.setAttribute('aria-label', 'Розмір частинок');
  dotSize.oninput = () => { dotScale = +dotSize.value; save('pp-dot-size', dotScale); };
  panel.append(el('label', { className: 'ui-rg' }, 'Розмір частинок', dotSize));
  const dotNum = el('input', { type: 'range', min: 10, max: 200, step: 2, value: dotCount });
  dotNum.setAttribute('aria-label', 'Кількість частинок');
  dotNum.oninput = () => { dotCount = +dotNum.value; save('pp-dot-count', dotCount); size(); };
  panel.append(el('label', { className: 'ui-rg' }, 'Кількість частинок', dotNum));
  // теми: зсув відтінку всього сайту
  const THEMES = [['Помаранчева', 0, '#ff7a1a'], ['Червона', -25, '#ff4d5a'], ['Зелена', 95, '#35c759'], ['Синя', 190, '#1f6fd6', .84], ['Фіолетова', 245, '#a86bff']];
  let theme = load('pp-theme2', 3);   // за замовчуванням синя
  if (!THEMES[theme]) theme = 3;
  const swatches = THEMES.map(([name, , color], i) => {
    const b = el('button', { type: 'button', className: 'ui-theme', title: name, onclick: () => { theme = i; save('pp-theme2', i); paintTheme(); } });
    b.setAttribute('aria-label', 'Тема: ' + name);
    b.style.background = color;
    return b;
  });
  function paintTheme() {
    const deg = THEMES[theme][1];
    root.classList.toggle('themed', !!deg);
    root.style.setProperty('--hue', deg + 'deg');
    root.style.setProperty('--bri', THEMES[theme][3] ?? 1);
    swatches.forEach((b, i) => b.setAttribute('aria-pressed', i === theme));
  }
  panel.append(el('h3', { textContent: 'Тема', className: 'ui-th' }), el('div', { className: 'ui-themes' }, ...swatches));
  paintTheme();
  const show = on => { panel.hidden = !on; gear.setAttribute('aria-expanded', on); };
  gear.onclick = () => show(panel.hidden);
  addEventListener('pointerdown', e => { if (!panel.hidden && !panel.contains(e.target) && !gear.contains(e.target)) show(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
  document.body.append(panel);

  /* ---------- кабінет ---------- */
  const acc = el('button', { type: 'button', className: 'ui-ib', title: 'Мій кабінет' });
  acc.setAttribute('aria-label', acc.title);
  const dlg = el('dialog', { className: 'ui-dlg' });
  document.body.append(dlg);
  let user = load('pp-user', null);
  if (!user || typeof user.name !== 'string') user = null; else if (!Array.isArray(user.orders)) user.orders = [];

  function badge() {
    acc.classList.toggle('in', !!user);
    if (user) acc.textContent = user.name.trim().slice(0, 2).toUpperCase();
    else acc.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>';
  }
  const btn = (text, fn, main) => el('button', { type: 'button', className: 'ui-b' + (main ? ' main' : ''), textContent: text, onclick: fn });
  const field = (text, input) => el('label', {}, text, input);
  const head = title => [el('button', { type: 'button', className: 'ui-x', textContent: '×', title: 'Закрити', onclick: e => e.target.closest('dialog').close() }), el('h3', { textContent: title })];

  function profileForm() {
    const name = el('input', { required: true, maxLength: 40, value: user?.name ?? '', autocomplete: 'name' });
    const contact = el('input', { required: true, maxLength: 60, value: user?.contact ?? '', placeholder: '@нік або номер телефону' });
    const form = el('form', {}, field('Ім’я', name), field('Telegram або телефон', contact),
      el('div', { className: 'ui-row' }, el('button', { className: 'ui-b main', textContent: user ? 'Зберегти' : 'Створити кабінет' })));
    form.onsubmit = e => {
      e.preventDefault();
      if (!name.value.trim() || !contact.value.trim()) return;
      user = { name: name.value.trim(), contact: contact.value.trim(), orders: user?.orders ?? [] };
      save('pp-user', user); badge(); cabinet();
    };
    dlg.replaceChildren(...head(user ? 'Мої дані' : 'Створити кабінет'),
      el('p', { textContent: 'Кабінет зберігається лише в цьому браузері. Пароль не потрібен, дані нікуди не надсилаються.' }), form);
  }

  function cabinet() {
    const text = el('textarea', { maxLength: 600, placeholder: 'Що зламалось, розміри, матеріал…' });
    const list = el('ul', { className: 'ui-list' });
    user.orders.forEach((o, i) => {
      const copy = btn('Копіювати', () => navigator.clipboard.writeText(o.text.startsWith('Замовлення з сайту') ? o.text : `${user.name}, ${user.contact}\n${o.text}`)
        .then(() => copy.textContent = 'Скопійовано', () => copy.textContent = 'Не вдалося'));
      list.append(el('li', {}, el('span', {}, el('small', { textContent: o.date }), o.text), copy,
        btn('×', () => { user.orders.splice(i, 1); save('pp-user', user); cabinet(); })));
    });
    dlg.replaceChildren(...head('Вітаємо, ' + user.name),
      el('p', { textContent: 'Тут можна записати заявки на деталі, а потім скопіювати й надіслати нам.' }),
      field('Нова заявка', text),
      el('div', { className: 'ui-row' },
        btn('Зберегти заявку', () => {
          if (!text.value.trim()) return text.focus();
          user.orders.unshift({ text: text.value.trim(), date: new Date().toLocaleDateString('uk-UA') });
          save('pp-user', user); cabinet();
        }, true),
        btn('Мої дані', profileForm),
        btn('Видалити кабінет', () => {
          if (!confirm('Видалити кабінет і всі заявки з цього браузера?')) return;
          user = null; try { localStorage.removeItem('pp-user'); } catch {}
          badge(); dlg.close();
        })),
      list);
  }
  acc.onclick = () => { show(false); user ? cabinet() : profileForm(); dlg.showModal(); };

  /* ---------- замовлення ---------- */
  // Адреса бота замовлень (Cloudflare Worker з bot/worker.js), напр. 'https://druk-zakaz.ІМ’Я.workers.dev'.
  // Поки порожня - заявка копіюється, і відкривається чат Telegram або Viber.
  const ORDER_URL = 'https://druk-zakaz.maybemrhappy.workers.dev';
  const BOT = !!ORDER_URL;
  const TG = 'https://t.me/Druk_detaley';
  const VIBER = 'viber://chat?number=%2B380960144812';
  // орієнтовні ціни, грн за грам готової деталі
  const PLASTIC = [
    ['PLA', 3, 'макети, декор, дім'],
    ['PETG', 4, 'побутові деталі, кронштейни'],
    ['ABS', 6, 'корпуси, тепло'],
    ['ASA', 8, 'вулиця й сонце'],
    ['PA-GF', 10, 'нейлон зі скловолокном']
  ];
  const SIZES = [['Мала', 'кліпса, втулка', 20], ['Середня', 'кронштейн, ручка', 80], ['Велика', 'корпус, кришка', 250]];
  const HAVE = ['Зламана деталь або зразок', 'Фото й розміри', 'Готовий STL-файл'];
  const SPEED = ['Звичайно', 'Терміново'];
  const GET = ['Самовивіз (Синельникове)', 'Нова пошта'];
  const MAX_FILES = 5, MAX_MB = 10;
  const shop = el('dialog', { className: 'ui-dlg ui-shop' });
  document.body.append(shop);
  let gid = 0;
  const choice = (items, def) => {
    const name = 'pp-c' + gid++;
    const box = el('div', { className: 'ui-seg', role: 'radiogroup' }, ...items.map((t, i) =>
      el('label', {}, el('input', { type: 'radio', name, value: i, checked: i === def }), el('span', { textContent: t }))));
    box.get = () => +box.querySelector('input:checked').value;
    return box;
  };
  const h4 = (t, ...kids) => el('h4', {}, t, ...kids);
  const aria = (n, t) => { n.setAttribute('aria-label', t); return n; };

  const mats = el('div', { className: 'ui-mats', role: 'radiogroup' }, ...PLASTIC.map(([n, p, use], i) =>
    el('label', { className: 'ui-mat' }, el('input', { type: 'radio', name: 'pp-plastic', value: i, checked: i === 1 }),
      el('b', { textContent: n }), el('small', { textContent: use }), el('em', { textContent: p + ' грн/г' }))));
  const grams = el('input', { type: 'number', min: 1, max: 5000, value: SIZES[0][2] });
  const sizes = el('div', { className: 'ui-sizes' }, ...SIZES.map(([t, ex, g]) =>
    el('button', { type: 'button', className: 'ui-chip', onclick: () => { grams.value = g; total(); } },
      el('b', { textContent: t }), el('small', { textContent: `${ex} · ~${g} г` }))));
  const count = aria(el('input', { type: 'number', min: 1, max: 1000, value: 1 }), 'Кількість');
  const step = d => { count.value = Math.min(1000, Math.max(1, (Math.floor(Number(count.value)) || 1) + d)); total(); };
  const minus = aria(el('button', { type: 'button', textContent: '−', onclick: () => step(-1) }), 'Менше');
  const plus = aria(el('button', { type: 'button', textContent: '+', onclick: () => step(1) }), 'Більше');
  grams.addEventListener('change', () => { if (grams.value !== '') grams.value = Math.min(5000, Math.max(1, Math.round(+grams.value) || 1)); });
  count.addEventListener('change', () => { count.value = Math.min(1000, Math.max(1, Math.floor(+count.value) || 1)); });
  const have = choice(HAVE, 0), speed = choice(SPEED, 0), get = choice(GET, 0);
  const modelNote = el('p', { className: 'ui-hint', textContent: 'Без готового файлу деталь треба змоделювати. Це рахуємо окремо, після фото.' });
  // Нова пошта: місто з підказками й список відділень або поштоматів (відкритий API Нової пошти, без ключа)
  const NP_API = 'https://api.novaposhta.ua/v2.0/json/';
  const np = async (calledMethod, methodProperties) => {
    const r = await fetch(NP_API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: '', modelName: 'Address', calledMethod, methodProperties }) });
    const j = await r.json();
    if (!j.success) throw new Error('np');
    return j;
  };
  const npType = choice(['Відділення', 'Поштомат'], 0);
  const city = aria(el('input', { maxLength: 80, placeholder: 'Почни писати: Київ, Львів, Дніпро…', autocomplete: 'off' }), 'Місто');
  const cityList = el('ul', { className: 'ui-npl', hidden: true });
  const wh = aria(el('input', { maxLength: 160, placeholder: 'Спершу вибери місто', autocomplete: 'off', disabled: true }), 'Відділення або поштомат');
  const whList = el('ul', { className: 'ui-npl', hidden: true });
  const npMsg = el('p', { className: 'ui-hint' });
  let npCity = null, npWhs = [], npWh = null, cityTimer = 0, cityReq = 0;
  const isBox = w => w.CategoryOfWarehouse === 'Postomat';
  const pickList = (ul, items, label, onPick) => {
    ul.replaceChildren(...items.map(it => el('li', {}, el('button', { type: 'button', textContent: label(it),
      onmousedown: e => e.preventDefault(), onclick: () => { ul.hidden = true; onPick(it); } }))));
    ul.hidden = !items.length;
  };
  city.addEventListener('input', () => {
    npCity = null; npWhs = []; npWh = null; wh.value = ''; wh.disabled = true; wh.placeholder = 'Спершу вибери місто'; whList.hidden = true;
    clearTimeout(cityTimer);
    const q = city.value.trim();
    if (q.length < 2) { cityList.hidden = true; npMsg.textContent = ''; return; }
    const my = ++cityReq;
    cityTimer = setTimeout(async () => {
      try {
        const d = await np('searchSettlements', { CityName: q, Limit: '12', Page: '1' });
        if (my !== cityReq) return;
        const found = (d.data[0]?.Addresses || []).filter(a => a.Warehouses > 0);
        npMsg.textContent = found.length ? '' : 'Не знайшли таке місто з відділеннями Нової пошти. Перевір назву.';
        pickList(cityList, found, a => a.Present, chooseCity);
      } catch { if (my === cityReq) { cityList.hidden = true; npMsg.textContent = 'Список Нової пошти не відкрився. Впиши місто й відділення вручну.'; wh.disabled = false; wh.placeholder = 'Номер відділення або поштомату'; } }
    }, 300);
  });
  async function chooseCity(a) {
    npCity = a; city.value = a.Present; npMsg.textContent = 'Завантажуємо відділення…';
    wh.disabled = true; wh.value = ''; npWh = null; total();
    try {
      const get = page => np('getWarehouses', { SettlementRef: a.Ref, Limit: '500', Page: String(page), Language: 'UA' });
      const first = await get(1);
      const pages = Math.min(20, Math.ceil((first.info?.totalCount || 0) / 500));
      const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => get(i + 2)));
      if (npCity !== a) return;
      npWhs = [first, ...rest].flatMap(r => r.data || []).filter(w => w.WarehouseStatus !== 'Archive');
      wh.disabled = false;
      if (!npWhs.length) {
        npMsg.textContent = 'Нова пошта не показала відділень у цьому місті. Впиши номер вручну або вибери сусіднє місто.';
        wh.placeholder = 'Номер відділення або поштомату'; wh.focus(); return;
      }
      npMsg.textContent = '';
      wh.placeholder = 'Номер або вулиця, напр. 3 чи Центральна';
      showWh(); wh.focus();
    } catch { if (npCity === a) { npMsg.textContent = 'Відділення не завантажились. Впиши номер вручну.'; wh.disabled = false; wh.placeholder = 'Номер відділення або поштомату'; } }
  }
  function showWh() {
    if (!npWhs.length) return;
    const box = npType.get() === 1;
    const q = wh.value.trim().toLowerCase();
    let list = npWhs.filter(w => isBox(w) === box);
    if (q) list = list.filter(w => w.Number === q.replace(/\D/g, '') || w.Description.toLowerCase().includes(q));
    npMsg.textContent = list.length ? '' : box ? 'У цьому місті немає поштоматів з таким пошуком. Спробуй відділення.' : 'Нічого не знайшли. Спробуй інший номер або вулицю.';
    pickList(whList, list.sort((x, y) => x.Number - y.Number).slice(0, 60), w => w.Description, w => { npWh = w; wh.value = w.Description; npMsg.textContent = ''; total(); });
  }
  wh.addEventListener('input', () => { npWh = null; showWh(); });
  wh.addEventListener('focus', showWh);
  wh.addEventListener('blur', () => setTimeout(() => whList.hidden = true, 150));
  city.addEventListener('blur', () => setTimeout(() => cityList.hidden = true, 150));
  city.addEventListener('focus', () => { if (!npCity && cityList.children.length) cityList.hidden = false; });
  npType.addEventListener('change', () => { if (npWh && isBox(npWh) !== (npType.get() === 1)) { npWh = null; wh.value = ''; } if (document.activeElement === wh || npWhs.length) showWh(); });
  for (const inp of [city, wh]) inp.addEventListener('keydown', e => {
    const ul = inp === city ? cityList : whList;
    if (e.key === 'Enter') { e.preventDefault(); if (!ul.hidden) ul.querySelector('button')?.click(); }
    if (e.key === 'Escape' && !ul.hidden) { e.preventDefault(); e.stopPropagation(); ul.hidden = true; }
  });
  const cityBox = el('div', { className: 'ui-sec ui-np', hidden: true }, h4('Доставка Новою поштою'), npType,
    el('div', { className: 'ui-two' },
      el('div', { className: 'ui-f ui-combo' }, el('span', { textContent: 'Місто *' }), city, cityList),
      el('div', { className: 'ui-f ui-combo' }, el('span', { textContent: 'Відділення або поштомат *' }), wh, whList)),
    npMsg);
  const desc = aria(el('textarea', { maxLength: 800, placeholder: 'Що це за деталь, де стоїть, що з нею сталось, основні розміри…' }), 'Опис деталі');
  // контакти
  const cName = el('input', { maxLength: 60, autocomplete: 'name', placeholder: 'Як до тебе звертатись', required: true });
  const cPhone = el('input', { type: 'tel', maxLength: 20, autocomplete: 'tel', placeholder: '+380 __ ___ __ __', required: true });
  const trap = el('input', { name: 'website', tabIndex: -1, autocomplete: 'off', className: 'ui-trap' });   // пастка для ботів-спамерів
  trap.setAttribute('aria-hidden', 'true');
  const digits = () => cPhone.value.replace(/\D/g, '').length;
  // фото й файли (лише коли підключено бота: без нього файл нікуди не відправиться)
  let picked = [];
  const fileInput = el('input', { type: 'file', multiple: true, accept: 'image/*,.stl,.3mf,.obj,.step,.stp,.pdf' });
  aria(fileInput, 'Додати фото або файл моделі');
  const fileList = el('ul', { className: 'ui-files' });
  const fileMsg = el('p', { className: 'ui-hint' });
  const fileBox = el('div', { className: 'ui-sec' }, h4('Фото або файл моделі'),
    el('label', { className: 'ui-drop' }, fileInput, el('b', { textContent: 'Додати фото або STL' }),
      el('small', { textContent: `Натисни або перетягни сюди. До ${MAX_FILES} файлів, кожен до ${MAX_MB} МБ.` })),
    fileList, fileMsg);
  const mb = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' КБ' : (n / 1048576).toFixed(1) + ' МБ';
  function showFiles() {
    fileList.replaceChildren(...picked.map((f, i) => el('li', {}, el('span', { textContent: f.name }), el('small', { textContent: mb(f.size) }),
      aria(el('button', { type: 'button', textContent: '×', onclick: () => { picked.splice(i, 1); fileMsg.textContent = ''; showFiles(); total(); } }), 'Прибрати ' + f.name))));
  }
  fileInput.onchange = () => {
    const skipped = [];
    for (const f of fileInput.files) {
      if (f.size > MAX_MB * 1048576) skipped.push(f.name + ' (більше ' + MAX_MB + ' МБ)');
      else if (picked.length >= MAX_FILES) skipped.push(f.name + ' (вже ' + MAX_FILES + ' файлів)');
      else picked.push(f);
    }
    fileInput.value = '';
    fileMsg.textContent = skipped.length ? 'Не додано: ' + skipped.join(', ') : '';
    showFiles(); total();
  };

  const sumList = el('dl', { className: 'ui-sumlist' });
  const sum = el('output', { className: 'ui-sum' });
  const note = el('p', { textContent: 'Ціна орієнтовна: тільки друк. Моделювання та доставка окремо. Точну суму назвемо після фото деталі.' });
  const done = el('p', { className: 'ui-done', role: 'status' });
  let details = '', order = '', sentOk = false;
  function total() {
    if (sentOk) { sentOk = false; sendBtn.disabled = false; sendBtn.lastChild.textContent = 'Надіслати заявку'; }
    const [name, price] = PLASTIC[shop.querySelector('input[name=pp-plastic]:checked').value];
    const g = Math.max(0, Number(grams.value) || 0), n = Math.max(0, Math.floor(Number(count.value) || 0));
    const all = Math.round(price * g * n);
    sum.textContent = '≈ ' + all.toLocaleString('uk-UA') + ' грн';
    sizes.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', SIZES[k][2] === g));
    const nova = get.get() === 1;
    cityBox.hidden = !nova;
    modelNote.hidden = have.get() === 2;
    const where = nova ? ['Нова пошта', npType.get() ? 'поштомат' : 'відділення', city.value.trim(), wh.value.trim()].filter(Boolean).join(', ') : 'Самовивіз, Синельникове';
    const rows = [['Пластик', name], ['Вага однієї', `~${g} г`], ['Кількість', n + ' шт'], ['Що є', HAVE[have.get()]], ['Термін', SPEED[speed.get()]], ['Отримання', where]];
    const who = [['Ім’я', cName.value.trim()], ['Телефон', cPhone.value.trim()]].filter(r => r[1]);
    sumList.replaceChildren(...[...who, ...rows].flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })]));
    details = [...rows.map(([k, v]) => `${k}: ${v}`), `Орієнтовно: ${all} грн (тільки друк)`,
      desc.value.trim() && 'Опис: ' + desc.value.trim()].filter(Boolean).join('\n');
    order = ['Замовлення з сайту', ...who.map(([k, v]) => `${k}: ${v}`), details].join('\n');
    done.textContent = '';
  }
  const remember = () => { if (user) { user.orders.unshift({ text: order, date: new Date().toLocaleDateString('uk-UA') }); save('pp-user', user); } };
  // без бота: копіюємо заявку й відкриваємо чат
  // ім’я й телефон обов’язкові: без них заявка не йде нікуди
  function checkContacts() {
    if (!(Number(grams.value) >= 1)) { done.textContent = 'Вкажи приблизну вагу деталі (хоча б 1 г) або вибери розмір.'; grams.focus(); return false; }
    if (!(Number(count.value) >= 1)) { done.textContent = 'Вкажи кількість, хоча б 1 шт.'; count.focus(); return false; }
    if (!cName.value.trim()) { done.textContent = 'Вкажи, як до тебе звертатись.'; cName.focus(); return false; }
    if (digits() < 10) { done.textContent = 'Вкажи номер телефону, щоб ми могли передзвонити.'; cPhone.focus(); return false; }
    if (get.get() === 1) {
      if (!city.value.trim()) { done.textContent = 'Вкажи місто для Нової пошти.'; city.focus(); return false; }
      if (!wh.value.trim()) { done.textContent = 'Вибери відділення або поштомат Нової пошти.'; wh.disabled = false; wh.focus(); return false; }
      if (npWhs.length && !npWh) { done.textContent = 'Вибери відділення зі списку, щоб адреса була точна.'; wh.focus(); showWh(); return false; }
    }
    return true;
  }
  function openChat(app) {
    total();
    if (!checkContacts()) return;
    remember();
    const saved = user ? ' Заявку збережено в кабінеті.' : '';
    const ok = () => done.textContent = `Текст заявки скопійовано. Встав його в чат ${app} і додай фото деталі.` + saved;
    const fail = () => {
      const t = el('textarea', { className: 'ui-copytext', readOnly: true, value: order, rows: 6 });
      done.replaceChildren('Не вдалося скопіювати автоматично. Виділи текст і скопіюй у чат:' + saved, t);
      t.select();
    };
    const old = () => {   // запасний спосіб для старих браузерів
      const t = el('textarea', { value: order });
      t.style.cssText = 'position:fixed;opacity:0';
      shop.append(t); t.select();
      let r = false; try { r = document.execCommand('copy'); } catch {}
      t.remove(); r ? ok() : fail();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(order).then(ok, old); else old();
    if (app === 'Viber') location.href = VIBER; else window.open(TG, '_blank', 'noopener');
  }
  // з ботом: заявка й файли летять прямо в Telegram-групу
  let busy = false;
  async function sendOrder() {
    if (busy) return;
    total();
    if (!checkContacts()) return;
    busy = true; sendBtn.disabled = true;
    done.textContent = picked.length ? 'Надсилаємо заявку й файли…' : 'Надсилаємо…';
    const fd = new FormData();
    fd.append('name', cName.value.trim()); fd.append('phone', cPhone.value.trim());
    fd.append('order', details); fd.append('website', trap.value);
    picked.forEach(f => fd.append('file', f, f.name));
    try {
      const r = await fetch(ORDER_URL, { method: 'POST', body: fd });
      const res = await r.json().catch(() => ({}));
      if (!r.ok || !res.ok) throw res.error || r.status;
      remember();
      if (user && !user.phone) { user.phone = cPhone.value.trim(); save('pp-user', user); }
      picked = []; showFiles(); fileMsg.textContent = '';
      sentOk = true; sendBtn.lastChild.textContent = 'Надіслано';
      done.textContent = 'Заявку надіслано! Зараз відкриємо наш Telegram, щоб ти міг одразу написати.' +
        (res.error === 'some_files_lost' ? ' Частина файлів не дійшла, надішли їх туди.' : '');
      setTimeout(() => { location.href = TG; }, 1500);   // після заявки ведемо в чат @Druk_detaley
    } catch (e) {
      done.textContent = e === 'file_too_big' || e === 'too_many_files'
        ? 'Файли завеликі. Прибери частину й спробуй ще раз.'
        : 'Не вдалося надіслати. Спробуй ще раз або напиши нам у Telegram чи Viber.';
    }
    busy = false; sendBtn.disabled = sentOk;
  }
  const ICON_TG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.4 3.6 2.9 10.8c-1 .4-1 1.8.1 2.1l4.6 1.4 1.8 5.6c.3.9 1.4 1.1 2 .4l2.6-2.8 4.6 3.4c.8.6 1.9.1 2.1-.8l3-14.6c.2-1.2-.9-2.2-2.3-1.9ZM9.6 14.2l8.2-7.3-6.6 8.6-.3 3-1.3-4.3Z"/></svg>';
  const ICON_VB = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c5 0 8 2.6 8 7.5S17 18 12 18c-.8 0-1.6-.1-2.3-.2L6 21v-3.9C4.7 15.8 4 13.6 4 10.5 4 5.6 7 3 12 3Z"/><path d="M9.5 8.5c.3 2.3 1.7 3.8 4 4.5M12.5 7.5c1.4.2 2.3 1.1 2.5 2.5"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg>';
  const iconBtn = (html, text, cls, fn) => { const b = el('button', { type: 'button', className: 'ui-b' + cls, onclick: fn }); b.innerHTML = html + '<span></span>'; b.lastChild.textContent = text; return b; };
  const sendBtn = iconBtn(ICON_SEND, 'Надіслати заявку', ' main', sendOrder);
  const acts = BOT
    ? el('div', { className: 'ui-acts' }, sendBtn, el('small', { className: 'ui-or', textContent: 'або напиши нам сам' }),
        el('div', { className: 'ui-acts2' }, iconBtn(ICON_TG, 'Telegram', '', () => openChat('Telegram')), iconBtn(ICON_VB, 'Viber', '', () => openChat('Viber'))))
    : el('div', { className: 'ui-acts' }, iconBtn(ICON_TG, 'Замовити в Telegram', ' main', () => openChat('Telegram')),
        iconBtn(ICON_VB, 'Замовити у Viber', '', () => openChat('Viber')));
  shop.addEventListener('close', () => done.textContent = '');

  // «?» біля вибору пластику: коротко пояснює, для чого кожен
  const ABOUT = [
    ['PLA', 'найдешевший: макети, декор, органайзери. Боїться тепла, у машині влітку поведе.'],
    ['PETG', 'універсальний: побутові деталі, тримачі, кришки; не боїться вологи.'],
    ['ABS', 'ударостійкий: корпуси приладів і техніки. На сонці старіє.'],
    ['ASA', 'для вулиці: не жовтіє на сонці, кріплення на фасаді й балконі.'],
    ['PA-GF', 'нейлон зі скловолокном: міцний і жорсткий, для шестерень, втулок і навантажених деталей.']
  ];
  const help = aria(el('button', { type: 'button', className: 'ui-help', textContent: '?', title: '' }), 'Для чого який пластик');
  const tip = el('div', { className: 'ui-tip', id: 'ui-tip' }, ...ABOUT.map(([n, t]) => el('div', {}, el('b', { textContent: n + ': ' }), t)));
  help.setAttribute('aria-describedby', 'ui-tip');

  const form = el('div', { className: 'ui-form' },
    el('div', { className: 'ui-sec' }, h4('Пластик', help), tip, mats),
    el('div', { className: 'ui-sec' }, h4('Розмір і кількість'), sizes,
      el('div', { className: 'ui-two' }, field('Вага однієї деталі, г', grams),
        el('div', { className: 'ui-f' }, el('span', { textContent: 'Кількість, шт' }), el('div', { className: 'ui-step' }, minus, count, plus)))),
    el('div', { className: 'ui-sec' }, h4('Що в тебе є'), have, modelNote),
    el('div', { className: 'ui-sec ui-two wide' }, el('div', {}, h4('Термін'), speed), el('div', {}, h4('Отримання'), get)),
    cityBox,
    el('div', { className: 'ui-sec' }, h4('Опис деталі'), desc),
    ...(BOT ? [fileBox] : []),
    el('div', { className: 'ui-sec' }, h4('Контакти'), el('div', { className: 'ui-two' },
      field('Ім’я *', cName), field('Телефон *', cPhone)), trap));
  const side = el('aside', { className: 'ui-side' }, h4('Твоє замовлення'), sumList,
    el('div', { className: 'ui-total' }, el('small', { textContent: 'Орієнтовна ціна друку' }), sum), note, acts, done);
  shop.append(...head('Замовити деталь'), el('div', { className: 'ui-shop-grid' }, form, side));
  shop.addEventListener('input', total);
  shop.addEventListener('change', total);
  document.querySelectorAll('a.btn:not(.ghost):not(#tgBtn)').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); show(false);
    // підставляємо ім’я й телефон із кабінету
    cName.value ||= user?.name ?? '';
    const tel = user?.phone || (/^[+\d\s()-]{9,}$/.test(user?.contact ?? '') ? user.contact : '');
    cPhone.value ||= tel;
    total(); shop.showModal();
  }));

  /* ---------- часті питання: окреме вікно з пункту «Питання» в шапці ---------- */
  const FAQ = [
    ['Чи можна без креслення?', 'Так. Підійде сама зламана деталь, фото поруч із лінійкою або кілька основних розмірів. Ми знімемо розміри, змоделюємо й надрукуємо.'],
    ['Скільки це коштує?', 'Друк рахуємо за вагою готової деталі: PLA ≈ 3 грн/г, PETG ≈ 4, ABS ≈ 6, ASA ≈ 8, PA-GF ≈ 10 грн/г. Моделювання та доставка окремо. Орієнтовну ціну показує форма замовлення, точну назвемо після фото.'],
    ['Скільки чекати?', 'Залежить від розміру, кількості й того, чи треба моделювати. Точний термін скажемо разом із ціною. Якщо горить, у формі замовлення обери «Терміново».'],
    ['Можна замовити одну штуку?', 'Так, друкуємо навіть одну деталь. Великих тиражів не треба.'],
    ['Який пластик обрати?', 'Не знаєш, то не вибирай: напиши, де працює деталь (навантаження, нагрів, сонце, волога), і ми підберемо. Коротко: PLA для дому й макетів, PETG універсал, ABS для корпусів і тепла, ASA для вулиці, PA-GF для шестерень, втулок і навантажених деталей.'],
    ['Чи витримає пластикова деталь?', 'Інженерні пластики тримають багато, особливо нейлон зі скловолокном. Матеріал і товщину стінок підбираємо під навантаження. Якщо пластик для твоєї задачі не підходить, чесно скажемо одразу.'],
    ['Які файли приймаєте?', 'Фото (JPG, PNG), моделі STL, 3MF, OBJ, STEP і креслення в PDF. У формі замовлення можна прикріпити до 5 файлів, кожен до 10 МБ.'],
    ['Як отримати деталь?', 'Самовивіз у Синельниковому або Новою поштою по всій Україні: у відділення чи поштомат, його обираєш прямо у формі замовлення.'],
    ['Як оплатити?', 'Спосіб оплати узгоджуємо в чаті, коли назвемо ціну. Друкуємо після підтвердження замовлення.'],
    ['Як з вами зв’язатися?', 'Telegram @Druk_detaley або Viber +380 96 014 48 12. Або просто залиш заявку на сайті, і ми напишемо самі.']
  ];
  const faqDlg = el('dialog', { className: 'ui-dlg ui-faq' });
  const faqOrder = el('button', { type: 'button', className: 'ui-b main', textContent: 'Замовити деталь', onclick: () => {
    faqDlg.close(); document.querySelector('a.btn:not(.ghost):not(#tgBtn)')?.click(); } });
  faqDlg.append(...head('Часті питання'),
    el('div', { className: 'ui-qa' }, ...FAQ.map(([q, a]) => el('details', {}, el('summary', { textContent: q }), el('p', { textContent: a })))),
    el('div', { className: 'ui-faq-end' }, el('p', { textContent: 'Не знайшов відповідь? Напиши нам, відповімо.' }), faqOrder));
  document.body.append(faqDlg);
  const faqLink = el('a', { href: '#faq', textContent: 'Питання', onclick: e => { e.preventDefault(); show(false); faqDlg.showModal(); } });
  const orderLink = nav.querySelector('a.btn');
  orderLink ? nav.insertBefore(faqLink, orderLink) : nav.append(faqLink);
  if (location.hash === '#faq') faqDlg.showModal();

  nav.append(acc, gear);
  size(); apply(); badge();
})();
