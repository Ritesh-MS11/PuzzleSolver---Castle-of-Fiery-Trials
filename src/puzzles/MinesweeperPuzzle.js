// src/puzzles/MinesweeperPuzzle.js

export class MinesweeperPuzzle {
    constructor(scene, onSolve) {
        this.scene = scene;
        this.onSolve = onSolve;
        this.objects = [];
        this.ROWS = 8;
        this.COLS = 8;
        this.MINES = 10;
        this.cellSize = 52;
        this.gameOver = false;
    }

    // ── Place mines avoiding firstClick cell and its neighbours ───────
    placeMines(safeR, safeC) {
        const safe = new Set();
        for (let dr = -1; dr <= 1; dr++)
            for (let dc = -1; dc <= 1; dc++)
                safe.add(`${safeR + dr},${safeC + dc}`);

        const mines = new Set();
        while (mines.size < this.MINES) {
            const r = Phaser.Math.Between(0, this.ROWS - 1);
            const c = Phaser.Math.Between(0, this.COLS - 1);
            const key = `${r},${c}`;
            if (!safe.has(key)) mines.add(key);
        }
        return mines;
    }

    // ── Count mines around a cell ─────────────────────────────────────
    countAdjacent(r, c) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++)
            for (let dc = -1; dc <= 1; dc++) {
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < this.ROWS && nc >= 0 && nc < this.COLS)
                    if (this.mines.has(`${nr},${nc}`)) count++;
            }
        return count;
    }

    // ── Constraint propagation solver (for hint) ─────────────────────
    // Identifies cells that are definitely safe or definitely mines
    // by treating each revealed number as a constraint:
    // "exactly N of my hidden neighbours are mines"
    constraintSolve() {
        const safe = new Set();
        const mine = new Set();

        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                if (!this.revealed[r][c] || this.adjacent[r][c] === 0) continue;

                const hiddenNeighbours = [];
                const flaggedNeighbours = [];

                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr < 0 || nr >= this.ROWS || nc < 0 || nc >= this.COLS) continue;
                        if (dr === 0 && dc === 0) continue;
                        if (this.flagged[nr][nc]) flaggedNeighbours.push(`${nr},${nc}`);
                        else if (!this.revealed[nr][nc]) hiddenNeighbours.push(`${nr},${nc}`);
                    }
                }

                const remaining = this.adjacent[r][c] - flaggedNeighbours.length;

                // All hidden neighbours must be mines
                if (remaining === hiddenNeighbours.length && hiddenNeighbours.length > 0) {
                    hiddenNeighbours.forEach(k => mine.add(k));
                }
                // All mines are accounted for — remaining hidden are safe
                if (remaining === 0 && hiddenNeighbours.length > 0) {
                    hiddenNeighbours.forEach(k => safe.add(k));
                }
            }
        }
        return { safe, mine };
    }

    open() {
        const scene = this.scene;
        const CS = this.cellSize;
        const totalW = this.COLS * CS;
        const totalH = this.ROWS * CS;
        const offsetX = (800 - totalW) / 2;
        const offsetY = (600 - totalH) / 2 + 15;

        // State arrays
        this.revealed = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(false));
        this.flagged = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(false));
        this.adjacent = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(0));
        this.mines = null; // placed on first click
        this.firstClick = true;

        // ── Overlay ──────────────────────────────────────────────────────
        this.overlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.92)
            .setScrollFactor(0).setDepth(300);
        this.objects.push(this.overlay);

        const tit = scene.add.text(400, 16, '🧩 MINESWEEPER — Level 5', {
            fontSize: '19px', fill: '#ffdd00', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(tit);

        const info = scene.add.text(400, 40, 'Algorithm: Constraint Propagation solver  |  Left=reveal  Right=flag  H=hint', {
            fontSize: '9px', fill: '#aaaaff', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(info);

        this.mineTxt = scene.add.text(400, 562, `💣 Mines: ${this.MINES}  |  Flags: 0`, {
            fontSize: '13px', fill: '#ff8888', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.mineTxt);

        this.statusTxt = scene.add.text(400, 580, 'Left-click to reveal · Right-click to flag', {
            fontSize: '11px', fill: '#888888', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.statusTxt);

        // ── Grid graphics ────────────────────────────────────────────────
        this.boardGfx = scene.add.graphics().setScrollFactor(0).setDepth(302);
        this.textLayer = [];
        this.objects.push(this.boardGfx);

        this.offsetX = offsetX;
        this.offsetY = offsetY;

        this.drawBoard();
        this.createZones(offsetX, offsetY, CS);

        // ── Skip Puzzle button ──────────────────────────────────────────────
        this.skipBtn = scene.add.text(794, 578, '⏭⏭ Skip Puzzle', {
            fontSize: '11px', fill: '#666666', fontFamily: 'monospace',
            backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
        }).setOrigin(1, 1).setScrollFactor(0).setDepth(310)
            .setInteractive({ useHandCursor: true });
        this.skipBtn.on('pointerover', () => this.skipBtn.setStyle({ fill: '#ff8888' }));
        this.skipBtn.on('pointerout',  () => this.skipBtn.setStyle({ fill: '#666666' }));
        this.skipBtn.on('pointerdown', () => this.handleSolved());
        this.objects.push(this.skipBtn);

        // Hint key
        this.keyHandler = (e) => {
            if (e.key === 'h' || e.key === 'H') this.showHint();
        };
        scene.input.keyboard.on('keydown', this.keyHandler);
    }

    drawBoard() {
        const g = this.boardGfx;
        const CS = this.cellSize;
        const NUM_COLORS = ['', '#4488ff', '#44cc44', '#ff4444',
            '#8800cc', '#cc0000', '#00cccc', '#000000', '#888888'];

        // Clear text layer
        this.textLayer.forEach(t => t.destroy());
        this.textLayer = [];

        g.clear();

        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                const x = this.offsetX + c * CS;
                const y = this.offsetY + r * CS;
                const isRev = this.revealed[r][c];
                const isFlag = this.flagged[r][c];

                if (isRev) {
                    const isMine = this.mines?.has(`${r},${c}`);
                    g.fillStyle(isMine ? 0x550000 : 0x1a1a2e);
                    g.fillRect(x, y, CS, CS);
                    g.lineStyle(1, 0x333355);
                    g.strokeRect(x, y, CS, CS);

                    if (isMine) {
                        const t = this.scene.add.text(x + CS / 2, y + CS / 2, '💣', {
                            fontSize: '22px'
                        }).setOrigin(0.5).setScrollFactor(0).setDepth(304);
                        this.textLayer.push(t);
                    } else if (this.adjacent[r][c] > 0) {
                        const n = this.adjacent[r][c];
                        const t = this.scene.add.text(x + CS / 2, y + CS / 2, String(n), {
                            fontSize: '20px', fill: NUM_COLORS[n] || '#ffffff',
                            fontFamily: 'monospace', fontStyle: 'bold'
                        }).setOrigin(0.5).setScrollFactor(0).setDepth(304);
                        this.textLayer.push(t);
                    }
                } else {
                    // Unrevealed
                    g.fillStyle(isFlag ? 0x1a0a2e : 0x2a2a4a);
                    g.fillRect(x, y, CS, CS);
                    g.lineStyle(2, isFlag ? 0xaa44ff : 0x4444aa);
                    g.strokeRect(x, y, CS, CS);

                    // Bevel
                    g.lineStyle(1, 0x5555aa, 0.5);
                    g.beginPath();
                    g.moveTo(x + 2, y + CS - 2);
                    g.lineTo(x + 2, y + 2);
                    g.lineTo(x + CS - 2, y + 2);
                    g.strokePath();

                    if (isFlag) {
                        const t = this.scene.add.text(x + CS / 2, y + CS / 2, '🚩', {
                            fontSize: '20px'
                        }).setOrigin(0.5).setScrollFactor(0).setDepth(304);
                        this.textLayer.push(t);
                    }
                }
            }
        }

        // Update flag counter
        const flagCount = this.flagged.flat().filter(Boolean).length;
        this.mineTxt?.setText(`💣 Mines: ${this.MINES}  |  Flags: ${flagCount}`);
    }

    createZones(offsetX, offsetY, CS) {
        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                const x = offsetX + c * CS;
                const y = offsetY + r * CS;

                const zone = this.scene.add.zone(x, y, CS, CS)
                    .setOrigin(0).setScrollFactor(0).setDepth(305).setInteractive();

                zone.on('pointerdown', (ptr) => {
                    if (this.gameOver) return;
                    if (ptr.rightButtonDown()) {
                        this.handleFlag(r, c);
                    } else {
                        this.handleReveal(r, c);
                    }
                });
                this.objects.push(zone);
            }
        }
    }

    handleReveal(r, c) {
        if (this.revealed[r][c] || this.flagged[r][c] || this.gameOver) return;

        // First click — place mines now (guaranteed safe first click)
        if (this.firstClick) {
            this.firstClick = false;
            this.mines = this.placeMines(r, c);
            // Pre-compute adjacency
            for (let i = 0; i < this.ROWS; i++)
                for (let j = 0; j < this.COLS; j++)
                    this.adjacent[i][j] = this.countAdjacent(i, j);
        }

        if (this.mines.has(`${r},${c}`)) {
            // Hit a mine — reveal all mines, game over
            this.gameOver = true;
            this.mines.forEach(key => {
                const [mr, mc] = key.split(',').map(Number);
                this.revealed[mr][mc] = true;
            });
            this.drawBoard();
            this.statusTxt.setText('💥 BOOM! Press H for hint next time');
            this.scene.time.delayedCall(1800, () => {
                // Reset and let player try again
                this.gameOver = false;
                this.firstClick = true;
                this.mines = null;
                this.revealed = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(false));
                this.flagged = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(false));
                this.adjacent = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(0));
                this.drawBoard();
                this.statusTxt.setText('Left-click to reveal · Right-click to flag');
            });
            return;
        }

        // BFS flood-fill reveal (same as standard minesweeper)
        const queue = [[r, c]];
        while (queue.length > 0) {
            const [cr, cc] = queue.shift();
            if (cr < 0 || cr >= this.ROWS || cc < 0 || cc >= this.COLS) continue;
            if (this.revealed[cr][cc] || this.flagged[cr][cc]) continue;
            this.revealed[cr][cc] = true;
            if (this.adjacent[cr][cc] === 0) {
                for (let dr = -1; dr <= 1; dr++)
                    for (let dc = -1; dc <= 1; dc++)
                        queue.push([cr + dr, cc + dc]);
            }
        }

        this.drawBoard();
        this.checkWin();
    }

    handleFlag(r, c) {
        if (this.revealed[r][c] || this.gameOver) return;
        this.flagged[r][c] = !this.flagged[r][c];
        this.drawBoard();
        this.checkWin();
    }

    checkWin() {
        // Win condition: all non-mine cells revealed
        if (!this.mines) return;
        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                if (!this.mines.has(`${r},${c}`) && !this.revealed[r][c]) return;
            }
        }
        this.handleSolved();
    }

    showHint() {
        if (this.firstClick || this.gameOver) return;
        const { safe, mine } = this.constraintSolve();

        const g = this.boardGfx;
        const CS = this.cellSize;

        // Highlight safe cells in green, deduced mines in red
        safe.forEach(key => {
            const [r, c] = key.split(',').map(Number);
            if (!this.revealed[r][c] && !this.flagged[r][c]) {
                const x = this.offsetX + c * CS;
                const y = this.offsetY + r * CS;
                g.fillStyle(0x00ff88, 0.35);
                g.fillRect(x + 2, y + 2, CS - 4, CS - 4);
            }
        });

        mine.forEach(key => {
            const [r, c] = key.split(',').map(Number);
            if (!this.revealed[r][c] && !this.flagged[r][c]) {
                const x = this.offsetX + c * CS;
                const y = this.offsetY + r * CS;
                g.fillStyle(0xff4444, 0.35);
                g.fillRect(x + 2, y + 2, CS - 4, CS - 4);
            }
        });

        // Clear hint after 2.5s
        this.scene.time.delayedCall(2500, () => this.drawBoard());
    }

    handleSolved() {
        this.gameOver = true;
        this.scene.input.keyboard.off('keydown', this.keyHandler);

        const win = this.scene.add.text(400, 300, '✅ BOARD CLEARED!', {
            fontSize: '32px', fill: '#00ff88', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 5,
            backgroundColor: '#00000099',
            padding: { x: 16, y: 8 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(310);

        this.scene.time.delayedCall(1000, () => {
            // Destroy the win text
            if (win && win.active) win.destroy();

            // Destroy all tracked objects (overlay, title, grid, zones, skipBtn, etc.)
            this.textLayer.forEach(t => { if (t && t.active) t.destroy(); });
            this.objects.forEach(o => { if (o && o.active) o.destroy(); });

            // Call the onSolve callback to proceed to boss
            this.onSolve();
        });
    }
}