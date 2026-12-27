/* Shows files that moodle-sync added (moodle/files.json) inside the matching tab of the site.
   Loaded by one <script> tag; it never touches the site's own data or progress. */
(() => {
  const base = document.currentScript.src;
  const KIND = { lecture: 'הרצאות', exercise: 'תרגולים ותרגילים', exam: 'מבחנים' };
  const el = (tag, css, text) => { const e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; };
  let data, box, shown = '';

  // tabs: [{ kinds: [...], tab: "how the text of the tab button starts" } or { kinds: [...], hash: "regex" }]
  function current() {
    for (const t of data.tabs) {
      if (t.hash) { const m = location.hash.match(new RegExp(t.hash)); if (m) return { t, week: m[1], after: document.querySelector(t.after || '#root > *') }; continue; }
      const on = [...document.querySelectorAll('[role=tab][aria-selected=true]')].find((b) => b.textContent.trim().startsWith(t.tab));
      if (on) return { t, after: (t.after && on.closest(t.after)) || on.closest('[role=tablist]') };
    }
    return null;
  }

  function panel(kinds, week) {
    const d = el('details', 'direction:rtl;flex:none;margin:12px 0;padding:10px 14px;border-radius:14px;border:1px solid #8b5cf666;background:linear-gradient(120deg,#8b5cf61f,#06b6d41f);font-size:15px;line-height:1.6');
    d.id = 'moodle-files';
    const list = data.files.filter((f) => kinds.includes(f.kind) && (!week || !f.week || f.week === +week));
    d.append(el('summary', 'cursor:pointer;font-weight:700', `📥 קבצים מ-Moodle (${list.length})`));
    if (list.some((f) => f.url)) d.append(el('div', 'opacity:.7;font-size:13px', 'הקבצים בריפו פרטי ב-GitHub, ונפתחים רק למי שמחובר לחשבון שלו.'));
    for (const k of kinds) {
      const some = list.filter((f) => f.kind === k);
      if (!some.length) continue;
      if (kinds.length > 1) d.append(el('div', 'font-weight:600;margin-top:8px', KIND[k]));
      for (const f of some) {
        const row = el('div', 'margin-top:4px');
        const a = el('a', 'color:inherit;text-decoration:underline;font-weight:500;unicode-bidi:isolate', f.title); a.dir = 'auto';
        a.href = f.url || new URL(f.file.split('/').map(encodeURIComponent).join('/'), base).href;
        a.target = '_blank'; a.rel = 'noopener';
        const sec = el('bdi', '', f.section || ''), meta = el('span', 'opacity:.7;font-size:13px;margin-inline-start:8px');
        meta.append(sec, f.section ? ' · ' : '', el('bdi', '', f.added.split('-').reverse().join('.')));
        row.append(a, meta);
        d.append(row);
      }
    }
    return list.length ? d : null;
  }

  function draw() {
    const c = current();
    const id = c ? data.tabs.indexOf(c.t) + ':' + (c.week || '') : '';
    if (id === shown && (!box || (box.isConnected && box.previousElementSibling === c?.after))) return;
    if (box) box.remove();
    shown = id;
    box = c && c.after ? panel(c.t.kinds, c.week) : null;
    if (box) c.after.after(box);
  }

  fetch(new URL('moodle/files.json', base), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j || !j.files.length) return;
    data = j;
    let queued = false;
    const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    addEventListener('hashchange', later);
    later();
  }).catch(() => {});
})();
