(() => {
  if (!window.Shopify?.customerPrivacy) {
    window.Shopify?.loadFeatures?.([{ name: 'consent-tracking-api', version: '0.1' }], () => {});
  }
  const key = 'sf-resume';
  const entry = new URL(location.href);
  const refs = entry.searchParams.getAll('bg_ref');
  const ref = refs.length === 1 ? refs[0] : '';

  // Section requests never carry campaign or affiliate parameters.
  async function directory(type, signal) {
    const url = new URL(entry.pathname, entry.origin);
    url.searchParams.set('section_id', 'smartfit-' + type);
    const rows = [];
    for (let page = 1; ; page++) {
      url.searchParams.set('page', page);
      const response = await fetch(url, { signal });
      if (!response.ok) throw Error('SmartFit directory unavailable');
      const html = document.createElement('template');
      html.innerHTML = await response.text();
      const block = html.content.querySelector('template[data-sf-page]');
      if (!block || Number(block.dataset.sfPage) !== page || !(Number(block.dataset.pages) <= 100)) {
        throw Error('Invalid SmartFit page');
      }
      for (const el of block.content.children) {
        const row = { ...el.dataset };
        if (!row.ref || !row.id || !row.url) continue;
        let link;
        try { link = new URL(row.url); } catch { continue; }
        if (link.origin !== entry.origin || link.protocol !== 'https:' ||
            !['/', entry.pathname].includes(link.pathname) ||
            [...link.searchParams].length !== 1 || link.searchParams.get('bg_ref') !== row.ref) continue;
        rows.push(row);
      }
      if (page >= Number(block.dataset.pages)) return rows;
    }
  }

  async function load() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const [centers, trainers] = await Promise.all(
        ['centers', 'trainers'].map(type => directory(type, controller.signal))
      );
      const counts = new Map();
      for (const row of [...centers, ...trainers]) counts.set(row.ref, (counts.get(row.ref) || 0) + 1);
      const unique = row => counts.get(row.ref) === 1;
      const active = centers.filter(unique);
      const people = trainers.filter(unique);
      const trainer = people.find(row => row.ref === ref);
      const center = active.find(row => trainer ? row.id === trainer.center : row.ref === ref);
      const list = people.filter(row => row.center === center?.id)
        .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'tr'));
      return { center, trainer, list };
    } catch {
      console.warn('SmartFit eğitmen listesi yüklenemedi.');
      return { list: [] };
    } finally {
      clearTimeout(timer);
    }
  }

  function card(person, choose) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sf-option sf-trainer';
    button.innerHTML = '<span class="sf-avatar" aria-hidden="true"></span><span></span><span class="sf-radio" aria-hidden="true"></span>';
    const [avatar, label] = button.children;
    const words = person.name.trim().split(/\s+/);
    const initials = (words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toLocaleUpperCase('tr');
    avatar.textContent = initials;
    if (person.photo) {
      const image = new Image();
      image.alt = '';
      image.loading = 'lazy';
      image.onerror = () => { avatar.textContent = initials; };
      image.src = person.photo;
      avatar.replaceChildren(image);
    }
    const title = document.createElement('small');
    title.textContent = person.title;
    label.append(person.name, title);
    button.onclick = () => choose(person);
    return button;
  }

  window.smartFitReferral = ({ app, quiz, showPicker, goHome, startTest }) => {
    let center, trainer, list = [], busy = false, selectable = false;
    const data = ref ? load() : Promise.resolve({ list: [] });
    const live = document.createElement('span');
    live.className = 'visually-hidden';
    live.setAttribute('role', 'status');
    app.append(live);
    const buttons = app.querySelectorAll('.sf-start-test');
    const state = screen => ({ ...history.state, sf: { screen, ref, center: center.id } });

    function track(event, selection_type, person = trainer) {
      if (window.Shopify?.customerPrivacy?.analyticsProcessingAllowed?.() !== true) return;
      (window.dataLayer ||= []).push({
        event, center_id: center?.id || null, trainer_id: person?.id || null, selection_type
      });
    }

    function begin(type, restore = false) {
      if (selectable && !restore) {
        history.replaceState(state('picker'), '');
        history.pushState(state('quiz'), '');
      }
      startTest();
      if (!restore) track('smartfit_quiz_started', type);
    }

    function choose(person) {
      if (busy) return;
      const target = person || center;
      const type = person ? 'trainer' : 'skipped';
      const current = new URL(location.href);
      const currentRefs = current.searchParams.getAll('bg_ref');
      if (currentRefs.length && (currentRefs.length !== 1 || currentRefs[0] !== ref)) {
        location.reload();
        return;
      }
      busy = true;
      track(person ? 'trainer_selected' : 'trainer_selection_skipped', type, person || null);
      if (target.ref === ref) {
        busy = false;
        begin(type);
        return;
      }
      // A real document navigation lets BixGrow process the new affiliate link.
      current.searchParams.set('bg_ref', new URL(target.url).searchParams.get('bg_ref'));
      const token = crypto.randomUUID();
      try {
        sessionStorage.setItem(key, JSON.stringify({
          token, center: center.id, ref: target.ref, hash: current.hash, expires: Date.now() + 120000
        }));
        current.hash = 'sf-' + token;
      } catch {
        // Storage blocked: still navigate, then allow manual start.
      }
      location.replace(current.href);
    }

    function picker() {
      showPicker();
      quiz.innerHTML = `
        <div class="sf-quiz-wrapper sf-picker">
          <div class="sf-quiz-top"><button type="button" class="sf-back">← Geri</button></div>
          <div class="sf-quiz-heading">
            <h1 tabindex="-1">Seni hangi eğitmen yönlendirdi?</h1>
            <p>Sana yardımcı olan eğitmeni seçerek devam edebilirsin.</p>
          </div>
          <div class="sf-trainers"></div>
          <button type="button" class="sf-back sf-skip">Eğitmen seçmeden devam et</button>
        </div>`;
      const grid = quiz.querySelector('.sf-trainers');
      grid.append(...list.map(person => {
        const button = card(person, choose);
        if (person.id === trainer?.id) button.classList.add('selected');
        return button;
      }));
      quiz.querySelector('.sf-back').onclick = () => {
        history.replaceState(state('home'), '');
        goHome();
      };
      const skip = quiz.querySelector('.sf-skip');
      skip.onclick = () => choose(null);
      if (list.length > 4) grid.before(skip);
      quiz.querySelector('h1').focus({ preventScroll: true });
      track('trainer_selection_view', 'view', null);
    }

    // Bind automatic continuation to this tab, this destination and one navigation.
    let pending;
    try {
      pending = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch {}
    const resume = pending && pending.ref === ref && pending.expires > Date.now() &&
      entry.hash === '#sf-' + pending.token;
    if (resume) {
      const clean = new URL(location.href);
      clean.hash = pending.hash;
      history.replaceState(history.state, '', clean);
    }
    const saved = history.state?.sf;
    const restore = saved?.ref === ref && ['reload', 'back_forward'].includes(
      performance.getEntriesByType('navigation')[0]?.type
    );

    async function enter(initial = false) {
      if (busy) return;
      busy = true;
      live.textContent = 'Yükleniyor…';
      buttons.forEach(button => { button.disabled = true; });
      ({ center, trainer, list } = await data);
      live.textContent = '';
      buttons.forEach(button => { button.disabled = false; });
      busy = false;
      const returning = restore && center && saved.center === center.id;
      const continued = initial && resume && center && pending.center === center.id;
      selectable = !!list.length && (!trainer || returning || continued || selectable);
      if (continued) begin(trainer ? 'trainer' : 'skipped');
      else if (initial && returning && saved.screen === 'quiz') begin(null, true);
      else if (selectable) picker();
      else begin(trainer ? 'direct_trainer' : center ? 'no_trainers' : 'direct');
    }

    window.addEventListener('pageshow', event => {
      if (event.persisted) busy = false;
    });
    window.addEventListener('popstate', event => {
      if (!app.isConnected || !selectable || event.state?.sf?.ref !== ref) return;
      if (event.state.sf.screen === 'picker') picker();
      if (event.state.sf.screen === 'quiz') begin(null, true);
      if (event.state.sf.screen === 'home') goHome();
    });
    if (resume || (restore && saved.screen !== 'home')) enter(true);
    return {
      enter: () => enter(),
      restart() {
        startTest();
        track('smartfit_quiz_started', 'restart');
      },
      home() {
        if (selectable) history.replaceState(state('home'), '');
        goHome();
      },
      back() {
        if (!selectable) return false;
        if (history.state?.sf?.screen === 'quiz') history.back();
        else picker();
        return true;
      }
    };
  };
})();
