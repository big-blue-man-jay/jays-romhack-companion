/* Jay's Romhack companion: shared script.
   Load in <head> (not deferred) so theme / mode / view are set before the page paints.
   Each page sets <html data-tool="id"> (see TOOLS) and has <div id="site-header"></div>. */
(function () {
  'use strict';

  // One list of every tool and guide: landing page index, menu and companion bar all use it.
  // status 'live' = page exists, 'soon' = planned (shown greyed out, not linked).
  // blindHidden = removed completely in blind mode (spoilers).
  var TOOLS = [
    { id: 'pokedex',    name: 'Pokédex',         icon: 'pokeball',      href: 'pokedex.html',    desc: 'Every Pokémon with the balance changes', status: 'soon' },
    { id: 'areas',      name: 'Areas',           icon: 'map-2',         href: 'areas.html',      desc: 'Encounters, trainers and items by area', status: 'soon' },
    { id: 'levelcaps',  name: 'Level caps',      icon: 'stairs-up',     href: 'levelcaps.html',  desc: 'Every cap and when it rises', status: 'live' },
    { id: 'calculator', name: 'Calculator',      icon: 'swords',        href: 'calculator.html', desc: 'Damage calculator', status: 'soon' },
    { id: 'tracker',    name: 'Run tracker',     icon: 'list-check',    href: 'tracker.html',    desc: 'Nuzlocke runs and your timeline', status: 'soon' },
    { id: 'mechanics',  name: 'Mechanics',       icon: 'book',          href: 'mechanics.html',  desc: 'Rules and new systems', status: 'soon' },
    { id: 'changelog',  name: 'Changelog',       icon: 'history',       href: 'changelog.html',  desc: 'Every change, filterable', status: 'live' },
    { id: 'trainers',   name: 'Trainers',        icon: 'users',         href: 'trainers.html',   desc: 'Every trainer team', status: 'soon', blindHidden: true },
    { id: 'items',      name: 'Items',           icon: 'backpack',      href: 'items.html',      desc: 'Items and where to find them', status: 'soon' },
    { id: 'story',      name: 'Story',           icon: 'feather',       href: 'story.html',      desc: 'Questlines', status: 'soon', blindHidden: true },
    { id: 'start',      name: 'Getting started', icon: 'rocket',        href: 'start.html',      desc: 'Patching, melonDS, rules', status: 'live' }
  ];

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
  function companionHref(href) { return href + (href.indexOf('?') < 0 ? '?' : '&') + 'view=companion'; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function tileHtml(t, inCompanion) {
    var inner = '<i class="ti ti-' + t.icon + '" aria-hidden="true"></i>' +
      '<span class="tile-name">' + esc(t.name) + '</span><span class="tile-desc">' + esc(t.desc) + '</span>';
    if (t.status !== 'live') return '<div class="tile is-soon">' + inner + '</div>';
    return '<a class="tile" href="' + (inCompanion ? companionHref(t.href) : t.href) + '">' + inner + '</a>';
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
      '<select class="btn" id="jrh-theme" aria-label="Theme">' +
        '<option value="hooh"' + (theme !== 'lugia' ? ' selected' : '') + '>Ho-Oh</option>' +
        '<option value="lugia"' + (theme === 'lugia' ? ' selected' : '') + '>Lugia</option>' +
      '</select>' +
      '<select class="btn" id="jrh-mode" aria-label="Light or dark">' +
        '<option value="auto"' + (mode === 'auto' ? ' selected' : '') + '>Auto</option>' +
        '<option value="light"' + (mode === 'light' ? ' selected' : '') + '>Light</option>' +
        '<option value="dark"' + (mode === 'dark' ? ' selected' : '') + '>Dark</option>' +
      '</select>' +
      '<button class="btn" id="jrh-blind" type="button" aria-pressed="' + (isBlind() ? 'true' : 'false') + '" title="Blind mode hides spoilers like encounter tables and enemy teams">' +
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
        return '<a class="btn" href="' + companionHref(t.href) + '"><i class="ti ti-' + t.icon + '" aria-hidden="true"></i>' + esc(t.name) + '</a>';
      }).join('');
      mount.outerHTML =
        '<div class="companion-bar" id="site-header">' +
          '<a class="btn btn-primary" href="companion.html"><i class="ti ti-home" aria-hidden="true"></i>Companion</a>' +
          (tool ? '<span class="current"><i class="ti ti-' + tool.icon + '" aria-hidden="true"></i>' + esc(tool.name) + '</span>' : '') +
          '<span class="recent">' + (recent ? '<span class="recent-label">Recent</span>' + recent : '') + '</span>' +
          '<span class="header-tools">' + controlsHtml() +
            (tool ? '<a class="btn btn-icon" href="' + tool.href + '" title="Open as a normal page"><i class="ti ti-external-link" aria-label="Open as a normal page"></i></a>' : '') +
          '</span>' +
        '</div>';
      if (tool) rememberTool(tool.id);
    } else {
      var nav = visibleTools().filter(function (t) { return t.status === 'live'; }).map(function (t) {
        return '<a href="' + t.href + '"' + (t.id === toolId ? ' aria-current="page"' : '') + '>' + esc(t.name) + '</a>';
      }).join('');
      mount.outerHTML =
        '<header class="site-header" id="site-header"><div class="site-header-inner">' +
          '<a class="brand" href="index.html"><span class="brand-dot" aria-hidden="true"></span>Jay\'s Romhack</a>' +
          '<nav class="site-nav" aria-label="Tools">' + nav + '</nav>' +
          '<span class="header-tools">' + controlsHtml() +
            '<a class="btn btn-red" href="companion.html"><i class="ti ti-device-gamepad-2" aria-hidden="true"></i>Companion</a>' +
          '</span>' +
        '</div></header>';
    }
    wireControls(document.getElementById('site-header'));

    // Keep companion view when following links between tools.
    if (companion) {
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || a.target || a.hasAttribute('data-normal')) return;
        var href = a.getAttribute('href');
        if (!/^[a-z0-9_-]+\.html(\?|#|$)/i.test(href) || href.indexOf('view=companion') >= 0 || href.indexOf('companion.html') === 0) return;
        e.preventDefault();
        location.href = companionHref(href);
      });
    }
  }

  window.JRH = {
    TOOLS: TOOLS, isBlind: isBlind, currentChapter: currentChapter, toolById: toolById,
    visibleTools: visibleTools, tileHtml: tileHtml, recentTools: recentTools, companionHref: companionHref,
    isCompanion: function () { return companion; }, esc: esc
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderHeader);
  else renderHeader();
})();
