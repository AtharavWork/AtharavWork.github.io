(function () {
  'use strict';
  var app = document.getElementById('app');
  var adminRoot = document.getElementById('admin-root');
  var SAVED = JSON.parse(document.getElementById('site-data').textContent);
  var data = clone(SAVED);
  var DRAFT_KEY = 'ar-portfolio-draft-v1';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var touch = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { u = String(u || '').trim(); return /^(https?:|mailto:)/i.test(u) ? u : ''; }
  function ext(u) { var s = safeUrl(u); return s ? ' href="' + esc(s) + '" target="_blank" rel="noopener noreferrer"' : ''; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isDark(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if (!m) return true;
    var v = parseInt(m[1], 16), r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 150;
  }
  function arr(a) { return Array.isArray(a) ? a : []; }
  function waDigits(p) { return String((p && (p.whatsapp || p.phone)) || '').replace(/\D/g, ''); }
  /* snap markers: one resting point per fraction of a scene's scroll (0 = start, 1 = end) */
  function snaps(fracs, stop) {
    return fracs.map(function (f) {
      f = Math.max(0, Math.min(1, f));
      return '<div class="snap' + (stop ? ' stop' : '') + '" data-f="' + f.toFixed(4) + '" aria-hidden="true" style="top:calc((100% - 100svh) * ' + f.toFixed(4) + ')"></div>';
    }).join('');
  }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  /* ------------------------------------------------------------------ site markup */
  var riderSVG = window.AR_RIDER;

  function chartVis() {
    return '<div class="device"><div class="dhead" style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:600;font-size:14px">Net worth · 50 years</span><span class="mono" style="font-size:10px;color:var(--muted)">Illustrative</span></div>' +
      '<svg viewBox="0 0 320 150" preserveAspectRatio="none" role="img" aria-label="Illustrative chart of two net-worth curves diverging over time" style="width:100%;height:auto;aspect-ratio:320/150">' +
      '<line x1="0" y1="140" x2="320" y2="140" stroke="#2C3036" vector-effect="non-scaling-stroke"></line><line x1="0" y1="90" x2="320" y2="90" stroke="#2C3036" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"></line><line x1="0" y1="40" x2="320" y2="40" stroke="#2C3036" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"></line>' +
      '<path class="draw" d="M0 138 C 60 134, 120 122, 170 102 S 270 40, 320 10" fill="none" stroke="#D4F25A" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>' +
      '<path class="draw" d="M0 138 C 70 130, 130 114, 190 96 S 280 56, 320 40" fill="none" stroke="#7D93FF" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"></path></svg>' +
      '<div class="dlegend" style="display:flex;gap:16px;font-size:12px;color:var(--soft)"><span style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:3px;background:#D4F25A"></span>Abroad</span><span style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:3px;background:#7D93FF"></span>Home</span></div>';
  }

  function projectScene(pr, idx, total, sceneIdx) {
    var chipList = arr(pr.chips).filter(Boolean);
    var vis;
    if (pr.visual === 'chart') {
      vis = chartVis() + (chipList.length ? '<div class="hide-short" style="display:flex;flex-wrap:wrap;gap:6px">' + chipList.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</div>' : '') + '</div>';
    } else {
      var dk = isDark(pr.color), fg = dk ? '#FFFFFF' : '#0B0C0E';
      vis = '<div class="device cover-vis" style="background:' + esc(pr.color || '#1E2BB8') + ';color:' + fg + '">' +
        '<span class="mono" style="font-size:11px">Project ' + pad(idx + 1) + '</span>' +
        '<b class="disp" style="font-size:clamp(34px,5vw,58px);line-height:.95;letter-spacing:-.03em">' + esc(pr.title) + '</b>' +
        (chipList.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px">' + chipList.map(function (c) { return '<span class="chip" style="color:' + fg + ';border-color:' + (dk ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)') + '">' + esc(c) + '</span>'; }).join('') + '</div>' : '<span></span>') +
        '</div>';
    }
    var factList = arr(pr.facts).filter(function (f) { return f && (f.k || f.v); });
    var facts = factList.map(function (f, i) {
      return '<div class="fact" style="--i:' + i + ';display:flex;gap:12px;align-items:baseline"><span class="mono" style="font-size:10px;color:var(--muted);width:64px;flex:none">' + esc(f.k) + '</span><span style="font-size:15px">' + esc(f.v) + '</span></div>';
    }).join('');
    var links = arr(pr.links).filter(function (l) { return l && safeUrl(l.url); }).map(function (l, i) {
      return '<a class="pill-btn' + (i === 0 ? ' solid' : '') + '"' + ext(l.url) + '>' + esc(l.label || 'Open') + ' ↗</a>';
    }).join('');
    var label = (total > 1 ? 'Project ' + pad(idx + 1) + ' of ' + pad(total) + ' · ' : '') + (pr.status || '');
    return '<section class="scene" data-scene="' + sceneIdx + '" data-len="3" data-name="' + esc(total > 1 ? 'Project ' + (idx + 1) : 'Project') + '" aria-label="' + esc(pr.title) + '">' + snaps([1]) +
      '<div class="stage built" style="perspective:1100px"><div class="split"><div class="fit-in">' +
      '<div style="flex:1 1 380px;display:flex;flex-direction:column;gap:14px">' +
      '<span class="eyebrow">' + esc(label) + '</span>' +
      '<h2 class="ptitle">' + esc(pr.title) + '</h2>' +
      (pr.desc ? '<p class="pdesc hide-sm">' + esc(pr.desc) + '</p>' : '') +
      (facts ? '<div class="pfacts" style="display:flex;flex-direction:column;gap:8px">' + facts + '</div>' : '') +
      (links ? '<div class="fact plinks" style="--i:' + factList.length + ';display:flex;flex-wrap:wrap;gap:10px;margin-top:4px">' + links + '</div>' : '') +
      '</div>' +
      '<div style="flex:1 1 320px;max-width:520px;perspective:1000px">' + vis + '</div>' +
      '</div></div></div></section>';
  }

  function panelHTML(pn) {
    var h = '<article class="panel' + (pn.highlight ? ' hl' : '') + (arr(pn.bars).length ? ' bp' : '') + '">';
    if (pn.label) h += '<span class="mono" style="font-size:11px;color:' + (pn.highlight ? '#0B0C0E' : 'var(--muted)') + '">' + esc(pn.label) + '</span>';
    if (pn.title) h += '<b class="disp" style="font-size:' + (pn.highlight ? 'clamp(40px,6vw,60px);line-height:.95;letter-spacing:-.03em' : '24px;line-height:1.18') + '">' + esc(pn.title) + '</b>';
    if (arr(pn.bars).length) h += '<div class="pbars">';
    arr(pn.bars).forEach(function (b, i) {
      var v = Math.max(0, Math.min(100, parseFloat(b.value) || 0));
      h += '<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:10px"><span>' + esc(b.label) + '</span><b>' + v + '%</b></div><div style="height:8px;background:#22252A;border-radius:4px"><div class="fill" style="width:' + v + '%;height:8px;background:' + (i % 2 ? 'var(--blue)' : 'var(--acc)') + ';border-radius:4px"></div></div></div>';
    });
    if (arr(pn.bars).length) h += '</div>';
    if (arr(pn.stats).length) {
      h += '<div style="display:grid;grid-template-columns:repeat(' + Math.min(3, pn.stats.length) + ',minmax(0,1fr));gap:10px">' + pn.stats.map(function (s) {
        return '<div><b class="disp" style="font-size:30px;color:' + (pn.highlight ? '#0B0C0E' : 'var(--acc)') + '">' + esc(s.value) + '</b><div style="font-size:12px;color:' + (pn.highlight ? '#1B1D20' : 'var(--soft)') + '">' + esc(s.label) + '</div></div>';
      }).join('') + '</div>';
    }
    if (pn.body && pn.body.indexOf('\n') >= 0) {
      h += '<ul class="plist">' + pn.body.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
        var m = /^\s*(\d+)[\s.)-]+(.*)$/.exec(l);
        return '<li>' + (m ? '<span class="pn">' + esc(m[1]) + '</span><span>' + esc(m[2]) + '</span>' : '<span>' + esc(l.trim()) + '</span>') + '</li>';
      }).join('') + '</ul>';
    } else if (pn.body) h += '<p>' + esc(pn.body) + '</p>';
    if (safeUrl(pn.linkUrl)) h += '<a class="pill-btn light" style="align-self:flex-start"' + ext(pn.linkUrl) + '>' + esc(pn.linkLabel || 'Open') + ' ↗</a>';
    return h + '</article>';
  }

  function siteHTML(d) {
    var p = d.profile || {};
    var j = arr(d.journey), cs = arr(d.cases), ce = arr(d.certs), pr = arr(d.projects);
    var initials = ((p.first || '').charAt(0) + (p.last || '').charAt(0)).toUpperCase() || 'AR';
    var h = '<div class="grain" aria-hidden="true"></div>';
    if (safeUrl(p.resumeUrl)) {
      h += '<a class="fab"' + ext(p.resumeUrl) + ' aria-label="Open my resume (opens in a new tab)"><span class="fab-in">' +
        (p.resumeTip ? '<span class="fab-tip" aria-hidden="true">' + esc(p.resumeTip) + '</span>' : '') +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:#0B0C0E;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path d="M14 3v5h5"></path><path d="M9 13h6M9 17h4"></path></svg>Resume</span></a>';
    }
    h += '<header class="hud hud-top"><div class="hud-in">' +
      '<a href="#s-intro" style="display:flex;align-items:center;gap:10px;text-decoration:none;min-height:44px" data-jump="0"><span class="mark">' + esc(initials) + '</span><span class="mono hide-sm" style="font-size:11px;color:var(--muted)">' + esc((p.first || '') + ' ' + (p.last || '')) + '</span></a>' +
      '<div class="mono" aria-live="polite" style="font-size:11px;display:flex;gap:10px;align-items:center"><span style="color:var(--acc)"><span id="hud-no">01</span> / <span id="hud-total">07</span></span><span id="hud-name">Intro</span></div>' +
      (p.linkedin ? '<a class="hud-li"' + ext(p.linkedin) + ' aria-label="Open my LinkedIn profile"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="3" y="7" width="18" height="13" rx="2"></rect><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><path d="M3 13h18"></path></svg><span>LinkedIn</span></a>' : '<span></span>') +
      '</div></header>';
    h += '<nav class="hud hud-bot" aria-label="Sections"><div style="height:2px;background:#22252A"><div class="bar"></div></div><div class="dots" id="dots"></div></nav>';
    h += '<main>';
    var si = 0;
    /* intro */
    h += '<section id="s-intro" class="scene" data-scene="' + (si++) + '" data-len="2.2" data-name="Intro" aria-label="Intro">' + snaps([0, 0.9]) + '<div class="stage" style="perspective:900px">' +
      '<div class="floor" aria-hidden="true"><div class="floor-grid"></div></div><div class="orbs p3d" aria-hidden="true"><div class="orb" style="width:min(92vw,820px);height:min(92vw,820px)"></div><div class="orb" style="width:min(70vw,600px);height:min(70vw,600px);border-color:rgba(125,147,255,.35)"></div><div class="orb" style="width:min(46vw,380px);height:min(46vw,380px)"></div></div>' +
      '<div class="hero-copy">' +
      '<div class="rise" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;animation-delay:.1s">' + (p.openTo ? '<span class="mono" style="font-size:11px;background:var(--acc);color:#0B0C0E;padding:6px 10px;border-radius:6px">' + esc(p.openTo) + '</span>' : '') + '<span class="mono" style="font-size:11px;color:var(--acc)">' + esc(p.tagline) + '</span></div>' +
      '<h1 class="hero-name"><span class="rise" style="animation-delay:.2s">' + esc(p.first) + '</span><span class="rise outline" style="animation-delay:.35s">' + esc(p.last) + '</span></h1>' +
      '<p class="rise" style="margin:0;font-size:clamp(17px,2.2vw,24px);line-height:1.45;max-width:600px;color:var(--soft);animation-delay:.5s">' + esc(p.intro) + '</p>' +
      '<div class="rise" style="display:flex;align-items:center;gap:14px;animation-delay:.7s"><span style="width:1px;height:44px;background:#3A3F45;position:relative;overflow:hidden"><span class="cue" style="position:absolute;inset:0;background:var(--acc)"></span></span><span class="mono" style="font-size:11px;color:var(--muted)">Scroll to begin</span></div>' +
      '</div>' +
      '<div class="hero-out"><p class="disp" style="margin:0;font-size:clamp(30px,6vw,80px);font-weight:700;letter-spacing:-.03em;line-height:1.02">' + esc(p.outro1) + '<br><span style="color:var(--acc)">' + esc(p.outro2) + '</span></p></div>' +
      '</div></section>';
    /* journey */
    if (j.length) {
      var n = Math.max(1, j.length - 1);
      var step = Math.min(40, 320 / n);
      var flags = '', hills = '';
      for (var a = -1; a <= j.length; a++) hills += '<div class="onrim" style="--a:' + (a * step + step / 2) + 'deg"><div class="hill" style="transform:scale(' + (1 + (Math.abs(a * 7) % 5) / 10) + ',' + (1 + (Math.abs(a * 3) % 4) / 10) + ')"></div></div>';
      j.forEach(function (it, i) { flags += '<div class="onrim" style="--a:' + (i * step) + 'deg"><div class="flag"><span>' + esc(it.flag || it.title) + '</span><i></i></div></div>'; });
      var cards = j.map(function (it, i) {
        return '<article class="tcard' + (it.highlight ? ' hl' : '') + '" style="--i:' + i + ';--side:' + (i === j.length - 1 && it.highlight ? 0 : (i % 2 ? 1 : -1)) + '">' +
          (it.when ? '<span class="mono" style="font-size:11px;color:' + (it.highlight ? '#0B0C0E' : 'var(--muted)') + '">' + esc(it.when) + '</span>' : '') +
          '<h2>' + esc(it.title) + '</h2>' + (it.role ? '<span class="role">' + esc(it.role) + '</span>' : '') + (it.text ? '<p>' + esc(it.text) + '</p>' : '') + '</article>';
      }).join('');
      h += '<section id="s-journey" class="scene" data-scene="' + (si++) + '" data-len="' + Math.max(3, j.length * 0.75) + '" data-name="Journey" aria-label="Journey" style="--n:' + n + ';--step:' + step + 'deg">' + snaps(range(j.length).map(function (i) { return i / n; }), true) + '<div class="stage" style="perspective:900px">' +
        '<div class="scene-label"><span class="eyebrow">The journey</span></div>' +
        '<div class="globe" aria-hidden="true"><div class="gring"></div><div class="gring" style="inset:18%"></div>' + hills + flags + '</div>' + riderSVG() +
        '<div class="tunnel p3d">' + cards + '</div></div></section>';
    }
    /* projects */
    pr.forEach(function (x, i) { h += projectScene(x, i, pr.length, si++); });
    /* fellowship */
    var f = d.fellowship || {}, pn = arr(d.panels);
    if (pn.length) {
      h += '<section id="s-fellowship" class="scene" data-scene="' + (si++) + '" data-len="' + (1.5 + pn.length * 0.5) + '" data-name="Fellowship" aria-label="Fellowship">' + snaps(range(pn.length).map(function (k) { return pn.length > 1 ? k / (pn.length - 1) : 0; }), true) + '<div class="stage fstage" style="perspective:1400px">' +
        '<div style="padding:0 6vw;display:flex;flex-direction:column;gap:8px"><span class="eyebrow">' + esc(f.eyebrow) + '</span><h2 class="disp" style="margin:0;font-size:clamp(28px,4.4vw,56px);font-weight:800;letter-spacing:-.03em;line-height:1">' + esc(f.title) + ' <span style="color:var(--acc)">' + esc(f.accent) + '</span></h2></div>' +
        '<div class="track p3d" data-track="1">' + pn.map(panelHTML).join('') + '</div></div></section>';
    }
    /* case ring */
    if (cs.length) {
      var cn = cs.length, ang = 360 / Math.max(cn, 1), rk = cn > 2 ? Math.max(0.8, 0.5 / Math.tan(Math.PI / cn) * 1.15) : 0.8;
      var covers = cs.map(function (c, i) {
        var dk = isDark(c.color), fg = dk ? '#FFFFFF' : '#0B0C0E', sub = dk ? 'rgba(255,255,255,.8)' : 'rgba(11,12,14,.8)';
        var dashed = (c.color || '').toLowerCase() === '#15171a';
        var u = safeUrl(c.url);
        return '<a class="cover" data-case="' + i + '"' + (u ? ext(u) : ' href="#s-cases"') + ' aria-label="' + esc((c.type || '') + ': ' + (c.title || '') + (u ? ', open' : '')) + '" style="--i:' + i + ';background:' + esc(c.color || '#15171A') + ';' + (dashed ? 'border:1.5px dashed #4A4F56;' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="ctype" style="background:' + fg + ';color:' + esc(dk ? (c.color || '#15171A') : '#D4F25A') + '">' + esc(c.type) + '</span><span class="mono" style="font-size:10px;color:' + sub + '">' + pad(i + 1) + '</span></div>' +
          '<b style="color:' + fg + '">' + esc(c.title) + '</b><span class="cline" style="color:' + sub + '">' + esc(c.line) + '</span>' +
          '<span class="tap">' + (u ? (touch ? 'Tap to open ↗' : 'Click to open ↗') : 'Coming soon') + '</span></a>';
      }).join('');
      var caps = cs.map(function (c, i) {
        return '<div class="cap" style="--i:' + i + '"><b class="captitle">' + esc(c.capTitle || c.title) + '</b><span class="capdesc">' + esc(c.desc) + '</span><span class="mono captags">' + esc(c.tags) + '</span></div>';
      }).join('');
      h += '<section id="s-cases" class="scene" data-scene="' + (si++) + '" data-len="' + Math.max(3, cn * 0.8) + '" data-name="Case files" aria-label="Case files" style="--n:' + Math.max(1, cn - 1) + ';--ang:' + ang + 'deg">' + snaps(range(cn).map(function (i) { return cn > 1 ? i / (cn - 1) : 0; }), true) + '<div class="stage" style="perspective:1300px">' +
        '<div class="casehead"><span class="eyebrow">Case files</span><span class="mono" style="font-size:10px;color:var(--muted)">Scroll to turn the ring</span></div>' +
        '<div class="ringwrap p3d" style="--rk:' + rk.toFixed(3) + '"><div class="ring p3d">' + covers + '</div></div>' +
        '<div class="casecaps"><div class="mono" style="font-size:11px;color:var(--muted)">Case <span id="case-no" style="color:var(--acc)">01</span> / ' + pad(cn) + '</div><div class="capbox">' + caps + '</div>' +
        '<span class="mono casehint" style="font-size:10px;color:var(--acc)"><span class="hov">Click any card to open it ↗</span><span class="tch">The front card is ready · tap it to open ↗</span></span></div>' +
        '</div></section>';
    }
    /* certs */
    if (ce.length) {
      var groups = {};
      ce.forEach(function (c) { var g = c.group || 'Other'; groups[g] = (groups[g] || 0) + 1; });
      var gsum = Object.keys(groups).map(function (k) { return k + ' ' + groups[k]; }).join(' · ');
      var ci = Math.min(0.1, 0.9 / ce.length);
      h += '<section id="s-certs" class="scene" data-scene="' + (si++) + '" data-len="3" data-name="Certifications" aria-label="Certifications">' + snaps([0.85]) + '<div class="stage cstage" style="perspective:1100px">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:8px"><div style="display:flex;flex-direction:column;gap:6px"><span class="eyebrow">Certifications</span><h2 class="disp" style="margin:0;font-size:clamp(28px,4.4vw,52px);font-weight:800;letter-spacing:-.03em">' + esc(d.certsTitle || 'Certifications') + '</h2></div><span class="mono" style="font-size:11px;color:var(--muted)">' + esc(gsum) + '</span></div>' +
        '<div class="certgrid p3d">' + ce.map(function (c, i) {
          var u = safeUrl(c.url), tag = u ? 'a' : 'div';
          return '<' + tag + (u ? ext(u) : '') + ' class="cert" style="--i:' + i + ';--ci:' + ci + ';text-decoration:none"><span class="mono" style="font-size:9px;color:var(--muted)">' + esc([c.issuer, c.date].filter(Boolean).join(' · ')) + '</span><b>' + esc(c.name) + (u ? ' ↗' : '') + '</b></' + tag + '>';
        }).join('') + '</div></div></section>';
    }
    /* contact */
    var ct = d.contact || {};
    h += '<section id="s-contact" class="scene" data-scene="' + (si++) + '" data-len="2" data-name="Contact" aria-label="Contact">' + snaps([1]) + '<div class="stage" style="perspective:800px;display:flex;flex-direction:column;justify-content:center;padding:68px 6vw 84px;gap:16px"><div class="fit-in" style="flex-direction:column;flex-wrap:nowrap;align-items:flex-start;justify-content:center;gap:16px;transform-origin:0 50%">' +
      '<span class="eyebrow">' + esc(ct.eyebrow) + '</span>' +
      '<h2 class="disp" style="margin:0;font-size:clamp(34px,9vw,128px);line-height:.92;font-weight:800;letter-spacing:-.045em"><span class="flip" style="--i:0">' + esc(ct.line1) + '</span><span class="flip" style="--i:1;color:var(--acc)">' + esc(ct.line2) + '</span><span class="flip" style="--i:2">' + esc(ct.line3) + '</span></h2>' +
      (p.phone ? '<div class="flip phone" style="--i:3"><div class="phone-line"><span class="phone-label">Call / WhatsApp</span><span class="phone-num">' + esc(p.phone) + '</span></div>' +
        '<div class="phone-actions"><button type="button" class="pill-btn" data-copy="' + esc(p.phone) + '" style="background:transparent;cursor:pointer;font-family:inherit">Copy number</button>' +
        (waDigits(p) ? '<a class="pill-btn wa-btn"' + ext('https://wa.me/' + waDigits(p)) + '>WhatsApp ↗</a>' : '') + '</div></div>' : '') +
      '<div class="flip" style="--i:4;display:flex;flex-wrap:wrap;gap:10px;align-items:center">' +
      (waDigits(p) ? '<button type="button" class="pill-btn solid" data-callback="1" style="cursor:pointer;font-family:inherit">Request a call back</button>' : '') +
      (p.linkedin ? '<a class="pill-btn li-btn"' + ext(p.linkedin) + '><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="3" y="7" width="18" height="13" rx="2"></rect><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><path d="M3 13h18"></path></svg>LinkedIn ↗</a>' : '') +
      (p.email ? '<a class="pill-btn" data-copy="' + esc(p.email) + '" data-copy-msg="Email copied · opening Gmail"' + ext('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(p.email) + '&su=' + encodeURIComponent('Saw your portfolio') + '&body=' + encodeURIComponent('Hi ' + (p.first || '') + ',\n\n')) + '><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;margin-right:8px"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path></svg>Email me ↗</a><button type="button" class="pill-btn hide-sm" data-copy="' + esc(p.email) + '" style="background:transparent;cursor:pointer;font-family:inherit">' + esc(p.email) + ' · copy</button>' : '') +
      (safeUrl(p.resumeUrl) ? '<a class="pill-btn hide-sm"' + ext(p.resumeUrl) + '>Resume ↗</a>' : '') +
      '</div><p class="mono flip" style="--i:5;margin:0;font-size:11px;color:var(--muted)">© ' + new Date().getFullYear() + ' ' + esc((p.first || '') + ' ' + (p.last || '')) + ' · ' + esc(p.location) + '</p></div></div></section>';
    h += '</main>';
    return h;
  }

  /* ------------------------------------------------------------------ scroll engine */
  var scenes = [], cur = [], activeScene = -1, activeCase = -1;
  var resizeTimer = 0;
  var tops = [], heights = [], snapPts = [], maxScroll = 0, lastFrame = 0;
  function measure() {
    scenes = Array.prototype.slice.call(app.querySelectorAll('[data-scene]'));
    scenes.forEach(function (el) {
      el.style.setProperty('--len', reduce ? '1.6' : (el.getAttribute('data-len') || '1'));
      var tr = el.querySelector('[data-track]');
      if (tr) el.style.setProperty('--shift', Math.max(0, tr.scrollWidth - el.clientWidth + 24) + 'px');
    });
    Array.prototype.forEach.call(app.querySelectorAll('.fit-in'), function (f) { f.style.setProperty('--fit', '1'); });
    Array.prototype.forEach.call(app.querySelectorAll('.fit-in'), function (f) {
      var box = f.parentElement, cs = getComputedStyle(box);
      var avail = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), need = f.offsetHeight;
      /* phone project layout: text keeps its size, the chart flexes into what's left. Only shrink if even a small chart can't fit.
         (offsetHeight ignores the 3D tilt, which scrollHeight wrongly counted as overflow) */
      var fcs = getComputedStyle(f);
      if (fcs.flexDirection === 'column' && box.classList.contains('split')) {
        var kids = Array.prototype.slice.call(f.children), gap = parseFloat(fcs.rowGap) || 0;
        need = kids.slice(0, -1).reduce(function (sum, k) { return sum + k.offsetHeight; }, 0) + 150 + gap * (kids.length - 1);
      }
      f.style.setProperty('--fit', need > avail && need > 0 && avail > 0 ? Math.max(0.62, avail / need).toFixed(3) : '1');
    });
    /* all layout reads happen here, once */
    var y = window.scrollY, vh = window.innerHeight;
    tops = scenes.map(function (el) { return el.getBoundingClientRect().top + y; });
    heights = scenes.map(function (el) { return el.offsetHeight; });
    maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    snapPts = [];
    Array.prototype.forEach.call(app.querySelectorAll('.snap'), function (m) {
      var sc = m.closest('[data-scene]'), i = scenes.indexOf(sc); if (i < 0) return;
      snapPts.push(tops[i] + parseFloat(m.getAttribute('data-f') || '0') * Math.max(0, heights[i] - vh));
    });
    snapPts.sort(function (p1, p2) { return p1 - p2; });
    var dots = document.getElementById('dots');
    if (dots) {
      dots.innerHTML = scenes.map(function (el, i) { return '<button type="button" class="dot" data-jump="' + i + '" aria-label="Go to ' + esc(el.getAttribute('data-name')) + '"><span></span></button>'; }).join('');
    }
    var tot = document.getElementById('hud-total'); if (tot) tot.textContent = pad(scenes.length);
    activeScene = -1; activeCase = -1;
    kick();
  }
  /* the loop only runs while something is moving, then sleeps until the next scroll */
  var running = false, idle = 0;
  function kick() { idle = 0; if (!running) { running = true; lastFrame = 0; requestAnimationFrame(tick); } }
  function tick(now) {
    var vh = window.innerHeight, y = window.scrollY, act = 0, moving = false;
    var dt = lastFrame ? Math.min(50, now - lastFrame) : 16; lastFrame = now;
    var alpha = 1 - Math.exp(-dt / 95);   /* same feel at 60Hz and 120Hz */
    for (var i = 0; i < scenes.length; i++) {
      var top = tops[i] - y, total = heights[i] - vh;
      var t = total > 0 ? Math.min(1, Math.max(0, -top / total)) : 0;
      var far = top + heights[i] < -vh * 0.5 || top > vh * 1.5;
      var c = cur[i]; if (c == null) c = t;
      c = far || reduce ? t : c + (t - c) * alpha;
      if (Math.abs(t - c) < 0.0005) c = t; else moving = true;
      if (c !== cur[i]) { cur[i] = c; scenes[i].style.setProperty('--p', c.toFixed(4)); }
      if (top <= vh * 0.45) act = i;
    }
    document.documentElement.style.setProperty('--g', maxScroll > 0 ? (y / maxScroll).toFixed(4) : '0');
    if (act !== activeScene && scenes[act]) {
      activeScene = act;
      var no = document.getElementById('hud-no'), nm = document.getElementById('hud-name');
      if (no) no.textContent = pad(act + 1);
      if (nm) nm.textContent = scenes[act].getAttribute('data-name');
      Array.prototype.forEach.call(document.querySelectorAll('#dots .dot'), function (b2, k) { b2.classList.toggle('on', k === act); if (k === act) b2.setAttribute('aria-current', 'step'); else b2.removeAttribute('aria-current'); });
    }
    var ring = document.getElementById('s-cases');
    if (ring) {
      var idx = scenes.indexOf(ring), n = arr(data.cases).length;
      var ac = Math.max(0, Math.min(n - 1, Math.round((cur[idx] || 0) * Math.max(1, n - 1))));
      if (ac !== activeCase) {
        activeCase = ac;
        var cn = document.getElementById('case-no'); if (cn) cn.textContent = pad(ac + 1);
        Array.prototype.forEach.call(ring.querySelectorAll('.cover'), function (cv, k) { cv.classList.toggle('front', touch && k === ac); });
      }
    }
    if (moving || anim) idle = 0; else idle++;
    if (idle > 12) { running = false; return; }
    requestAnimationFrame(tick);
  }
  window.addEventListener('scroll', kick, { passive: true });
  function jumpTo(i, frac) {
    var el = scenes[i]; if (!el) return;
    var total = heights[i] - window.innerHeight;
    var top = tops[i] + Math.max(0, total) * (frac || 0);
    animateTo(top);
  }

  /* gentle snapping: when the reader stops scrolling, glide (slowly, eased) to the nearest resting point */
  var anim = null, snapTimer = 0, lastY = window.scrollY, dir = 0, touching = false, programmatic = false;
  function ease(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
  function cancelAnim() { if (anim) { cancelAnimationFrame(anim.raf); anim = null; } programmatic = false; lastY = window.scrollY; }
  function animateTo(y, durOverride) {
    cancelAnim();
    y = Math.max(0, Math.min(maxScroll, y));
    var start = window.scrollY, dist = y - start;
    if (Math.abs(dist) < 2) return;
    var dur = reduce ? 0 : (durOverride || Math.max(850, Math.min(1500, 700 + Math.abs(dist) / Math.max(1, window.innerHeight) * 500)));
    var t0 = performance.now();
    programmatic = true;
    anim = { raf: 0, target: y };
    function step(now) {
      var k = dur ? Math.min(1, (now - t0) / dur) : 1;
      window.scrollTo(0, Math.round(start + dist * ease(k)));
      kick();
      if (k < 1) { anim.raf = requestAnimationFrame(step); }
      else { anim = null; lastY = window.scrollY; stepDoneAt = performance.now(); setTimeout(function () { programmatic = false; }, 60); }
    }
    anim.raf = requestAnimationFrame(step);
  }
  function snapPoints() { return snapPts; }
  function settle() {
    if (touching || anim || ed.open) return;
    var y = window.scrollY, vh = window.innerHeight, best = null, bw = Infinity;
    snapPoints().forEach(function (p) {
      var d = p - y;
      var w = (dir !== 0 && d * dir < -4) ? Math.abs(d) * 1.8 : Math.abs(d); /* favour the direction they were heading */
      if (w < bw) { bw = w; best = p; }
    });
    if (best == null || Math.abs(best - y) < 3 || Math.abs(best - y) > vh * 0.95) return;
    animateTo(best, dir < 0 ? 600 : null);
  }

  /* ONE STEP PER GESTURE going down: however hard someone flicks, the page moves to the very next
     card/panel/scene and plays it through. Going up stays free and quick.
     First visit: slower, deliberate steps. Once someone has reached the end before: quicker steps. */
  var SEEN_KEY = 'ar-portfolio-seen-v1', returning = false;
  try { returning = localStorage.getItem(SEEN_KEY) === '1'; } catch (e) {}
  var stepDoneAt = 0, wheelQuietTimer = 0, wheelLocked = false, gesture = null;
  function nextPoint() {
    var y = window.scrollY, pts = snapPoints();
    for (var i = 0; i < pts.length; i++) if (pts[i] > y + 6) return pts[i];
    return null;
  }
  function stepDown() {
    if (anim || ed.open) return true;                 /* mid-step: swallow the gesture, finish the current card first */
    var p = nextPoint(); if (p == null) return false; /* past the last resting point: let the page scroll normally */
    var dist = p - window.scrollY;
    var screens = dist / Math.max(1, window.innerHeight);
    var dur = returning ? Math.max(750, Math.min(1100, 600 + screens * 380)) : Math.max(950, Math.min(1400, 780 + screens * 480));
    animateTo(p, dur);
    return true;
  }
  function markSeen() {
    if (returning) return;
    if (window.scrollY >= maxScroll - 8) { try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) {} }
  }
  function inEditor(t) { return !!(t && t.closest && t.closest('.ed, .modal')); }

  /* touch (phones) */
  window.addEventListener('touchstart', function (e) {
    if (inEditor(e.target) || e.touches.length > 1) { gesture = null; return; }
    touching = true;
    gesture = { y: e.touches[0].clientY, x: e.touches[0].clientX, mode: null };
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (!gesture || ed.open) return;
    var dy = gesture.y - e.touches[0].clientY, dx = gesture.x - e.touches[0].clientX;
    if (!gesture.mode) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      gesture.mode = (dy > 0 && Math.abs(dy) >= Math.abs(dx) && nextPoint() != null) ? 'step' : 'free';
      if (gesture.mode === 'free' && anim && dy < 0) cancelAnim();   /* scrolling back up interrupts a step */
    }
    if (gesture.mode === 'step' && e.cancelable) e.preventDefault();
  }, { passive: false });
  window.addEventListener('touchend', function () {
    touching = false;
    if (gesture && gesture.mode === 'step') { stepDown(); gesture = null; return; }
    gesture = null;
    clearTimeout(snapTimer); snapTimer = setTimeout(settle, 220);
  }, { passive: true });

  /* wheel / trackpad: same rule; a trackpad's long inertia counts as one gesture */
  window.addEventListener('wheel', function (e) {
    if (inEditor(e.target) || ed.open || e.ctrlKey) return;
    if (e.deltaY > 0) {
      if (nextPoint() == null) return;
      e.preventDefault();
      clearTimeout(wheelQuietTimer);
      wheelQuietTimer = setTimeout(function () { wheelLocked = false; }, 180);
      if (!wheelLocked && !anim) { wheelLocked = true; stepDown(); }
    } else if (e.deltaY < 0 && anim) { cancelAnim(); }
  }, { passive: false });

  /* keyboard */
  window.addEventListener('keydown', function (e) {
    if (ed.open || inEditor(e.target) || /input|textarea|select/i.test((e.target && e.target.tagName) || '')) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) { if (stepDown()) e.preventDefault(); }
    else if (anim) cancelAnim();
  });
  window.addEventListener('mousedown', function () { if (anim) cancelAnim(); }, { passive: true });

  window.addEventListener('scroll', function () {
    markSeen();
    if (programmatic) return;
    var y = window.scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
    clearTimeout(snapTimer); snapTimer = setTimeout(settle, 160);
  }, { passive: true });
  app.addEventListener('click', function (e) {
    var j = e.target.closest('[data-jump]');
    if (j) { e.preventDefault(); jumpTo(parseInt(j.getAttribute('data-jump'), 10) || 0); return; }
    var cp = e.target.closest('[data-copy]');
    if (cp) {
      var txt = cp.getAttribute('data-copy');
      var msg = cp.getAttribute('data-copy-msg') || ('Copied: ' + txt);
      try { navigator.clipboard.writeText(txt).then(function () { toast(msg); }, function () { toast(txt); }); } catch (err) { toast(txt); }
      return;
    }
    if (e.target.closest('[data-callback]')) { openCallback(); return; }
    var cv = e.target.closest('.cover');
    if (cv) {
      var k = parseInt(cv.getAttribute('data-case'), 10), n = arr(data.cases).length;
      if ((touch && k !== activeCase) || cv.getAttribute('href') === '#s-cases') {
        e.preventDefault();
        jumpTo(scenes.indexOf(document.getElementById('s-cases')), n > 1 ? k / (n - 1) : 0);
      }
    }
  });
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(measure, 150); });

  /* call-back request: the visitor fills a short form, then sends it to Atharav's WhatsApp themselves */
  function cbText() {
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var lines = ['Hi ' + ((data.profile || {}).first || '') + ', I saw your portfolio and would like a call back.'];
    if (g('cb-name')) lines.push('Name: ' + g('cb-name'));
    if (g('cb-company')) lines.push('Company / role: ' + g('cb-company'));
    if (g('cb-contact')) lines.push('Reach me at: ' + g('cb-contact'));
    if (g('cb-time')) lines.push('Best time: ' + g('cb-time'));
    if (g('cb-msg')) lines.push('About: ' + g('cb-msg'));
    return lines.join('\n');
  }
  function syncCallback() {
    var a = document.getElementById('cb-send'), ok = !!(document.getElementById('cb-name').value.trim() && document.getElementById('cb-contact').value.trim());
    a.href = 'https://wa.me/' + waDigits(data.profile) + '?text=' + encodeURIComponent(cbText());
    a.setAttribute('aria-disabled', ok ? 'false' : 'true');
    a.style.opacity = ok ? '1' : '.45';
    a.style.pointerEvents = ok ? 'auto' : 'none';
  }
  function openCallback() {
    var m = document.getElementById('cb-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'cb-modal'; m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'cb-title');
      m.innerHTML = '<form class="modal-card" novalidate>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b id="cb-title" class="disp" style="font-size:22px">Request a call back</b><button type="button" class="pill-btn" data-cb-close style="background:transparent;cursor:pointer;min-height:40px">Close</button></div>' +
        '<p style="margin:0;color:var(--soft);font-size:14px;line-height:1.5">Leave your details and they’ll open in WhatsApp, ready to send to me. Nothing is stored on this page.</p>' +
        '<label for="cb-name">Your name</label><input id="cb-name" type="text" autocomplete="name" required>' +
        '<label for="cb-contact">Your phone or email</label><input id="cb-contact" type="text" autocomplete="tel" required>' +
        '<a id="cb-send" class="pill-btn wa-btn" target="_blank" rel="noopener noreferrer" style="justify-content:center;min-height:48px" href="#">Send on WhatsApp ↗</a>' +
        '<small style="color:var(--muted);font-size:12px">Add your name and a phone or email to send.</small></form>';
      document.body.appendChild(m);
      m.addEventListener('input', syncCallback);
      m.addEventListener('submit', function (ev) { ev.preventDefault(); });
      m.addEventListener('click', function (ev) {
        if (ev.target === m || ev.target.closest('[data-cb-close]')) { m.hidden = true; return; }
        if (ev.target.closest('#cb-send')) setTimeout(function () { m.hidden = true; toast('Opening WhatsApp…'); }, 50);
      });
      m.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') m.hidden = true; });
    }
    m.hidden = false; syncCallback();
    var f = document.getElementById('cb-name'); if (f) f.focus();
  }

  function render() {
    app.innerHTML = siteHTML(data);
    cur = [];
    measure();
  }

  var toastTimer = 0;
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  /* ------------------------------------------------------------------ editor */
  var SECTIONS = window.AR_SECTIONS;

  var ed = { open: false, tab: 'profile', busy: false, err: '', confirm: null, openItem: null };
  function isDirty() { return JSON.stringify(data) !== JSON.stringify(SAVED); }
  function saveDraft() { try { if (isDirty()) localStorage.setItem(DRAFT_KEY, JSON.stringify({ data: data })); else localStorage.removeItem(DRAFT_KEY); } catch (e) {} }
  function loadDraft() { try { var r = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); return r && r.data ? r.data : null; } catch (e) { return null; } }

  function linesToText(v, spec) {
    var cols = spec.split(':')[1];
    if (!cols) return arr(v).join('\n');
    var cs = cols.split(',');
    return arr(v).map(function (row) { return cs.map(function (c) { return row[c] == null ? '' : row[c]; }).join(' | '); }).join('\n');
  }
  function textToLines(t, spec) {
    var cols = spec.split(':')[1];
    var rows = String(t).split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!cols) return rows;
    var cs = cols.split(',');
    return rows.map(function (s) {
      var i = s.indexOf('|'); var a = i < 0 ? s : s.slice(0, i).trim(), b = i < 0 ? '' : s.slice(i + 1).trim();
      var o = {}; o[cs[0]] = a; o[cs[1]] = (cs[1] === 'value' && cs[0] === 'label') ? (parseFloat(b) || 0) : b; return o;
    });
  }

  function fieldHTML(path, f, val) {
    var id = 'f-' + path.replace(/\./g, '-'), type = f[2] || 'text', help = f[3] ? '<small>' + esc(f[3]) + '</small>' : '';
    if (type === 'bool') return '<label class="ed-check"><input type="checkbox" id="' + id + '" data-path="' + path + '" data-type="bool"' + (val ? ' checked' : '') + '>' + esc(f[1]) + '</label>';
    var input;
    if (type === 'textarea') input = '<textarea id="' + id + '" data-path="' + path + '">' + esc(val) + '</textarea>';
    else if (type.indexOf('lines') === 0) input = '<textarea id="' + id + '" data-path="' + path + '" data-type="' + type + '" spellcheck="false">' + esc(linesToText(val, type)) + '</textarea>';
    else if (type.indexOf('select:') === 0) input = '<select id="' + id + '" data-path="' + path + '">' + type.slice(7).split(',').map(function (o) { var kv = o.split('='); return '<option value="' + esc(kv[0]) + '"' + (kv[0] === val ? ' selected' : '') + '>' + esc(kv[1]) + '</option>'; }).join('') + '</select>';
    else if (type === 'color') input = '<div class="ed-row"><input type="color" id="' + id + '" data-path="' + path + '" value="' + esc(/^#[0-9a-f]{6}$/i.test(val || '') ? val : '#5B2BD9') + '"><span style="font-size:12px;color:var(--muted)">Text colour adjusts automatically.</span></div>';
    else input = '<input type="' + (type === 'url' ? 'url' : 'text') + '" id="' + id + '" data-path="' + path + '" value="' + esc(val) + '"' + (type === 'url' ? ' placeholder="https://…" inputmode="url"' : '') + '>';
    return '<div class="ed-field"><label for="' + id + '">' + esc(f[1]) + '</label>' + input + help + '</div>';
  }

  function listHTML(sec) {
    var list = arr(data[sec.key]);
    var h = '';
    list.forEach(function (it, i) {
      var key = sec.key + ':' + i, isOpen = ed.openItem === key, confirming = ed.confirm === key;
      h += '<details class="ed-item"' + (isOpen ? ' open' : '') + ' data-item="' + key + '"><summary><span class="num">' + pad(i + 1) + '</span><span class="sum">' + esc(it[sec.sumKey] || it.label || '(untitled)') + '</span></summary><div class="ed-item-body">' +
        sec.fields.map(function (f) { return fieldHTML(sec.key + '.' + i + '.' + f[0], f, it[f[0]]); }).join('') +
        '<div class="ed-tools">' +
        '<button type="button" class="ebtn" data-act="up" data-sec="' + sec.key + '" data-i="' + i + '"' + (i === 0 ? ' disabled' : '') + '>Move up</button>' +
        '<button type="button" class="ebtn" data-act="down" data-sec="' + sec.key + '" data-i="' + i + '"' + (i === list.length - 1 ? ' disabled' : '') + '>Move down</button>' +
        '<button type="button" class="ebtn" data-act="dup" data-sec="' + sec.key + '" data-i="' + i + '">Duplicate</button>' +
        (confirming ? '<button type="button" class="ebtn danger" data-act="del-yes" data-sec="' + sec.key + '" data-i="' + i + '">Yes, delete</button><button type="button" class="ebtn" data-act="del-no">Keep it</button>'
          : '<button type="button" class="ebtn danger" data-act="del" data-sec="' + sec.key + '" data-i="' + i + '">Delete</button>') +
        '</div></div></details>';
    });
    h += '<button type="button" class="ebtn add" data-act="add" data-sec="' + sec.key + '">+ Add a ' + esc(sec.noun) + '</button>';
    return h;
  }

  function sectionBody(sec) {
    var h = sec.help ? '<div class="ed-help">' + sec.help + '</div>' : '';
    if (sec.kind === 'object') {
      var o = data[sec.key] || {};
      h += sec.fields.map(function (f) { return fieldHTML(sec.key + '.' + f[0], f, o[f[0]]); }).join('');
      if (sec.then) {
        var sub = SECTIONS.filter(function (s) { return s.key === sec.then; })[0];
        h += '<div class="ed-sub">' + esc(sub.label) + '</div>' + listHTML(sub);
      }
    } else {
      if (sec.extra) h += sec.extra.map(function (f) { return fieldHTML(f[0], f, data[f[0]]); }).join('');
      h += listHTML(sec);
    }
    return h;
  }

  function statusText() {
    if (ed.busy) return ['Publishing…', ''];
    if (ed.err) return [ed.err, 'err'];
    if (isDirty()) return ['Unpublished changes · visitors still see the last published version', 'dirty'];
    return ['Everything is published', ''];
  }

  function renderEditor(keepScroll) {
    var pill = document.getElementById('edit-pill');
    if (pill) { pill.hidden = ed.open; var bd = pill.querySelector('.badge'); if (bd) bd.hidden = !isDirty(); }
    if (!ed.open) { adminRoot.innerHTML = ''; return; }
    var prev = 0, body = adminRoot.querySelector('.ed-body'); if (body && keepScroll) prev = body.scrollTop;
    var st = statusText();
    var tabs = SECTIONS.filter(function (s) { return !s.hidden; }).map(function (s) {
      return '<button type="button" class="ed-tab" role="tab" data-tab="' + s.key + '" aria-selected="' + (s.key === ed.tab) + '">' + esc(s.label) + '</button>';
    }).join('');
    var sec = SECTIONS.filter(function (s) { return s.key === ed.tab; })[0];
    adminRoot.innerHTML = '<div class="ed" role="dialog" aria-label="Site editor">' +
      '<div class="ed-head"><div class="ed-row"><h2 class="ed-title">Site editor</h2>' +
      '<button type="button" class="ebtn" data-act="discard"' + (isDirty() && !ed.busy ? '' : ' disabled') + '>Discard changes</button>' +
      '<button type="button" class="ebtn primary" data-act="publish"' + (isDirty() && !ed.busy ? '' : ' disabled') + '>Publish</button>' +
      '<button type="button" class="ebtn" data-act="close" aria-label="Close editor">Close</button></div>' +
      '<div class="ed-status ' + st[1] + '" role="status">' + esc(st[0]) + '</div>' +
      '<div class="ed-tabs" role="tablist">' + tabs + '</div></div>' +
      '<div class="ed-body">' + sectionBody(sec) +
      '<div class="ed-help" style="margin-top:8px">Changes show on the site behind this panel as you type. Nobody else sees them until you press <b>Publish</b>. If you close the panel, unpublished changes stay saved in this browser. The live site updates about a minute after you publish.</div>' +
      '<button type="button" class="ebtn" data-act="key" style="margin-top:12px">Change key</button>' +
      '</div></div>';
    if (keepScroll) { var nb = adminRoot.querySelector('.ed-body'); if (nb) nb.scrollTop = prev; }
  }

  function setPath(path, value) {
    var parts = path.split('.'), o = data;
    for (var i = 0; i < parts.length - 1; i++) { var k = /^\d+$/.test(parts[i]) ? +parts[i] : parts[i]; if (o[k] == null) o[k] = {}; o = o[k]; }
    o[parts[parts.length - 1]] = value;
  }

  var rerenderTimer = 0;
  function changed() {
    saveDraft();
    clearTimeout(rerenderTimer);
    rerenderTimer = setTimeout(render, 260);
    var stEl = adminRoot.querySelector('.ed-status'), st = statusText();
    if (stEl) { stEl.textContent = st[0]; stEl.className = 'ed-status ' + st[1]; }
    Array.prototype.forEach.call(adminRoot.querySelectorAll('[data-act="publish"],[data-act="discard"]'), function (b) { b.disabled = !isDirty() || ed.busy; });
    var pill = document.getElementById('edit-pill'); if (pill) { var bd = pill.querySelector('.badge'); if (bd) bd.hidden = !isDirty(); }
  }

  function onField(t) {
    var path = t.getAttribute('data-path'); if (!path) return;
    var type = t.getAttribute('data-type') || '';
    var v = type === 'bool' ? t.checked : (type.indexOf('lines') === 0 ? textToLines(t.value, type) : t.value);
    setPath(path, v);
    ed.err = '';
    var item = t.closest('[data-item]');
    if (item) {
      var sk = item.getAttribute('data-item').split(':')[0], sec = SECTIONS.filter(function (s) { return s.key === sk; })[0], sum = item.querySelector('.sum');
      if (sum && sec && path.split('.').pop() === sec.sumKey) sum.textContent = t.value || '(untitled)';
    }
    changed();
  }
  adminRoot.addEventListener('input', function (e) { onField(e.target); });
  adminRoot.addEventListener('change', function (e) { if (e.target.type === 'checkbox' || e.target.tagName === 'SELECT') onField(e.target); });
  adminRoot.addEventListener('toggle', function (e) {
    var d = e.target; if (!d.matches || !d.matches('details[data-item]')) return;
    if (d.open) ed.openItem = d.getAttribute('data-item'); else if (ed.openItem === d.getAttribute('data-item')) ed.openItem = null;
  }, true);
  adminRoot.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-tab]');
    if (tab) { ed.tab = tab.getAttribute('data-tab'); ed.confirm = null; ed.openItem = null; renderEditor(false); return; }
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    var act = b.getAttribute('data-act'), key = b.getAttribute('data-sec'), i = parseInt(b.getAttribute('data-i'), 10);
    var sec = key && SECTIONS.filter(function (s) { return s.key === key; })[0];
    var list = key ? (data[key] = arr(data[key])) : null;
    if (act === 'close') { ed.open = false; ed.confirm = null; renderEditor(); return; }
    if (act === 'discard') {
      if (ed.confirm !== 'discard') { ed.confirm = 'discard'; b.textContent = 'Click again to discard'; return; }
      data = clone(SAVED); ed.confirm = null; ed.err = ''; saveDraft(); render(); renderEditor(true); toast('Changes discarded'); return;
    }
    if (act === 'publish') { publish(); return; }
    if (act === 'key') { try { localStorage.removeItem(KEY); } catch (x) {} renderKey(''); return; }
    if (act === 'add') { list.push(clone(sec.blank)); ed.openItem = key + ':' + (list.length - 1); }
    else if (act === 'up' && i > 0) { list.splice(i - 1, 0, list.splice(i, 1)[0]); ed.openItem = key + ':' + (i - 1); }
    else if (act === 'down' && i < list.length - 1) { list.splice(i + 1, 0, list.splice(i, 1)[0]); ed.openItem = key + ':' + (i + 1); }
    else if (act === 'dup') { list.splice(i + 1, 0, clone(list[i])); ed.openItem = key + ':' + (i + 1); }
    else if (act === 'del') { ed.confirm = key + ':' + i; renderEditor(true); return; }
    else if (act === 'del-no') { ed.confirm = null; renderEditor(true); return; }
    else if (act === 'del-yes') { list.splice(i, 1); ed.openItem = null; toast('Deleted. Press Publish to make it live.'); }
    ed.confirm = null;
    changed(); render(); renderEditor(true);
  });

  /* ---- publishing: saves the content block of index.html in the GitHub repository.
     The key is a GitHub fine-grained token limited to this one repository. It stays in this browser. */
  var REPO = 'AtharavWork/AtharavWork.github.io', KEY = 'ar-github-key';
  var API = 'https://api.github.com/repos/' + REPO + '/contents/index.html';
  var BLOCK = /(<script type="application\/json" id="site-data">\n)([\s\S]*?)(\n<\/script>)/;
  function getKey() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function gh(method, body) {
    return fetch(API + (method === 'GET' ? '?ref=main&t=' + Date.now() : ''), {
      method: method, cache: 'no-store', body: body ? JSON.stringify(body) : undefined,
      headers: { Authorization: 'Bearer ' + getKey(), Accept: 'application/vnd.github+json' }
    }).then(function (r) { if (!r.ok) throw { code: r.status }; return r.json(); }, function () { throw { code: 'offline' }; });
  }
  function fromB64(b) { return new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), function (c) { return c.charCodeAt(0); })); }
  function toB64(t) { var u = new TextEncoder().encode(t), o = ''; for (var i = 0; i < u.length; i++) o += String.fromCharCode(u[i]); return btoa(o); }
  function readLive() {
    return gh('GET').then(function (f) {
      var html = fromB64(f.content), m = BLOCK.exec(html);
      if (!m) throw { code: 'format' };
      return { sha: f.sha, html: html, data: JSON.parse(m[2]) };
    });
  }
  function explain(err) {
    var c = err && err.code;
    if (c === 401) return 'Your GitHub key has expired or is wrong. Press “Change key” and paste a new one.';
    if (c === 403 || c === 404) return 'This key can’t save the site. It needs access to the AtharavWork.github.io repository with Contents set to Read and write.';
    if (c === 409 || c === 422 || c === 'conflict') return 'The site was changed somewhere else after you opened this editor. Your changes are kept here: reload the page, open the editor and check them before publishing.';
    if (c === 'offline') return 'Couldn’t reach GitHub. Your changes are still here; check your internet and try again.';
    return 'Publishing failed (' + (c || 'unknown error') + '). Your changes are still here; try again in a moment.';
  }
  function publish() {
    if (ed.busy) return;
    ed.busy = true; ed.err = ''; renderEditor(true);
    var sent = clone(data);
    readLive().then(function (live) {
      if (JSON.stringify(live.data) !== JSON.stringify(SAVED)) throw { code: 'conflict' };
      var json = JSON.stringify(sent, null, 1).replace(/</g, '\\u003c');
      var html = live.html.replace(BLOCK, function (m, a, b, c) { return a + json + c; });
      return gh('PUT', { message: 'Update content from the site editor', content: toB64(html), sha: live.sha, branch: 'main' });
    }).then(function () {
      SAVED = sent; ed.busy = false; saveDraft(); renderEditor(true);
      toast('Published · live in about a minute');
    }).catch(function (err) { ed.busy = false; ed.err = explain(err); renderEditor(true); });
  }

  function openEditor() {
    ed.open = true; ed.err = '';
    if (!getKey()) { renderKey(''); return; }
    ed.busy = true; renderLoading();
    readLive().then(function (live) {
      ed.busy = false; SAVED = live.data;
      var draft = loadDraft();
      data = draft || clone(SAVED); render(); renderEditor(); mountPill();
      if (isDirty()) toast('Restored your unpublished changes');
    }).catch(function (err) { ed.busy = false; renderKey(explain(err)); });
  }
  function shell(inner) {
    var pill = document.getElementById('edit-pill'); if (pill) pill.hidden = true;
    adminRoot.innerHTML = '<div class="ed" role="dialog" aria-label="Site editor"><div class="ed-head"><div class="ed-row"><h2 class="ed-title">Site editor</h2>' +
      '<button type="button" class="ebtn" data-act="close">Close</button></div></div><div class="ed-body">' + inner + '</div></div>';
  }
  function renderLoading() { shell('<div class="ed-status" role="status">Loading the latest version…</div>'); }
  function renderKey(msg) {
    shell('<div class="ed-help"><b>One-time setup on this browser.</b> The editor needs a GitHub key so that only you can change the site.</div>' +
      '<ol class="ed-help" style="padding-left:1.4em"><li style="margin-bottom:8px">Open <a href="https://github.com/settings/personal-access-tokens/new?name=Portfolio+editor&description=Edit+my+portfolio+site&contents=write" target="_blank" rel="noopener noreferrer">GitHub’s new key page</a> while signed in as AtharavWork.</li>' +
      '<li style="margin-bottom:8px">Under Repository access, choose <b>Only select repositories</b> and pick <b>AtharavWork.github.io</b>.</li>' +
      '<li style="margin-bottom:8px">Under Permissions, make sure <b>Contents</b> is set to <b>Read and write</b>.</li>' +
      '<li>Press Generate token, copy it, and paste it below.</li></ol>' +
      '<form id="key-form"><div class="ed-field"><label for="gh-key">GitHub key</label><input type="password" id="gh-key" style="width:100%;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:#0B0C0E;color:var(--fg);font:16px var(--body)" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></div>' +
      '<button type="submit" class="ebtn primary" style="margin-top:12px">Open the editor</button></form>' +
      '<div class="ed-status err" role="status">' + esc(msg) + '</div>' +
      '<div class="ed-help">The key is kept only in this browser. Don’t set it up on a shared computer, and never send the key to anyone.</div>');
    document.getElementById('key-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = document.getElementById('gh-key').value.trim(); if (!v) return;
      try { localStorage.setItem(KEY, v); } catch (x) { renderKey('This browser blocks saved data, so the key can’t be kept. Turn off private mode and try again.'); return; }
      openEditor();
    });
  }
  function mountPill() {
    if (document.getElementById('edit-pill')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'edit-pill'; b.className = 'edit-pill';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>Edit site<span class="badge" hidden></span>';
    b.addEventListener('click', openEditor);
    document.body.appendChild(b);
    b.querySelector('.badge').hidden = !loadDraft();
  }

  /* ------------------------------------------------------------------ boot */
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  setTimeout(measure, 900);
  /* the Edit button shows only in a browser that has the key, or at the address ending in #edit */
  function checkEdit() { if (location.hash === '#edit') { mountPill(); if (!ed.open) openEditor(); } }
  if (getKey()) mountPill();
  window.addEventListener('hashchange', checkEdit); checkEdit();
})();
