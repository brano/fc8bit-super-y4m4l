/* FC8Bit Super Y4M4L - the controls panel.

   Drawn in the canvas rather than as a DOM dialog, so it scales with the
   game and looks like part of it. It is built on demand and destroyed on
   close: a panel that is only looked at now and then is not worth keeping
   around, and rebuilding it means the gamepad line is re-read each time it
   opens, which matters because a pad is invisible to the browser until it
   has been touched. */
window.FC8 = window.FC8 || {};

FC8.help = (function () {
  'use strict';

  var KEYBOARD = [
    ['MOVE', 'ARROWS / A D'],
    ['JUMP', 'SPACE / UP / W'],
    ['SPRINT', 'SHIFT'],
    ['SHOOT', 'X / J'],
    ['PAUSE', 'P / ESC'],
    ['MUTE', 'M'],
    ['THIS PANEL', 'H']
  ];

  var GAMEPAD = [
    ['MOVE', 'D-PAD / STICK'],
    ['JUMP', 'A'],
    ['SHOOT', 'X / B'],
    ['SPRINT', 'L1 / R1 / Y'],
    ['PAUSE', 'START'],
    ['MUTE', 'SELECT'],
    ['THIS PANEL', 'SELECT (TITLE)']
  ];

  /* `wide` is the column's right edge, relative to x. The value is right-
     aligned to it, so it has to clear the widest label on the left. */
  function column(scene, box, x, y, heading, rows, tint, wide) {
    box.add(FC8.label(scene, x, y, heading, { color: tint }));
    rows.forEach(function (r, i) {
      var ry = y + 14 + i * 11;
      box.add(FC8.label(scene, x, ry, r[0], { color: 0x8e87ad }));
      box.add(FC8.label(scene, x + wide, ry, r[1], { color: 0xe8e6f2, origin: 'right' }));
    });
  }

  /** Builds the panel and returns the container, or null if one is open. */
  function open(scene) {
    if (scene.helpPanel) return null;
    var W = FC8.W, H = FC8.H;

    var box = scene.add.container(0, 0).setDepth(200).setScrollFactor(0);
    box.add(scene.add.rectangle(0, 0, W, H, 0x07040f, 0.88).setOrigin(0, 0));

    var panel = scene.add.rectangle(16, 18, W - 32, H - 46, 0x140d24, 0.98).setOrigin(0, 0);
    panel.setStrokeStyle(2, 0xedbb00);
    box.add(panel);

    box.add(FC8.label(scene, W / 2, 26, 'HOW TO PLAY', { color: 0xedbb00, origin: 'center' }));

    column(scene, box, 28, 46, 'KEYBOARD', KEYBOARD, 0x7ef08a, 150);
    column(scene, box, 222, 46, 'GAMEPAD', GAMEPAD, 0x6cabdd, 166);

    // the pad is only visible to the browser once it has sent an event, so
    // say which state we are in rather than claiming support outright
    var padLine = FC8.pad.connected(scene)
      ? 'GAMEPAD DETECTED'
      : 'NO GAMEPAD YET - PLUG ONE IN AND PRESS A BUTTON';
    box.add(FC8.label(scene, W / 2, 142, padLine,
                      { color: FC8.pad.connected(scene) ? 0x7ef08a : 0x8e87ad, origin: 'center' }));

    box.add(FC8.label(scene, W / 2, 160, 'ON A TOUCH SCREEN THE PAD APPEARS BELOW THE GAME',
                      { color: 0x8e87ad, origin: 'center' }));
    box.add(FC8.label(scene, W / 2, 172, 'STOMP RIVALS - COLLECT BALLS - LIFT THE BIG EARS',
                      { color: 0x8e87ad, origin: 'center' }));

    box.add(FC8.label(scene, W / 2, H - 36, 'PRESS H OR TAP TO CLOSE',
                      { color: 0xedbb00, origin: 'center' }));

    // tapping anywhere closes it
    var swallow = scene.add.rectangle(0, 0, W, H, 0xffffff, 0.001)
      .setOrigin(0, 0).setScrollFactor(0).setInteractive();
    swallow.on('pointerdown', function () { close(scene); });
    box.add(swallow);

    scene.helpPanel = box;
    return box;
  }

  function close(scene) {
    if (!scene.helpPanel) return false;
    scene.helpPanel.destroy(true);
    scene.helpPanel = null;
    return true;
  }

  function isOpen(scene) { return !!scene.helpPanel; }

  function toggle(scene) {
    return isOpen(scene) ? (close(scene), false) : (open(scene), true);
  }

  return { open: open, close: close, toggle: toggle, isOpen: isOpen };
})();
