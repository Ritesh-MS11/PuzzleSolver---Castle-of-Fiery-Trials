// src/puzzles/PatternPuzzle.js

export class PatternPuzzle {
    constructor(scene, onSolve) {
        this.scene = scene;
        this.onSolve = onSolve;
        this.round = 0;
        this.maxRounds = 4; // Level 3: 4 rounds, increasing length
        this.sequence = [];
        this.playerInput = [];
        this.isShowing = false;
        this.objects = [];
        this.COLORS = [0xff4444, 0x44ff88, 0x4488ff, 0xffdd00, 0xff88ff, 0x00ffff];
        this.COLOR_NAMES = ['RED', 'GREEN', 'BLUE', 'YELLOW', 'PINK', 'CYAN'];
        this.GRID = 3; // 3x2 button grid
    }

    open() {
        const scene = this.scene;

        // ── Overlay ──────────────────────────────────────────────────────
        this.overlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.9)
            .setScrollFactor(0).setDepth(300);
        this.objects.push(this.overlay);

        const tit = scene.add.text(400, 28, '🧩 PATTERN PUZZLE — Level 3', {
            fontSize: '20px', fill: '#ffdd00', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(tit);

        const info = scene.add.text(400, 54, 'Algorithm: Sequence generation & exact match validation', {
            fontSize: '10px', fill: '#aaaaff', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(info);

        this.roundTxt = scene.add.text(400, 80, '', {
            fontSize: '14px', fill: '#ffffff', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.roundTxt);

        this.statusTxt = scene.add.text(400, 540, 'Watch the pattern, then repeat it!', {
            fontSize: '14px', fill: '#aaaaaa', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.statusTxt);

        // ── Skip Puzzle button ──────────────────────────────────────
        const skipBtn = scene.add.text(794, 578, '⏭⏭ Skip Puzzle', {
            fontSize: '11px', fill: '#666666', fontFamily: 'monospace',
            backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
        }).setOrigin(1, 1).setScrollFactor(0).setDepth(310)
            .setInteractive({ useHandCursor: true });
        skipBtn.on('pointerover', () => skipBtn.setStyle({ fill: '#ff8888' }));
        skipBtn.on('pointerout',  () => skipBtn.setStyle({ fill: '#666666' }));
        skipBtn.on('pointerdown', () => this.handleSolved());
        this.objects.push(skipBtn);

        // ── Create 6 color buttons in 3x2 grid ──────────────────────────
        this.buttons = [];
        this.buttonGfx = [];
        const bw = 110, bh = 80, gap = 20;
        const totalW = 3 * bw + 2 * gap;
        const startX = (800 - totalW) / 2;
        const startY = 200;

        for (let i = 0; i < 6; i++) {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const bx = startX + col * (bw + gap);
            const by = startY + row * (bh + gap);

            const g = scene.add.graphics().setScrollFactor(0).setDepth(302);
            this.drawButton(g, bx, by, bw, bh, this.COLORS[i], false);
            this.buttonGfx.push({ gfx: g, x: bx, y: by, w: bw, h: bh });
            this.objects.push(g);

            const label = scene.add.text(bx + bw / 2, by + bh / 2, this.COLOR_NAMES[i], {
                fontSize: '13px', fill: '#ffffff', fontFamily: 'monospace',
                fontStyle: 'bold'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(303);
            this.objects.push(label);

            // Clickable zone
            const zone = scene.add.zone(bx, by, bw, bh)
                .setOrigin(0).setScrollFactor(0).setDepth(305).setInteractive();
            zone.colorIndex = i;
            zone.on('pointerdown', () => {
                if (!this.isShowing && this.playerInput !== null) {
                    this.handleInput(i);
                }
            });
            this.buttons.push(zone);
            this.objects.push(zone);
        }

        // Progress dots
        this.progressDots = [];
        this.progressGfx = scene.add.graphics().setScrollFactor(0).setDepth(302);
        this.objects.push(this.progressGfx);

        this.startNextRound();
    }

    drawButton(g, x, y, w, h, color, lit) {
        g.clear();
        g.fillStyle(lit ? color : Phaser.Display.Color.IntegerToColor(color).darken(60).color, 1);
        g.fillRoundedRect(x, y, w, h, 12);
        g.lineStyle(3, lit ? 0xffffff : color, lit ? 1 : 0.5);
        g.strokeRoundedRect(x, y, w, h, 12);
        if (lit) {
            g.fillStyle(0xffffff, 0.25);
            g.fillRoundedRect(x + 6, y + 6, w - 12, 18, 6);
        }
    }

    flashButton(index, duration = 400) {
        return new Promise(resolve => {
            const { gfx, x, y, w, h } = this.buttonGfx[index];
            this.drawButton(gfx, x, y, w, h, this.COLORS[index], true);
            this.scene.time.delayedCall(duration, () => {
                this.drawButton(gfx, x, y, w, h, this.COLORS[index], false);
                this.scene.time.delayedCall(120, resolve);
            });
        });
    }

    startNextRound() {
        this.round++;
        // Each round adds 1 more step (round 1=3, round 2=4, round 3=5, round 4=6)
        const seqLen = 2 + this.round;
        this.sequence = Array.from({ length: seqLen }, () =>
            Phaser.Math.Between(0, 5)
        );
        this.playerInput = [];
        this.isShowing = true;

        this.roundTxt.setText(`Round ${this.round} / ${this.maxRounds}  —  Watch ${seqLen} colours`);
        this.statusTxt.setText('👁 Watch carefully...');
        this.updateProgressDots();

        // Show sequence with delays
        let delay = 600;
        this.sequence.forEach((colorIdx, i) => {
            this.scene.time.delayedCall(delay + i * 600, async () => {
                await this.flashButton(colorIdx, 400);
                if (i === this.sequence.length - 1) {
                    this.scene.time.delayedCall(300, () => {
                        this.isShowing = false;
                        this.statusTxt.setText('🎮 Your turn! Repeat the pattern');
                    });
                }
            });
        });
    }

    handleInput(colorIdx) {
        this.flashButton(colorIdx, 200);
        this.playerInput.push(colorIdx);
        const pos = this.playerInput.length - 1;

        // Wrong input
        if (this.playerInput[pos] !== this.sequence[pos]) {
            this.statusTxt.setText('❌ Wrong! Starting round again...');
            this.playerInput = null;
            this.scene.time.delayedCall(1000, () => {
                this.playerInput = [];
                this.isShowing = true;
                // Replay same sequence
                let delay = 400;
                this.sequence.forEach((ci, i) => {
                    this.scene.time.delayedCall(delay + i * 600, async () => {
                        await this.flashButton(ci, 400);
                        if (i === this.sequence.length - 1) {
                            this.scene.time.delayedCall(300, () => {
                                this.isShowing = false;
                                this.statusTxt.setText('🎮 Try again!');
                            });
                        }
                    });
                });
            });
            return;
        }

        // Correct so far
        if (this.playerInput.length === this.sequence.length) {
            // Round complete
            if (this.round >= this.maxRounds) {
                this.handleSolved();
            } else {
                this.statusTxt.setText('✅ Round complete! Next round...');
                this.scene.time.delayedCall(1000, () => this.startNextRound());
            }
        }
    }

    updateProgressDots() {
        const g = this.progressGfx;
        g.clear();
        for (let i = 0; i < this.maxRounds; i++) {
            const dx = 400 - (this.maxRounds * 18) / 2 + i * 18;
            const dy = 168;
            g.fillStyle(i < this.round ? 0x00ff88 : 0x444444);
            g.fillCircle(dx, dy, 7);
        }
    }

    handleSolved() {
        if (this.solved) return;
        this.solved = true;
        const win = this.scene.add.text(400, 300, '✅ PATTERN MATCHED!', {
            fontSize: '32px', fill: '#00ff88', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 5,
            backgroundColor: '#00000099',
            padding: { x: 16, y: 8 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(400);

        this.scene.time.delayedCall(1400, () => {
            this.objects.forEach(o => { if (o && o.destroy) o.destroy(); });
            win.destroy();
            this.onSolve();
        });
    }
}