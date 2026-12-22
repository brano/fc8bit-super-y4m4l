/* FC8Bit Super Y4M4L - difficulty.

   Three settings, chosen on the team screen and remembered in localStorage.
   Each one moves four dials that already existed rather than adding new
   rules, so nothing downstream has to branch on the mode:

     lives   how many the run starts with
     extra   whether 1-UPs are granted at all during a run
     time    multiplier on the leg's clock
     enemy   multiplier on the rivals' walk and sprint speeds
     invuln  how long the player is untouchable after taking a hit, in ms

   The level geometry is identical in all three. Nothing becomes unreachable
   on HARD - the widest pit is 4 tiles against a 6.2 tile walking jump, and
   that does not change here. */
window.FC8 = window.FC8 || {};

FC8.difficulty = (function () {
  'use strict';

  var MODES = [
    { id: 'easy',   name: 'EASY',   blurb: 'FIVE LIVES - SLOWER RIVALS',
      colour: 0x7ef08a, lives: 5, extraLives: true,
      time: 1.25, enemy: 0.85, invuln: 2200 },
    { id: 'medium', name: 'MEDIUM', blurb: 'THE GAME AS DRAWN',
      colour: 0xedbb00, lives: 3, extraLives: true,
      time: 1.00, enemy: 1.00, invuln: 1600 },
    /* Three to start and not one more: no 1-UP from the spray, none from
       the 100-ball milestone. What you are given is the whole run. */
    { id: 'hard',   name: 'HARD',   blurb: 'THREE LIVES - NO EXTRAS',
      colour: 0xd4246a, lives: 3, extraLives: false,
      time: 0.80, enemy: 1.20, invuln: 1100 }
  ];

  var STORE = 'fc8-difficulty';
  var chosen = null;

  function byId(id) {
    for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i];
    return null;
  }

  function current() {
    if (chosen) return chosen;
    var saved = null;
    try { saved = window.localStorage.getItem(STORE); } catch (e) { /* private mode */ }
    chosen = byId(saved) || MODES[1];      // MEDIUM is the game as designed
    return chosen;
  }

  function select(id) {
    var m = byId(id);
    if (!m) return current();
    chosen = m;
    try { window.localStorage.setItem(STORE, m.id); } catch (e) { /* private mode */ }
    return m;
  }

  /* Convenience readers, so call sites stay short and cannot misspell a key
     into undefined - a typo here would silently become NaN in a multiply. */
  function lives() { return current().lives; }
  function time(base) { return Math.round(base * current().time); }
  function enemy(base) { return Math.round(base * current().enemy); }
  function invuln() { return current().invuln; }
  function extraLives() { return current().extraLives !== false; }

  return {
    list: function () { return MODES.slice(); },
    byId: byId, current: current, select: select,
    lives: lives, extraLives: extraLives, time: time, enemy: enemy, invuln: invuln
  };
})();
