/* Dan's Depot: the Share button (web/share.js; the same file serves the demo and the site pages). Steve, Dec 7: a Share button in every web demo and site.
   One tap opens the phone's own share sheet (navigator.share). Where there is none (most desktops) the same button copies the link and shows a small
   branded "Link copied" note; if copying fails too, the link is shown in a branded box to copy by hand. Never a browser alert; a cancelled share is not an error.
   It shares the site's root address with ?utm_source=share_<where>&utm_medium=share, so the landing page's preview picture shows in Messages.
   Settings (from window.SITE or window.SF_DEMO): GAME_SLUG, GAME_NAME, APPSTORE_URL (picks the wording), SHARE_TEXT_PRE, SHARE_TEXT_LIVE.
   Events through DemoStack when it is there: share_clicked {from}, share_done {how: native|copy}. Buttons: any element with data-share="<where>" (bind()), or button(where). */
(function (w) {
  'use strict';
  var D = document, C = {}, note = null, timer = 0;
  var ICON = '<svg class="cs-shico" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9v8h12V9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="miter"/><path d="M10 2v10M6 6l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>';
  function cfg() { return w.SF_DEMO || w.SITE || {}; }
  function track(n, p) { try { if (w.DemoStack) w.DemoStack.track(n, p || {}); } catch (e) {} }
  function link(from) { var c = cfg(); return 'https://' + (c.SITE_HOST || ((c.GAME_SLUG || 'game') + '.thecullenstudios.com')) + '/?utm_source=share_' + encodeURIComponent(from) + '&utm_medium=share'; }
  function words() { var c = cfg(); return { title: c.GAME_NAME || 'Game', text: (c.APPSTORE_URL ? c.SHARE_TEXT_LIVE : c.SHARE_TEXT_PRE) || '' }; }
  function ensureStyle() {
    if (D.getElementById('cs-share-style')) return;
    var s = D.createElement('style'); s.id = 'cs-share-style';
    s.textContent = '.cs-shico{flex:none;vertical-align:-3px;margin-right:8px;shape-rendering:geometricPrecision}'
      + '.cs-snote{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99999;max-width:min(92vw,440px);box-sizing:border-box;'
      + 'background:var(--sf-panel,#16130F);color:var(--sf-ink,#F4EBD8);border:var(--sf-bw,3px) solid var(--sf-accent,#FFC21A);border-radius:var(--sf-radius,2px);box-shadow:var(--sf-shadow,4px 4px 0 #E2412E);'
      + 'padding:10px 16px;font:700 15px/1.3 var(--sf-font-t,"Barlow Condensed",system-ui,sans-serif);text-align:center}'
      + '.cs-snote b{font-family:var(--sf-font-d,"Bungee",sans-serif);font-weight:400;text-transform:uppercase;letter-spacing:.04em;color:var(--sf-accent,#FFC21A);font-size:14px}'
      + '.cs-snote input{display:block;width:100%;margin:8px 0;min-height:44px;padding:8px 10px;box-sizing:border-box;font:500 16px/1.2 var(--sf-font-u,"JetBrains Mono",monospace);color:#16130F;background:#F4EBD8;border:var(--sf-bw,3px) solid var(--sf-accent,#FFC21A);border-radius:var(--sf-radius,2px);-webkit-user-select:text;user-select:text}'
      + '.cs-snote button{min-height:44px;padding:8px 18px;font:400 14px var(--sf-font-d,"Bungee",sans-serif);text-transform:uppercase;letter-spacing:.04em;color:var(--sf-accent-ink,#16130F);background:var(--sf-accent,#FFC21A);border:var(--sf-bw,3px) solid var(--sf-accent,#FFC21A);border-radius:var(--sf-radius,2px);cursor:pointer}'
      + '#sf-root[data-skin="1985"] .cs-snote,#sf-root[data-skin="1985"] .cs-snote b,#sf-root[data-skin="1985"] .cs-snote button{font-family:"Press Start 2P",monospace;font-weight:400;font-size:9px;line-height:1.7}';
    D.head.appendChild(s);
  }
  function hide() { clearTimeout(timer); if (note && note.parentNode) note.parentNode.removeChild(note); note = null; }
  function show(html, ms, box) {
    ensureStyle(); hide();
    note = D.createElement('div'); note.className = 'cs-snote'; note.setAttribute('role', 'status'); note.innerHTML = html;
    (D.getElementById('sf-root') || D.body).appendChild(note);
    if (ms) timer = setTimeout(hide, ms);
    return note;
  }
  function manual(url) {   // copying failed too: the link in a box to copy by hand
    var n = show('<b>Copy this link</b><input type="text" readonly aria-label="Link to share"><button type="button">Done</button>', 0);
    var i = n.querySelector('input'); i.value = url; n.querySelector('button').addEventListener('click', hide);
    try { i.focus(); i.select(); i.scrollLeft = 0; } catch (e) {}
  }
  function copy(url) {
    function ok() { show('<b>Link copied</b>', 2600); track('share_done', { how: 'copy' }); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(url).then(ok, function () { manual(url); }); } catch (e) {}
    manual(url); return Promise.resolve();
  }
  function share(from) {
    track('share_clicked', { from: from });
    var u = link(from), x = words(), d = { title: x.title, text: x.text, url: u };
    try {
      if (navigator.share) return navigator.share(d).then(function () { track('share_done', { how: 'native' }); }, function (e) { if (e && e.name === 'AbortError') return; return copy(u); });
    } catch (e) {}
    return copy(u);
  }
  function button(from, cls, label) { var b = D.createElement('button'); b.type = 'button'; b.className = cls || ''; b.setAttribute('data-share', from); b.innerHTML = ICON + '<span>' + (label || 'Share') + '</span>'; return b; }
  function bind() { D.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-share]') : null; if (t) { e.preventDefault(); share(t.getAttribute('data-share')); } }); }
  w.CSShare = { share: share, button: button, bind: bind, icon: ICON, link: link, words: words, hide: hide };
})(window);
