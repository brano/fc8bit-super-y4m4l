/* FC8Bit Super Y4M4L - team selection.

   Six kits, one sprite. Nothing here is a crest or a badge: a team is a set
   of kit colours and a name, and the player artwork is the same drawing in
   all six. That keeps this to a palette swap rather than six sets of sheets,
   and it keeps the project where the disclaimer says it is - colours and
   affectionate nicknames, not club marks.

   The recolour targets exactly four entries of the baked sheet's palette.
   Those four were checked against assets/y4m4l10.png: every pixel of each
   sits in the bottom half of a 32px cell (y 16-31), which is shirt, shorts
   and socks. The outline (#09061d), the skin tones and the boots all span
   the full cell height and are deliberately left out, so a swap changes the
   kit and touches nothing else. */
window.FC8 = window.FC8 || {};

FC8.teams = (function () {
  'use strict';

  /* Source kit colours, in order: shirt, accent, mid shade, deep shade. */
  var KIT_SRC = [[0x03, 0x07, 0x6d], [0x79, 0x01, 0x4e],
                 [0x3f, 0x06, 0x3b], [0x23, 0x06, 0x3e]];

  /* `kit` recolours the baked sheet; `proc` recolours the hand-drawn grids
     used when assets/ cannot be loaded. Digits are free palette letters -
     no grid row in art.js uses one - so the kit gets 1-5 and the shared
     letters keep their meaning for everything else on screen. */
  var TEAMS = [
    { id: 'fcb', club: 'FC BARCELONA', hero: 'Y4M4L10',
      swatch: [0x004d98, 0xa50044],
      kit: null, proc: null },

    { id: 'rmd', club: 'REAL MADRID', hero: 'MB4PPE',
      swatch: [0xe9ebf2, 0xc6cad8],
      kit: ['#e9ebf2', '#c6cad8', '#9ba1b6', '#73788d'],
      proc: { '1': '#dfe3ee', '2': '#ffffff', '3': '#c6cad8', '4': '#eef0f6', '5': '#b0b6c6' } },

    { id: 'psg', club: 'PARIS SG', hero: 'DEM8ELE',
      swatch: [0x121a4a, 0xb8142c],
      kit: ['#121a4a', '#b8142c', '#28305f', '#0b0f2e'],
      proc: { '1': '#121a4a', '2': '#1f2b6e', '3': '#b8142c', '4': '#e0304a', '5': '#0b0f2e' } },

    { id: 'mcy', club: 'MAN CITY', hero: 'H44L4ND',
      swatch: [0x6cabdd, 0xffffff],
      kit: ['#6cabdd', '#ffffff', '#4b86b4', '#2f5d85'],
      proc: { '1': '#6cabdd', '2': '#9ccdf0', '3': '#ffffff', '4': '#ffffff', '5': '#2f5d85' } },

    { id: 'bay', club: 'BAYERN', hero: 'K4NE',
      swatch: [0xc8102e, 0xffffff],
      kit: ['#c8102e', '#ffffff', '#8f0b21', '#5c0714'],
      proc: { '1': '#c8102e', '2': '#e8445c', '3': '#ffffff', '4': '#ffffff', '5': '#8f0b21' } },

    { id: 'mia', club: 'INTER MIAMI', hero: 'MESS1',
      swatch: [0xf4b8d0, 0x17141a],
      kit: ['#f4b8d0', '#17141a', '#cf93ab', '#8e6378'],
      proc: { '1': '#f4b8d0', '2': '#ffd3e2', '3': '#17141a', '4': '#3a3440', '5': '#17141a' } }
  ];

  /* b/B shirt, r/R accent, d shorts - the letters the player grids use. */
  var PROC_MAP = { 'b': '1', 'B': '2', 'r': '3', 'R': '4', 'd': '5' };

  var STORE = 'fc8-team';
  var chosen = null;

  function byId(id) {
    for (var i = 0; i < TEAMS.length; i++) if (TEAMS[i].id === id) return TEAMS[i];
    return null;
  }

  function current() {
    if (chosen) return chosen;
    var saved = null;
    try { saved = window.localStorage.getItem(STORE); } catch (e) { /* private mode */ }
    chosen = byId(saved) || TEAMS[0];
    return chosen;
  }

  function select(id) {
    var t = byId(id);
    if (!t) return current();
    chosen = t;
    try { window.localStorage.setItem(STORE, t.id); } catch (e) { /* private mode */ }
    return t;
  }

  function hex(s) { return parseInt(s.slice(1), 16); }

  /** [[srcRGB, dstRGB], ...] for a team, or null when it wears the source art. */
  function kitMap(team) {
    if (!team || !team.kit) return null;
    return team.kit.map(function (dst, i) {
      var n = hex(dst);
      return [KIT_SRC[i], [(n >> 16) & 255, (n >> 8) & 255, n & 255]];
    });
  }

  /** Registers the team's kit letters on the shared palette and returns the
      letter map for art.recolor, or null when no recolour is needed. */
  function procMap(team) {
    if (!team || !team.proc) return null;
    var pal = FC8.art && FC8.art.PAL;
    if (!pal) return null;
    Object.keys(team.proc).forEach(function (k) { pal[k] = team.proc[k]; });
    return PROC_MAP;
  }

  /** Swap the kit colours in place on a 2D context. The sheet is quantised,
      so the match is exact - no tolerance, and nothing near-miss is touched. */
  function paint(ctx, map, w, h) {
    var img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      for (var m = 0; m < map.length; m++) {
        var src = map[m][0];
        if (d[i] === src[0] && d[i + 1] === src[1] && d[i + 2] === src[2]) {
          var dst = map[m][1];
          d[i] = dst[0]; d[i + 1] = dst[1]; d[i + 2] = dst[2];
          break;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return {
    list: function () { return TEAMS.slice(); },
    byId: byId, current: current, select: select,
    kitMap: kitMap, procMap: procMap, paint: paint, KIT_SRC: KIT_SRC
  };
})();
