/* Sub-page interactions: same behaviour as the home page header and footer
   (voice choice, accessibility menu, accessibility statement, mobile nav). */
(() => {
  const SITE = "https://yinonz-bina.com/"; // האתר הרשמי של ינון זנו
  const A11Y_DATE = "דצמבר 2026";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const htmlEl = document.documentElement;
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const load = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  htmlEl.classList.add('loaded');

  // ---------- Voice: את / אתה / אתם ----------
  const voiced = $$('[data-f]');
  voiced.forEach(el => { el.dataset.p = el.textContent; });
  const gate = $('#voice-gate');
  const voiceBtn = $('#voice-btn');
  function setVoice(v, persist = true) {
    if (v !== 'f' && v !== 'm') v = 'p';
    voiced.forEach(el => { el.textContent = v === 'p' ? el.dataset.p : el.dataset[v]; });
    $$('[data-voice]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.voice === v)));
    const label = { f: 'את', m: 'אתה', p: 'אתם' }[v];
    $('#voice-now').textContent = label;
    voiceBtn.setAttribute('aria-label', 'לשון פנייה: ' + label);
    if (persist) store('gaava-voice', v);
  }
  $$('[data-voice]').forEach(b => b.addEventListener('click', () => { setVoice(b.dataset.voice); gate.close(); }));
  setVoice(load('gaava-voice') || 'p', false);
  voiceBtn.addEventListener('click', () => {
    if (gate.open) return;
    gate.showModal();
    gate.querySelector('[aria-pressed="true"]')?.focus();
  });
  gate.addEventListener('close', () => voiceBtn.focus({ preventScroll: true }));

  // ---------- Accessibility ----------
  const abtn = $('#a11y-btn'), apanel = $('#a11y-panel');
  abtn.addEventListener('click', () => {
    apanel.hidden = !apanel.hidden;
    abtn.setAttribute('aria-expanded', String(!apanel.hidden));
  });
  $$('[data-a11y]').forEach(b => {
    const k = b.dataset.a11y;
    function set(on) {
      htmlEl.classList.toggle(k, on);
      b.setAttribute('aria-pressed', String(on));
      store('gaava-' + k, on ? '1' : '');
    }
    b.addEventListener('click', () => set(b.getAttribute('aria-pressed') !== 'true'));
    set(load('gaava-' + k) === '1');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !apanel.hidden) { apanel.hidden = true; abtn.setAttribute('aria-expanded', 'false'); abtn.focus(); }
  });

  // ---------- Accessibility statement ----------
  const dlg = $('#a11y-stmt');
  $('#stmt-date').textContent = A11Y_DATE;
  $('#stmt-open').addEventListener('click', () => dlg.showModal());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const s = $('[data-site]');
  if (s) { s.href = SITE; s.target = '_blank'; s.rel = 'noopener'; s.hidden = false; }

  // ---------- Mobile nav ----------
  const mobileNav = $('#mobile-nav');
  document.addEventListener('click', e => { if (!mobileNav.contains(e.target)) mobileNav.open = false; });
  mobileNav.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    mobileNav.open = false;
    mobileNav.querySelector('summary').focus();
  });
})();
