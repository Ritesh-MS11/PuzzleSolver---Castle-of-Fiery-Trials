// src/puzzles/MemoryPuzzle.js

export class MemoryPuzzle {
    constructor(scene, onSolve) {
        this.scene = scene;
        this.onSolve = onSolve;
        this.objects = [];
        // 4x4 grid = 16 cards = 8 pairs
        this.ROWS = 4;
        this.COLS = 4;
        this.SYMBOLS = ['🔥', '💎', '⚡', '🌀', '☠', '🎯', '🔮', '🌙'];
    }

    generateCards() {
        // Each symbol appears exactly twice
        const pairs = [...this.SYMBOLS, ...this.SYMBOLS];
        Phaser.Utils.Array.Shuffle(pairs);
        return pairs;
    }

    open() {
        const scene = this.scene;
        const CW = 80, CH = 80, GAP = 10;
        const totalW = this.COLS * CW + (this.COLS - 1) * GAP;
        const totalH = this.ROWS * CH + (this.ROWS - 1) * GAP;
        const startX = (800 - totalW) / 2;
        const startY = (600 - totalH) / 2 + 20;

        this.cards = this.generateCards();
        this.flipped = Array(16).fill(false);
        this.matched = Array(16).fill(false);
        this.selected = [];
        this.locked = false;
        this.matchedCount = 0;

        // ── Overlay ──────────────────────────────────────────────────────
        this.overlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.9)
            .setScrollFactor(0).setDepth(300);
        this.objects.push(this.overlay);

        const tit = scene.add.text(400, 28, '🧩 MEMORY PUZZLE — Level 4', {
            fontSize: '20px', fill: '#ffdd00', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(tit);

        const info = scene.add.text(400, 54, 'Algorithm: Random pair placement | Match all 8 pairs to win', {
            fontSize: '10px', fill: '#aaaaff', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(info);

        this.pairsTxt = scene.add.text(400, 555, 'Pairs found: 0 / 8', {
            fontSize: '14px', fill: '#aaaaaa', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.pairsTxt);

        // Preview phase — show all cards briefly
        this.statusTxt = scene.add.text(400, 80, '👁 Memorise the cards! (3s)', {
            fontSize: '14px', fill: '#ffdd00', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.statusTxt);

        // ── Skip Puzzle button ──────────────────────────────────────────────
        const skipBtn = scene.add.text(794, 578, '⏭⏭ Skip Puzzle', {
            fontSize: '11px', fill: '#666666', fontFamily: 'monospace',
            backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
        }).setOrigin(1, 1).setScrollFactor(0).setDepth(310)
            .setInteractive({ useHandCursor: true });
        skipBtn.on('pointerover', () => skipBtn.setStyle({ fill: '#ff8888' }));
        skipBtn.on('pointerout',  () => skipBtn.setStyle({ fill: '#666666' }));
        skipBtn.on('pointerdown', () => this.handleSolved());
        this.objects.push(skipBtn);


        // ── Draw cards ───────────────────────────────────────────────────
        this.cardGfxList = [];
        this.cardTextList = [];
        this.cardZones = [];

        for (let i = 0; i < 16; i++) {
            const col = i % this.COLS;
            const row = Math.floor(i / this.COLS);
            const cx = startX + col * (CW + GAP);
            const cy = startY + row * (CH + GAP);

            const g = scene.add.graphics().setScrollFactor(0).setDepth(302);
            this.cardGfxList.push({ g, cx, cy });
            this.objects.push(g);

            const txt = scene.add.text(cx + CW / 2, cy + CH / 2, this.cards[i], {
                fontSize: '30px'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(303);
            this.cardTextList.push(txt);
            this.objects.push(txt);

            this.drawCard(i, true); // show face during preview
        }

        // After 3s, flip all face-down and let player start
        scene.time.delayedCall(3000, () => {
            for (let i = 0; i < 16; i++) this.drawCard(i, false);
            this.statusTxt.setText('🎮 Find the matching pairs!');
            this.enableCards(startX, startY, CW, CH, GAP);
        });
    }

    drawCard(index, faceUp) {
        const { g, cx, cy } = this.cardGfxList[index];
        const CW = 80, CH = 80;
        g.clear();

        if (faceUp || this.flipped[index] || this.matched[index]) {
            // Face up
            const isMatched = this.matched[index];
            g.fillStyle(isMatched ? 0x1a3a1a : 0x1a1a3a);
            g.fillRoundedRect(cx, cy, CW, CH, 10);
            g.lineStyle(3, isMatched ? 0x00ff88 : 0x8888ff);
            g.strokeRoundedRect(cx, cy, CW, CH, 10);
            this.cardTextList[index].setVisible(true);
        } else {
            // Face down
            g.fillStyle(0x333366);
            g.fillRoundedRect(cx, cy, CW, CH, 10);
            g.lineStyle(2, 0x555599);
            g.strokeRoundedRect(cx, cy, CW, CH, 10);
            // Pattern on back
            g.fillStyle(0x444488, 0.5);
            g.fillRoundedRect(cx + 8, cy + 8, CW - 16, CH - 16, 6);
            g.fillStyle(0x6666aa, 0.4);
            g.fillCircle(cx + CW / 2, cy + CH / 2, 18);
            this.cardTextList[index].setVisible(false);
        }
    }

    enableCards(startX, startY, CW, CH, GAP) {
        for (let i = 0; i < 16; i++) {
            const col = i % this.COLS;
            const row = Math.floor(i / this.COLS);
            const cx = startX + col * (CW + GAP);
            const cy = startY + row * (CH + GAP);

            const zone = this.scene.add.zone(cx, cy, CW, CH)
                .setOrigin(0).setScrollFactor(0).setDepth(305).setInteractive();

            zone.cardIndex = i;
            zone.on('pointerdown', () => this.handleCardClick(i));
            this.cardZones.push(zone);
            this.objects.push(zone);
        }
    }

    handleCardClick(index) {
        if (this.locked) return;
        if (this.matched[index]) return;
        if (this.flipped[index]) return;
        if (this.selected.length >= 2) return;

        this.flipped[index] = true;
        this.drawCard(index, true);
        this.selected.push(index);

        if (this.selected.length === 2) {
            this.locked = true;
            const [a, b] = this.selected;

            if (this.cards[a] === this.cards[b]) {
                // Match!
                this.matched[a] = true;
                this.matched[b] = true;
                this.matchedCount++;
                this.pairsTxt.setText(`Pairs found: ${this.matchedCount} / 8`);
                this.drawCard(a, true);
                this.drawCard(b, true);
                this.selected = [];
                this.locked = false;

                if (this.matchedCount === 8) {
                    this.handleSolved();
                }
            } else {
                // No match — flip back after delay
                this.scene.time.delayedCall(900, () => {
                    this.flipped[a] = false;
                    this.flipped[b] = false;
                    this.drawCard(a, false);
                    this.drawCard(b, false);
                    this.selected = [];
                    this.locked = false;
                });
            }
        }
    }

    handleSolved() {
        if (this.solved) return;
        this.solved = true;
        const win = this.scene.add.text(400, 300, '✅ ALL PAIRS MATCHED!', {
            fontSize: '30px', fill: '#00ff88', fontFamily: 'monospace',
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