// src/puzzles/SudokuPuzzle.js

export class SudokuPuzzle {
    constructor(scene, onSolve) {
        this.scene = scene;
        this.onSolve = onSolve;
        // 6x6 sudoku: 6 rows, 6 cols, 2x3 boxes
        this.ROWS = 6;
        this.COLS = 6;
        this.BOX_ROWS = 2;
        this.BOX_COLS = 3;
        this.selected = null;
        this.allObjects = [];
    }

    // ── Check if placing num at (r,c) is valid ────────────────────────
    isValid(board, r, c, num) {
        // Row check
        if (board[r].includes(num)) return false;
        // Col check
        if (board.map(row => row[c]).includes(num)) return false;
        // 2x3 box check
        const boxR = Math.floor(r / this.BOX_ROWS) * this.BOX_ROWS;
        const boxC = Math.floor(c / this.BOX_COLS) * this.BOX_COLS;
        for (let i = boxR; i < boxR + this.BOX_ROWS; i++) {
            for (let j = boxC; j < boxC + this.BOX_COLS; j++) {
                if (board[i][j] === num) return false;
            }
        }
        return true;
    }

    // ── Solve board using backtracking ────────────────────────────────
    solve(board) {
        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                if (board[r][c] === 0) {
                    const nums = Phaser.Utils.Array.Shuffle([1, 2, 3, 4, 5, 6]);
                    for (const num of nums) {
                        if (this.isValid(board, r, c, num)) {
                            board[r][c] = num;
                            if (this.solve(board)) return true;
                            board[r][c] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    // ── Generate puzzle by solving blank board then removing cells ─────
    generatePuzzle() {
        const full = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(0));
        this.solve(full);
        this.solution = full.map(r => [...r]);

        // Remove ~18 cells (out of 36) leaving ~18 clues
        const puzzle = full.map(r => [...r]);
        let removed = 0;
        const cells = [];
        for (let r = 0; r < this.ROWS; r++)
            for (let c = 0; c < this.COLS; c++)
                cells.push([r, c]);

        Phaser.Utils.Array.Shuffle(cells);
        for (const [r, c] of cells) {
            if (removed >= 18) break;
            puzzle[r][c] = 0;
            removed++;
        }
        return puzzle;
    }

    open() {
        const scene = this.scene;
        const CELL = 62;
        const offsetX = (800 - this.COLS * CELL) / 2;
        const offsetY = 100;

        this.puzzle = this.generatePuzzle();
        this.board = this.puzzle.map(r => [...r]);
        this.given = this.puzzle.map(r => r.map(v => v !== 0));

        // ── Overlay ──────────────────────────────────────────────────────
        this.overlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.9)
            .setScrollFactor(0).setDepth(300);

        const t1 = scene.add.text(400, 28, '🧩 SUDOKU PUZZLE — Level 2', {
            fontSize: '20px', fill: '#ffdd00', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

        const t2 = scene.add.text(400, 54, 'Algorithm: Backtracking with constraint checking | 6×6 grid, 2×3 boxes', {
            fontSize: '10px', fill: '#aaaaff', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

        const t3 = scene.add.text(400, 555, 'Click a cell → Press 1-6 to fill  |  H = show solution', {
            fontSize: '12px', fill: '#888888', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);

        this.gfx = scene.add.graphics().setScrollFactor(0).setDepth(301);
        this.allObjects = [this.overlay, t1, t2, t3];
        this.zoneObjects = []; // kept separate — never destroyed on redraw

        // ── Skip Puzzle button (survives redraws — stored outside allObjects) ──
        this.skipBtn = scene.add.text(794, 578, '⏭⏭ Skip Puzzle', {
            fontSize: '11px', fill: '#666666', fontFamily: 'monospace',
            backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
        }).setOrigin(1, 1).setScrollFactor(0).setDepth(310)
            .setInteractive({ useHandCursor: true });
        this.skipBtn.on('pointerover', () => this.skipBtn.setStyle({ fill: '#ff8888' }));
        this.skipBtn.on('pointerout',  () => this.skipBtn.setStyle({ fill: '#666666' }));
        this.skipBtn.on('pointerdown', () => this.handleSolved());

        this.drawBoard(CELL, offsetX, offsetY);
        this.createCellInteraction(CELL, offsetX, offsetY);

        // Key input
        this.keyHandler = (e) => {
            if ((e.key === 'h' || e.key === 'H') && this.selected) {
                const [sr, sc] = this.selected;
                if (!this.given[sr][sc]) {
                    this.board[sr][sc] = this.solution[sr][sc];
                    this.redrawBoard(CELL, offsetX, offsetY);
                    this.checkWin(CELL, offsetX, offsetY);
                }
                return;
            }
            if (!this.selected) return;
            const [sr, sc] = this.selected;
            if (this.given[sr][sc]) return;
            const n = parseInt(e.key);
            if (n >= 1 && n <= 6) {
                this.board[sr][sc] = n;
                this.redrawBoard(CELL, offsetX, offsetY);
                this.checkWin(CELL, offsetX, offsetY);
            }
            if (e.key === 'Backspace' || e.key === 'Delete') {
                this.board[sr][sc] = 0;
                this.redrawBoard(CELL, offsetX, offsetY);
            }
        };
        scene.input.keyboard.on('keydown', this.keyHandler);
    }

    drawBoard(CELL, offsetX, offsetY) {
        const g = this.gfx;
        g.clear();

        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                const x = offsetX + c * CELL;
                const y = offsetY + r * CELL;

                // Cell background
                const isSelected = this.selected && this.selected[0] === r && this.selected[1] === c;
                const isGiven = this.given[r][c];
                const val = this.board[r][c];
                const isError = val !== 0 && val !== this.solution[r][c];

                if (isSelected) g.fillStyle(0x334488);
                else if (isGiven) g.fillStyle(0x1a1a3a);
                else if (isError) g.fillStyle(0x3a0000);
                else g.fillStyle(0x111133);

                g.fillRect(x, y, CELL, CELL);

                // Box borders (thicker)
                const boxBorderR = (r % this.BOX_ROWS === 0);
                const boxBorderC = (c % this.BOX_COLS === 0);
                g.lineStyle(boxBorderR || r === 0 ? 3 : 1,
                    boxBorderR || r === 0 ? 0x8888ff : 0x444466);
                g.strokeRect(x, y, CELL, CELL);
            }
        }

        // Draw numbers
        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                const val = this.board[r][c];
                if (val === 0) continue;
                const x = offsetX + c * CELL + CELL / 2;
                const y = offsetY + r * CELL + CELL / 2;
                const isGiven = this.given[r][c];
                const isError = !isGiven && val !== this.solution[r][c];
                const color = isGiven ? '#ffffff' : isError ? '#ff4444' : '#00ff88';

                const txt = this.scene.add.text(x, y, String(val), {
                    fontSize: '26px', fill: color, fontFamily: 'monospace',
                    fontStyle: isGiven ? 'bold' : 'normal'
                }).setOrigin(0.5).setScrollFactor(0).setDepth(302);
                this.allObjects.push(txt);
            }
        }
    }

    redrawBoard(CELL, offsetX, offsetY) {
        // Destroy only visual text objects — zones are kept alive in zoneObjects
        this.allObjects.forEach(o => { if (o !== this.overlay && o.destroy) o.destroy(); });
        this.allObjects = [this.overlay];
        this.drawBoard(CELL, offsetX, offsetY);
    }

    createCellInteraction(CELL, offsetX, offsetY) {
        for (let r = 0; r < this.ROWS; r++) {
            for (let c = 0; c < this.COLS; c++) {
                const x = offsetX + c * CELL;
                const y = offsetY + r * CELL;
                const zone = this.scene.add.zone(x, y, CELL, CELL)
                    .setOrigin(0).setScrollFactor(0).setDepth(305).setInteractive();
                zone.on('pointerdown', () => {
                    this.selected = [r, c];
                    this.redrawBoard(CELL, offsetX, offsetY);
                });
                // Store in zoneObjects — NOT allObjects — so redrawBoard never destroys them
                this.zoneObjects.push(zone);
            }
        }
    }

    checkWin(CELL, offsetX, offsetY) {
        for (let r = 0; r < this.ROWS; r++)
            for (let c = 0; c < this.COLS; c++)
                if (this.board[r][c] !== this.solution[r][c]) return;
        this.handleSolved();
    }

    handleSolved() {
        this.scene.input.keyboard.off('keydown', this.keyHandler);
        if (this.skipBtn && this.skipBtn.destroy) this.skipBtn.destroy();

        const win = this.scene.add.text(400, 300, '✅ SUDOKU SOLVED!', {
            fontSize: '32px', fill: '#00ff88', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 5,
            backgroundColor: '#00000099',
            padding: { x: 16, y: 8 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(310);

        this.scene.time.delayedCall(1400, () => {
            this.allObjects.forEach(o => { if (o && o.destroy) o.destroy(); });
            this.zoneObjects.forEach(o => { if (o && o.destroy) o.destroy(); });
            [this.gfx, win].forEach(o => { if (o && o.destroy) o.destroy(); });
            this.onSolve();
        });
    }
}