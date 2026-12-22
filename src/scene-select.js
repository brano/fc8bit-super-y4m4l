/* FC8Bit Super Y4M4L - team and difficulty select.

   Sits between the title and the first leg. Six kit cards in a 3x2 grid with
   a difficulty row beneath, navigated as one 3-row block: up and down move
   between the two card rows and the difficulty row, left and right move
   within whichever row has focus. Keyboard, gamepad and touch all drive it,
   and both choices are remembered in localStorage.

   Confirming re-dresses the player in place through FC8.applyTeamKit, which
   rebuilds the same texture keys from the untouched sheets. Nothing has to
   reload and no scene has to restart. */
window.FC8 = window.FC8 || {};

FC8.SelectScene = class extends Phaser.Scene {
  constructor() { super('select'); }

  create() {
    var W = FC8.W, H = FC8.H;
    var teams = FC8.teams.list();
    var modes = FC8.difficulty.list();

    this.add.image(0, 0, 'sky-leg1').setOrigin(0, 0).setDisplaySize(W, H);
    this.add.rectangle(0, 0, W, H, 0x07040f, 0.68).setOrigin(0, 0);

    FC8.label(this, W / 2, 12, 'CHOOSE YOUR CLUB', { color: 0xedbb00, origin: 'center' });

    /* 3 x 2 of 124x74 cards, laid out from the centre so the block stays put
       whatever the card size is tuned to. */
    var COLS = 3, CW = 124, CH = 74, GAP = 8;
    this.COLS = COLS;
    var gridW = COLS * CW + (COLS - 1) * GAP;
    var x0 = Math.round((W - gridW) / 2), y0 = 30;

    this.cards = teams.map(function (t, i) {
      var cx = x0 + (i % COLS) * (CW + GAP);
      var cy = y0 + Math.floor(i / COLS) * (CH + GAP);

      var box = this.add.rectangle(cx, cy, CW, CH, 0x140d24, 0.92).setOrigin(0, 0);
      box.setStrokeStyle(1, 0x2a2140);
      box.setInteractive({ useHandCursor: true });

      // two kit colours, so a team reads even before the sprite is looked at
      this.add.rectangle(cx + 8, cy + 7, 10, 10, t.swatch[0]).setOrigin(0, 0)
        .setStrokeStyle(1, 0x07040f);
      this.add.rectangle(cx + 20, cy + 7, 10, 10, t.swatch[1]).setOrigin(0, 0)
        .setStrokeStyle(1, 0x07040f);

      var sprite = null;
      if (FC8.teamPreviews && this.textures.exists('team-' + t.id)) {
        sprite = this.add.image(cx + CW / 2, cy + 29, 'team-' + t.id).setScale(1.15);
      } else {
        // no sheets: a big swatch stands in so the screen still works
        this.add.rectangle(cx + CW / 2 - 11, cy + 15, 22, 28, t.swatch[0])
          .setOrigin(0, 0).setStrokeStyle(1, t.swatch[1]);
      }

      var club = FC8.label(this, cx + CW / 2, cy + 50, t.club,
                           { color: 0xe8e6f2, origin: 'center' });
      var hero = FC8.label(this, cx + CW / 2, cy + 61, t.hero,
                           { color: 0xedbb00, origin: 'center' });

      box.on('pointerdown', function () {
        FC8.audio.unlock();
        this.row = Math.floor(i / COLS);
        this.index = i;
        this.paint();
        this.confirm();
      }.bind(this));

      return { team: t, box: box, sprite: sprite, club: club, hero: hero };
    }, this);

    /* ---- difficulty row */
    var BW = 96, BGAP = 8, by = 192;
    var bx0 = Math.round((W - (modes.length * BW + (modes.length - 1) * BGAP)) / 2);

    this.modeCards = modes.map(function (m, i) {
      var bx = bx0 + i * (BW + BGAP);
      var box = this.add.rectangle(bx, by, BW, 20, 0x140d24, 0.92).setOrigin(0, 0);
      box.setStrokeStyle(1, 0x2a2140);
      box.setInteractive({ useHandCursor: true });
      var lbl = FC8.label(this, bx + BW / 2, by + 6, m.name,
                          { color: m.colour, origin: 'center' });
      box.on('pointerdown', function () {
        FC8.audio.unlock();
        this.row = 2;
        this.modeIndex = i;
        FC8.difficulty.select(m.id);
        this.paint();
        FC8.audio.play('select');
      }.bind(this));
      return { mode: m, box: box, label: lbl };
    }, this);

    this.blurb = FC8.label(this, W / 2, 216, '', { color: 0x8e87ad, origin: 'center' });
    FC8.label(this, W / 2, 230, 'ARROWS OR PAD TO MOVE - ENTER OR A TO KICK OFF',
              { color: 0x8e87ad, origin: 'center' });

    /* ---- state: rows 0 and 1 are the cards, row 2 is difficulty */
    var savedTeam = FC8.teams.current();
    this.index = 0;
    for (var i = 0; i < teams.length; i++) if (teams[i].id === savedTeam.id) this.index = i;
    this.row = Math.floor(this.index / COLS);

    var savedMode = FC8.difficulty.current();
    this.modeIndex = 1;
    for (var j = 0; j < modes.length; j++) if (modes[j].id === savedMode.id) this.modeIndex = j;

    this.paint();

    var K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard.addKeys({
      left: K.LEFT, right: K.RIGHT, up: K.UP, down: K.DOWN,
      a: K.A, d: K.D, w: K.W, s: K.S,
      enter: K.ENTER, space: K.SPACE
    });
    this.held = false;
    this.done = false;

    // the touch deck doubles as a d-pad here
    this.offConfirm = FC8.touch.onceConfirm(this.confirm.bind(this));
    this.events.once('shutdown', function () { this.offConfirm(); }, this);
  }

  paint() {
    this.cards.forEach(function (c, i) {
      var on = this.row < 2 && i === this.index;
      c.box.setStrokeStyle(on ? 2 : 1, on ? 0xedbb00 : 0x2a2140);
      c.box.setFillStyle(0x140d24, on ? 1 : 0.8);
      if (c.sprite) c.sprite.setScale(on ? 1.35 : 1.15);
      c.club.text.setAlpha(on ? 1 : 0.55);
      c.hero.text.setAlpha(on ? 1 : 0.55);
    }, this);

    this.modeCards.forEach(function (m, i) {
      var chosen = i === this.modeIndex;
      var focused = this.row === 2 && chosen;
      m.box.setStrokeStyle(focused ? 2 : 1, chosen ? m.mode.colour : 0x2a2140);
      m.box.setFillStyle(0x140d24, chosen ? 1 : 0.7);
      m.label.text.setAlpha(chosen ? 1 : 0.5);
    }, this);

    this.blurb.setText(this.modeCards[this.modeIndex].mode.blurb);
    // setText does not re-apply the origin, so re-centre by hand
    this.blurb.x = Math.round(FC8.W / 2 - this.blurb.text.width / 2);
  }

  /** One step. dy moves between the two card rows and the difficulty row. */
  nav(dx, dy) {
    var COLS = this.COLS, n = this.cards.length, rows = Math.ceil(n / COLS);

    if (dy) {
      var next = this.row + dy;
      if (next < 0 || next > rows) return;        // rows (2) is the difficulty row
      this.row = next;
      if (this.row < rows) {
        // keep the column when stepping between card rows
        var col = this.index % COLS;
        this.index = Math.min(this.row * COLS + col, n - 1);
      }
      this.paint();
      FC8.audio.play('select');
      return;
    }

    if (!dx) return;
    if (this.row === rows) {
      var m = this.modeIndex + dx;
      if (m < 0 || m >= this.modeCards.length) return;
      this.modeIndex = m;
      FC8.difficulty.select(this.modeCards[m].mode.id);
    } else {
      var col2 = this.index % COLS + dx;
      if (col2 < 0 || col2 >= COLS) return;
      var to = this.row * COLS + col2;
      if (to >= n) return;
      this.index = to;
    }
    this.paint();
    FC8.audio.play('select');
  }

  confirm() {
    if (this.done) return;
    this.done = true;
    FC8.audio.unlock();
    FC8.audio.play('start');
    FC8.teams.select(this.cards[this.index].team.id);
    FC8.difficulty.select(this.modeCards[this.modeIndex].mode.id);

    this.registry.set('score', 0);
    this.registry.set('lives', FC8.difficulty.lives());
    this.registry.set('balls', 0);
    this.registry.set('level', 0);

    FC8.applyTeamKit(this, this.cards[this.index].team);

    this.cameras.main.fade(360, 0, 0, 0);
    this.time.delayedCall(380, function () {
      this.scene.start('game', { level: 0 });
    }, [], this);
  }

  update() {
    if (this.done) return;
    var k = this.keys, t = FC8.touch.held, g = FC8.pad.state(this);
    var left = k.left.isDown || k.a.isDown || t.left || g.left;
    var right = k.right.isDown || k.d.isDown || t.right || g.right;
    var up = k.up.isDown || k.w.isDown || g.up;
    var down = k.down.isDown || k.s.isDown || g.down;

    if (!left && !right && !up && !down) this.held = false;
    else if (!this.held) {
      this.held = true;
      if (left) this.nav(-1, 0);
      else if (right) this.nav(1, 0);
      else if (up) this.nav(0, -1);
      else if (down) this.nav(0, 1);
    }

    if (k.enter.isDown || k.space.isDown || g.jump || g.start) this.confirm();
  }
};
