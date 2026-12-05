/**
 * The page served by `sitespec dev`: a thin frame around the real, generated site.
 *
 * It shows what state the preview is in (building, up to date, or showing the last good build because the spec
 * has problems), lists the problems, and lets you pick a route and a device width. The site itself is the
 * generated Astro project running in dev mode inside the iframe, so what you see is what will ship.
 *
 * Everything shown is read from the preview's status endpoint and written with textContent, never innerHTML.
 */
export function renderPreviewShell(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>SiteSpec Preview</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { color-scheme: light dark; --bg: #f1f5f9; --bar: #ffffff; --ink: #0f172a; --muted: #64748b; --line: #e2e8f0;
          --ok: #15803d; --ok-bg: #dcfce7; --busy: #1d4ed8; --busy-bg: #dbeafe; --err: #b91c1c; --err-bg: #fee2e2; --warn: #92400e; --warn-bg: #fef3c7; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0b1220; --bar: #111a2e; --ink: #e2e8f0; --muted: #94a3b8; --line: #23304a;
          --ok: #86efac; --ok-bg: #14301f; --busy: #93c5fd; --busy-bg: #172554; --err: #fca5a5; --err-bg: #3b1212; --warn: #fcd34d; --warn-bg: #3a2a0a; } }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body { display: flex; flex-direction: column; background: var(--bg); color: var(--ink); font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; }
  .bar { display: flex; align-items: center; gap: 12px; padding: 8px 14px; background: var(--bar); border-bottom: 1px solid var(--line); flex-wrap: wrap; }
  .brand { font-weight: 700; }
  .site { color: var(--muted); }
  .pill { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; }
  .pill.ready { background: var(--ok-bg); color: var(--ok); }
  .pill.busy { background: var(--busy-bg); color: var(--busy); }
  .pill.error { background: var(--err-bg); color: var(--err); }
  .spacer { flex: 1; }
  .meta { color: var(--muted); font-size: 12px; }
  select, button, a.btn { font: inherit; font-size: 13px; padding: 4px 10px; border: 1px solid var(--line); border-radius: 6px; background: var(--bar); color: var(--ink); cursor: pointer; text-decoration: none; }
  button.on { background: var(--busy-bg); color: var(--busy); border-color: var(--busy); }
  .notice { padding: 6px 14px; background: var(--warn-bg); color: var(--warn); font-size: 13px; border-bottom: 1px solid var(--line); }
  .problems { padding: 10px 14px; background: var(--err-bg); color: var(--err); border-bottom: 1px solid var(--line); font-size: 13px; max-height: 30vh; overflow: auto; }
  .problems strong { display: block; margin-bottom: 4px; }
  .problems div.item { margin: 2px 0; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 12px; }
  .stage { flex: 1; min-height: 0; display: flex; justify-content: center; padding: 12px; overflow: auto; }
  .frame { width: 100%; max-width: 100%; height: 100%; background: #fff; border: 1px solid var(--line); border-radius: 8px; box-shadow: 0 6px 24px rgba(15, 23, 42, .12); transition: width .15s ease; }
  .empty { align-self: center; text-align: center; color: var(--muted); max-width: 420px; }
  .hidden { display: none !important; }
  .foot { padding: 4px 14px; background: var(--bar); border-top: 1px solid var(--line); font-size: 12px; color: var(--muted); min-height: 26px; }
</style>
</head>
<body>
  <div class="bar">
    <span class="brand">SiteSpec Preview</span>
    <span class="site" id="site"></span>
    <span class="pill busy" id="pill">Starting</span>
    <span class="meta" id="meta"></span>
    <span class="spacer"></span>
    <select id="route" title="Page" aria-label="Page"></select>
    <span id="devices">
      <button data-w="100%" class="on">Desktop</button>
      <button data-w="820px">Tablet</button>
      <button data-w="390px">Mobile</button>
    </span>
    <button id="rebuild" title="Rebuild now">Rebuild</button>
    <a class="btn hidden" id="open" target="_blank" rel="noopener">Open site</a>
  </div>
  <div class="notice hidden" id="notice"></div>
  <div class="problems hidden" id="problems"></div>
  <div class="stage">
    <div class="empty" id="empty">Preparing the preview…</div>
    <iframe class="frame hidden" id="frame" title="Site preview"></iframe>
  </div>
  <div class="foot" id="foot">Click a section in the preview to see what it is.</div>
<script>
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var frame = $('frame'), routeSel = $('route'), current = '/', siteUrl = '', lastRoutes = '';

  function pill(text, kind) { var p = $('pill'); p.textContent = text; p.className = 'pill ' + kind; }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function render(s) {
    $('site').textContent = s.siteName || '';
    var label = { starting: 'Starting', installing: 'Installing dependencies (first run only)', building: 'Building', ready: 'Up to date', error: 'Has problems' }[s.state] || s.state;
    pill(label, s.state === 'ready' ? 'ready' : s.state === 'error' ? 'error' : 'busy');

    var bits = [];
    if (s.lastBuild) {
      bits.push(s.pageCount + (s.pageCount === 1 ? ' page' : ' pages'));
      bits.push('built ' + new Date(s.lastBuild.at).toLocaleTimeString());
      bits.push(s.lastBuild.filesChanged + (s.lastBuild.filesChanged === 1 ? ' file' : ' files') + ' changed');
    }
    $('meta').textContent = bits.join(' · ');

    var notice = $('notice');
    var lines = (s.notices || []).slice();
    if (lines.length) { notice.textContent = lines.join(' '); notice.classList.remove('hidden'); } else { notice.classList.add('hidden'); }

    var box = $('problems');
    clear(box);
    if (s.problems && s.problems.length) {
      var head = document.createElement('strong');
      head.textContent = s.showingLastGood ? 'The spec has problems. Showing the last good build.' : 'The spec has problems, so there is nothing to show yet.';
      box.appendChild(head);
      s.problems.slice(0, 12).forEach(function (p) {
        var row = document.createElement('div'); row.className = 'item';
        row.textContent = [p.code, p.path, p.message].filter(Boolean).join('  ');
        box.appendChild(row);
      });
      if (s.problems.length > 12) { var more = document.createElement('div'); more.className = 'item'; more.textContent = '... and ' + (s.problems.length - 12) + ' more'; box.appendChild(more); }
      box.classList.remove('hidden');
    } else { box.classList.add('hidden'); }

    var key = (s.routes || []).join('|');
    if (key !== lastRoutes) {
      lastRoutes = key;
      clear(routeSel);
      (s.routes || []).forEach(function (r) { var o = document.createElement('option'); o.value = r; o.textContent = r; routeSel.appendChild(o); });
      if ((s.routes || []).indexOf(current) === -1) { current = '/'; }
      routeSel.value = current;
      if (siteUrl) { frame.src = siteUrl + current; }
    }

    if (s.siteUrl && s.siteUrl !== siteUrl) {
      siteUrl = s.siteUrl;
      frame.src = siteUrl + current;
      frame.classList.remove('hidden');
      $('empty').classList.add('hidden');
      $('open').href = siteUrl + current;
      $('open').classList.remove('hidden');
    }
    if (!s.siteUrl) {
      $('empty').textContent = s.state === 'error' ? 'Fix the problems above and save the spec. The preview updates by itself.' : 'Preparing the preview…';
      $('empty').classList.remove('hidden');
      frame.classList.add('hidden');
    }
  }

  routeSel.addEventListener('change', function () { current = routeSel.value; if (siteUrl) { frame.src = siteUrl + current; $('open').href = siteUrl + current; } });
  $('devices').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    Array.prototype.forEach.call($('devices').children, function (c) { c.classList.remove('on'); });
    b.classList.add('on'); frame.style.width = b.getAttribute('data-w');
  });
  $('rebuild').addEventListener('click', function () { fetch('/api/rebuild', { method: 'POST' }); });

  window.addEventListener('message', function (e) {
    var m = e.data; if (!m || m.source !== 'sitespec:canvas') return;
    if (m.type === 'sitespec:canvas:select' && m.payload && m.payload.node) {
      var n = m.payload.node;
      $('foot').textContent = 'Selected: ' + (n.type || 'element') + (n.pageSlug ? ' on the ' + n.pageSlug + ' page' : '') + (n.id ? ' (' + n.id + ')' : '');
    } else if (m.type === 'sitespec:canvas:deselect') {
      $('foot').textContent = 'Click a section in the preview to see what it is.';
    }
    // When this shell is itself embedded (for example inside the Studio), pass the message straight on
    // unchanged, so whoever is hosting the preview can react to clicks in the site too.
    if (window.top !== window) { window.parent.postMessage(m, '*'); }
  });

  fetch('/api/status').then(function (r) { return r.json(); }).then(render);
  var es = new EventSource('/api/events');
  es.onmessage = function (e) { try { render(JSON.parse(e.data)); } catch (err) { console.error('SiteSpec preview could not render a status update', err); } };
})();
</script>
</body>
</html>`;
}
