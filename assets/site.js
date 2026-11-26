/* Jay's Romhack companion: shared script.
   Load in <head> (not deferred) so theme / mode / view are set before the page paints.
   Each page sets <html data-tool="id"> (see TOOLS) and has <div id="site-header"></div>. */
(function () {
  'use strict';

  // One list of every tool and guide: landing page index, menu and companion bar all use it.
  // status 'live' = page exists, 'soon' = planned (shown greyed out, not linked).
  // blindHidden = removed completely in blind mode (spoilers).
  var TOOLS = [
    { id: 'pokedex',    name: 'Pokédex',         icon: 'pokeball',      href: 'pokedex.html',    desc: 'Every Pokémon with the balance changes', status: 'live' },
    { id: 'areas',      name: 'Areas',           icon: 'map-2',         href: 'areas.html',      desc: 'Encounters, trainers and items by area', status: 'live' },
    { id: 'levelcaps',  name: 'Level caps',      icon: 'stairs-up',     href: 'levelcaps.html',  desc: 'Every cap and when it rises', status: 'live' },
    { id: 'calculator', name: 'Calculator',      icon: 'swords',        href: 'calculator.html', desc: 'Damage calculator', status: 'live' },
    { id: 'tracker',    name: 'Run tracker',     icon: 'list-check',    href: 'tracker.html',    desc: 'Nuzlocke runs and your timeline', status: 'live' },
    { id: 'mechanics',  name: 'Mechanics',       icon: 'book',          href: 'mechanics.html',  desc: 'Rules and new systems', status: 'live' },
    { id: 'changelog',  name: 'Changelog',       icon: 'history',       href: 'changelog.html',  desc: 'Every change, filterable', status: 'live' },
    { id: 'trainers',   name: 'Trainers',        icon: 'users',         href: 'trainers.html',   desc: 'Every trainer team', status: 'live', blindHidden: true },
    { id: 'items',      name: 'Items',           icon: 'backpack',      href: 'items.html',      desc: 'Items and where to find them', status: 'live' },
    { id: 'story',      name: 'Story',           icon: 'feather',       href: 'story.html',      desc: 'Questlines', status: 'live', blindHidden: true },
    { id: 'start',      name: 'Getting started', icon: 'rocket',        href: 'start.html',      desc: 'Patching, melonDS, rules', status: 'live' }
  ];

  // Site root (folder that holds assets/), so links work from areas/ and pokemon/ too.
  var ROOT = (function () {
    var el = document.currentScript;
    return el && el.src ? el.src.replace(/assets\/site\.js(\?.*)?$/, '') : '';
  })();
  function url(href) { return ROOT + href; }

  var KEY = { theme: 'jrh_theme', mode: 'jrh_mode', blind: 'jrh_blind', recent: 'jrh_recent', chapter: 'jrh_chapter' };
  var html = document.documentElement;

  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode: setting only lasts this page */ }
  }

  // ---------- preferences (run immediately) ----------
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applyPrefs() {
    var theme = load(KEY.theme, 'hooh');
    var mode = load(KEY.mode, 'auto');
    var resolved = mode === 'auto' ? (media && media.matches ? 'dark' : 'light') : mode;
    html.setAttribute('data-theme', theme === 'lugia' ? 'lugia' : 'hooh');
    html.setAttribute('data-mode', resolved);
    html.setAttribute('data-blind', load(KEY.blind, '0') === '1' ? '1' : '0');
  }
  applyPrefs();
  if (media && media.addEventListener) media.addEventListener('change', applyPrefs);

  var params = new URLSearchParams(location.search);
  var companion = params.get('view') === 'companion' || html.getAttribute('data-tool') === 'companion';
  if (companion) html.setAttribute('data-view', 'companion');

  // ---------- helpers for pages ----------
  function isBlind() { return html.getAttribute('data-blind') === '1'; }
  // Current chapter for blind mode. The run tracker will set it; until then chapter 1.
  function currentChapter() { var n = parseInt(load(KEY.chapter, '1'), 10); return n > 0 ? n : 1; }
  function toolById(id) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) return TOOLS[i]; return null; }
  function visibleTools() { return TOOLS.filter(function (t) { return !(t.blindHidden && isBlind()); }); }
  function companionHref(href) { return url(href) + (href.indexOf('?') < 0 ? '?' : '&') + 'view=companion'; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function tileHtml(t, inCompanion) {
    var inner = '<i class="ti ti-' + t.icon + '" aria-hidden="true"></i>' +
      '<span class="tile-name">' + esc(t.name) + '</span><span class="tile-desc">' + esc(t.desc) + '</span>';
    if (t.status !== 'live') return '<div class="tile is-soon">' + inner + '</div>';
    return '<a class="tile" href="' + (inCompanion ? companionHref(t.href) : url(t.href)) + '">' + inner + '</a>';
  }

  // Recently used tools (companion bar). The current page goes first.
  function recentTools(excludeId) {
    var list = [];
    try { list = JSON.parse(load(KEY.recent, '[]')) || []; } catch (e) { list = []; }
    return list.filter(function (id) { var t = toolById(id); return t && id !== excludeId && t.status === 'live' && !(t.blindHidden && isBlind()); }).slice(0, 3);
  }
  function rememberTool(id) {
    if (!toolById(id)) return;
    var list = [];
    try { list = JSON.parse(load(KEY.recent, '[]')) || []; } catch (e) { list = []; }
    list = [id].concat(list.filter(function (x) { return x !== id; })).slice(0, 6);
    save(KEY.recent, JSON.stringify(list));
  }

  // ---------- shared controls ----------
  function controlsHtml() {
    var theme = load(KEY.theme, 'hooh'), mode = load(KEY.mode, 'auto');
    return '' +
      '<select class="jrh-btn" id="jrh-theme" aria-label="Theme">' +
        '<option value="hooh"' + (theme !== 'lugia' ? ' selected' : '') + '>Ho-Oh</option>' +
        '<option value="lugia"' + (theme === 'lugia' ? ' selected' : '') + '>Lugia</option>' +
      '</select>' +
      '<select class="jrh-btn" id="jrh-mode" aria-label="Light or dark">' +
        '<option value="auto"' + (mode === 'auto' ? ' selected' : '') + '>Auto</option>' +
        '<option value="light"' + (mode === 'light' ? ' selected' : '') + '>Light</option>' +
        '<option value="dark"' + (mode === 'dark' ? ' selected' : '') + '>Dark</option>' +
      '</select>' +
      '<button class="jrh-btn" id="jrh-blind" type="button" aria-pressed="' + (isBlind() ? 'true' : 'false') + '" title="Blind mode hides spoilers like encounter tables and enemy teams">' +
        '<i class="ti ti-eye-off" aria-hidden="true"></i>Blind</button>';
  }
  function wireControls(root) {
    var theme = root.querySelector('#jrh-theme'), mode = root.querySelector('#jrh-mode'), blind = root.querySelector('#jrh-blind');
    theme.addEventListener('change', function () { save(KEY.theme, theme.value); applyPrefs(); });
    mode.addEventListener('change', function () { save(KEY.mode, mode.value); applyPrefs(); });
    blind.addEventListener('click', function () {
      save(KEY.blind, isBlind() ? '0' : '1');
      location.reload(); // pages render their spoiler rules once, a reload keeps it simple
    });
  }

  function renderHeader() {
    var mount = document.getElementById('site-header');
    if (!mount) return;
    var toolId = html.getAttribute('data-tool');
    var tool = toolById(toolId);

    if (companion) {
      var recent = recentTools(toolId).map(function (id) {
        var t = toolById(id);
        return '<a class="jrh-btn" href="' + companionHref(t.href) + '"><i class="ti ti-' + t.icon + '" aria-hidden="true"></i>' + esc(t.name) + '</a>';
      }).join('');
      mount.outerHTML =
        '<div class="jrh-bar" id="site-header">' +
          '<a class="jrh-btn jrh-btn-primary" href="' + url('companion.html') + '"><i class="ti ti-home" aria-hidden="true"></i>Companion</a>' +
          (tool ? '<span class="jrh-current"><i class="ti ti-' + tool.icon + '" aria-hidden="true"></i>' + esc(tool.name) + '</span>' : '') +
          '<span class="jrh-recent">' + (recent ? '<span class="jrh-recent-label">Recent</span>' + recent : '') + '</span>' +
          '<span class="jrh-tools">' + controlsHtml() +
            '<a class="jrh-btn jrh-btn-icon" data-normal href="' + location.pathname + location.hash + '" title="Open as a normal page"><i class="ti ti-external-link" aria-label="Open as a normal page"></i></a>' +
          '</span>' +
        '</div>';
      if (tool) rememberTool(tool.id);
    } else {
      var nav = visibleTools().filter(function (t) { return t.status === 'live'; }).map(function (t) {
        return '<a href="' + url(t.href) + '"' + (t.id === toolId ? ' aria-current="page"' : '') + '>' + esc(t.name) + '</a>';
      }).join('');
      mount.outerHTML =
        '<header class="jrh-header" id="site-header"><div class="jrh-header-inner">' +
          '<a class="jrh-brand" href="' + url('index.html') + '"><span class="jrh-brand-dot" aria-hidden="true"></span>Jay\'s Romhack</a>' +
          '<nav class="jrh-nav" aria-label="Tools">' + nav + '</nav>' +
          '<span class="jrh-tools">' + controlsHtml() +
            '<a class="jrh-btn jrh-btn-red" href="' + url('companion.html') + '"><i class="ti ti-device-gamepad-2" aria-hidden="true"></i>Companion</a>' +
          '</span>' +
        '</div></header>';
    }
    var note = html.getAttribute('data-blind-note');
    if (note && isBlind()) {
      document.getElementById('site-header').insertAdjacentHTML('afterend', '<div class="jrh-blind-note">' + esc(note) + '</div>');
    }
    wireControls(document.getElementById('site-header'));

    // Keep companion view when following links between pages of this site.
    if (companion) {
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || a.target || a.hasAttribute('data-normal')) return;
        var target = a.href;
        if (!ROOT || target.indexOf(ROOT) !== 0 || !/\.html(\?|#|$)/.test(target)) return;
        if (target.indexOf('view=companion') >= 0 || /\/companion\.html/.test(target)) return;
        e.preventDefault();
        var hash = '', i = target.indexOf('#');
        if (i >= 0) { hash = target.slice(i); target = target.slice(0, i); }
        location.href = target + (target.indexOf('?') < 0 ? '?' : '&') + 'view=companion' + hash;
      });
    }
  }

  window.JRH = {
    TOOLS: TOOLS, isBlind: isBlind, currentChapter: currentChapter, toolById: toolById,
    visibleTools: visibleTools, tileHtml: tileHtml, recentTools: recentTools, companionHref: companionHref,
    isCompanion: function () { return companion; }, esc: esc, url: url, setChapter: function (n) { save(KEY.chapter, String(n)); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderHeader);
  else renderHeader();
})();
