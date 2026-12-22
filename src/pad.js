/* FC8Bit Super Y4M4L - gamepad.

   One snapshot object the rest of the game reads, shaped exactly like the
   touch deck's: left/right/up/down plus jump, fire, run, start and select.
   Everything that already ORs the keyboard with the touch deck ORs this too,
   so no scene has to know a pad exists.

   Phaser's named buttons (pad.A, pad.L1, ...) only work for a controller the
   browser reports under the Standard Gamepad mapping. Plenty of pads are not
   mapped, and there the named getters read undefined rather than throwing, so
   every one falls back to its index in pad.buttons. The indices are the
   standard layout, which non-standard pads mostly follow anyway. */
window.FC8 = window.FC8 || {};

FC8.pad = (function () {
  'use strict';

  /* An analogue stick never quite rests at zero, and a worn one can sit well
     off centre. Below this it is treated as untouched. */
  var DEADZONE = 0.45;

  /* Standard Gamepad button indices, used when the named getters are absent. */
  var BTN = { A: 0, B: 1, X: 2, Y: 3, L1: 4, R1: 5, SELECT: 8, START: 9,
              UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };

  var blank = { left: false, right: false, up: false, down: false,
                jump: false, fire: false, run: false,
                start: false, select: false, connected: false };

  function get(scene) {
    var gp = scene && scene.input && scene.input.gamepad;
    if (!gp || !gp.total) return null;
    var pad = gp.getPad(0);
    return (pad && pad.connected !== false) ? pad : null;
  }

  /** Named button first, index second: both are unreliable on their own. */
  function down(pad, name) {
    var v = pad[name];
    if (typeof v === 'boolean') return v;
    if (v && typeof v.pressed === 'boolean') return v.pressed;
    var b = pad.buttons && pad.buttons[BTN[name]];
    return !!(b && b.pressed);
  }

  function axis(pad, i) {
    var a = pad.axes && pad.axes[i];
    if (!a) return 0;
    var v = (typeof a.getValue === 'function') ? a.getValue() : (a.value || 0);
    return Math.abs(v) < DEADZONE ? 0 : v;
  }

  /** A fresh snapshot. Returns all-false when nothing is plugged in. */
  function state(scene) {
    var pad = get(scene);
    if (!pad) return blank;
    var lx = axis(pad, 0), ly = axis(pad, 1);
    return {
      left:  down(pad, 'LEFT')  || lx < 0,
      right: down(pad, 'RIGHT') || lx > 0,
      up:    down(pad, 'UP')    || ly < 0,
      down:  down(pad, 'DOWN')  || ly > 0,
      // A or the up d-pad jumps, so a player holding the stick can still hop
      jump:  down(pad, 'A'),
      fire:  down(pad, 'X') || down(pad, 'B'),
      run:   down(pad, 'R1') || down(pad, 'L1') || down(pad, 'Y'),
      start: down(pad, 'START'),
      select: down(pad, 'SELECT'),
      connected: true
    };
  }

  function connected(scene) { return !!get(scene); }

  /** Pads cannot be seen until the page has had a gesture and the pad has
      sent an event, so scenes ask rather than being told. */
  function label(scene) { return connected(scene) ? 'GAMEPAD READY' : 'NO GAMEPAD'; }

  return { state: state, connected: connected, label: label, blank: blank, DEADZONE: DEADZONE };
})();
