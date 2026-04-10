// src/puzzles/MazePuzzle.js

export class MazePuzzle {
    constructor(scene, onSolve) {
        this.scene = scene;
        this.onSolve = onSolve;
        this.objects = [];
        this.container = null;
        this.keyHandler = null;
    }

    // ── Generate maze using recursive backtracking (DFS) ──────────────
    generateMaze(rows, cols) {
        // Fill everything as walls (1)
        const maze = Array.from({ length: rows }, () => Array(cols).fill(1));

        const carve = (r, c) => {
            const dirs = Phaser.Utils.Array.Shuffle([
                [-2, 0], [2, 0], [0, -2], [0, 2]
            ]);
            dirs.forEach(([dr, dc]) => {
                const nr = r + dr;
                const nc = c + dc;
                if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && maze[nr][nc] === 1) {
                    maze[r + dr / 2][c + dc / 2] = 0; // knock wall between
                    maze[nr][nc] = 0;
                    carve(nr, nc);
                }
            });
        };

        maze[1][1] = 0;
        carve(1, 1);
        return maze;
    }

    // ── Solve maze using BFS ───────────────────────────────────────────
    solveMazeBFS(maze, start, goal) {
        const rows = maze.length;
        const cols = maze[0].length;
        const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
        const prev = Array.from({ length: rows }, () => Array(cols).fill(null));
        const queue = [start];
        visited[start[0]][start[1]] = true;

        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        while (queue.length > 0) {
            const [r, c] = queue.shift();
            if (r === goal[0] && c === goal[1]) {
                // Trace path back
                const path = [];
                let cur = goal;
                while (cur) {
                    path.unshift(cur);
                    cur = prev[cur[0]][cur[1]];
                }
                return path;
            }
            for (const [dr, dc] of dirs) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                    && maze[nr][nc] === 0 && !visited[nr][nc]) {
                    visited[nr][nc] = true;
                    prev[nr][nc] = [r, c];
                    queue.push([nr, nc]);
                }
            }
        }
        return []; // no path found
    }

    open() {
        const scene = this.scene;
        const ROWS = 11, COLS = 11;
        const CELL = 40;
        const offsetX = (800 - COLS * CELL) / 2;
        const offsetY = 80;

        this.maze = this.generateMaze(ROWS, COLS);
        this.playerPos = [1, 1];
        this.goal = [ROWS - 2, COLS - 2];

        this.overlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.88)
            .setScrollFactor(0).setDepth(300);
        this.objects.push(this.overlay);

        // ── Title ────────────────────────────────────────────────────────
        this.titleText = scene.add.text(400, 28, '🧩 MAZE PUZZLE — Level 1', {
            fontSize: '20px', fill: '#ffdd00', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.titleText);

        // ── Algorithm info ───────────────────────────────────────────────
        this.algoText = scene.add.text(400, 54, 'Generated: Recursive Backtracking (DFS) | Solved: BFS', {
            fontSize: '11px', fill: '#aaaaff', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.algoText);

        this.hintText = scene.add.text(400, 555, 'Arrow Keys to move  |  Press H for hint (BFS path)', {
            fontSize: '12px', fill: '#888888', fontFamily: 'monospace'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(301);
        this.objects.push(this.hintText);

        // ── Skip Puzzle button ──────────────────────────────────────
        this.skipBtn = scene.add.text(794, 578, '⏭⏭ Skip Puzzle', {
            fontSize: '11px', fill: '#666666', fontFamily: 'monospace',
            backgroundColor: '#000000aa', padding: { x: 6, y: 3 }
        }).setOrigin(1, 1).setScrollFactor(0).setDepth(310)
            .setInteractive({ useHandCursor: true });
        this.skipBtn.on('pointerover', () => this.skipBtn.setStyle({ fill: '#ff8888' }));
        this.skipBtn.on('pointerout',  () => this.skipBtn.setStyle({ fill: '#666666' }));
        this.skipBtn.on('pointerdown', () => this.handleSolved());
        this.objects.push(this.skipBtn);

        // ── Draw maze ────────────────────────────────────────────────────
        this.gfx = scene.add.graphics().setScrollFactor(0).setDepth(301);
        this.dotGfx = scene.add.graphics().setScrollFactor(0).setDepth(302);
        this.pathGfx = scene.add.graphics().setScrollFactor(0).setDepth(301);

        this.drawMaze(CELL, offsetX, offsetY);
        this.drawDot(CELL, offsetX, offsetY);

        // ── Keyboard handler ─────────────────────────────────────────────
        this.keyHandler = (e) => {
            if (e.key === 'h' || e.key === 'H') {
                this.showHint(CELL, offsetX, offsetY);
                return;
            }
            const moves = {
                ArrowUp: [-1, 0], ArrowDown: [1, 0],
                ArrowLeft: [0, -1], ArrowRight: [0, 1],
                w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1]
            };
            const dir = moves[e.key];
            if (!dir) return;

            const [nr, nc] = [this.playerPos[0] + dir[0], this.playerPos[1] + dir[1]];
            if (this.maze[nr]?.[nc] === 0) {
                this.playerPos = [nr, nc];
                this.pathGfx.clear(); // clear hint on move
                this.drawDot(CELL, offsetX, offsetY);

                if (nr === this.goal[0] && nc === this.goal[1]) {
                    this.handleSolved();
                }
            }
        };
        scene.input.keyboard.on('keydown', this.keyHandler);
    }

    drawMaze(CELL, offsetX, offsetY) {
        const g = this.gfx;
        g.clear();
        const ROWS = this.maze.length;
        const COLS = this.maze[0].length;

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const x = offsetX + c * CELL;
                const y = offsetY + r * CELL;
                if (this.maze[r][c] === 1) {
                    g.fillStyle(0x334477);
                    g.fillRect(x, y, CELL, CELL);
                    g.lineStyle(1, 0x223355);
                    g.strokeRect(x, y, CELL, CELL);
                } else {
                    g.fillStyle(0x111122);
                    g.fillRect(x, y, CELL, CELL);
                }
            }
        }

        // Start marker
        g.fillStyle(0x00ff88, 0.4);
        g.fillRect(offsetX + 1 * CELL, offsetY + 1 * CELL, CELL, CELL);

        // Goal marker
        g.fillStyle(0xffdd00, 0.5);
        const [gr, gc] = this.goal;
        g.fillRect(offsetX + gc * CELL, offsetY + gr * CELL, CELL, CELL);
        g.fillStyle(0xffdd00);
        g.fillTriangle(
            offsetX + gc * CELL + CELL / 2, offsetY + gr * CELL + 6,
            offsetX + gc * CELL + 8, offsetY + gr * CELL + CELL - 8,
            offsetX + gc * CELL + CELL - 8, offsetY + gr * CELL + CELL - 8
        );
    }

    drawDot(CELL, offsetX, offsetY) {
        const g = this.dotGfx;
        g.clear();
        const [r, c] = this.playerPos;
        const cx = offsetX + c * CELL + CELL / 2;
        const cy = offsetY + r * CELL + CELL / 2;

        // Glow
        g.fillStyle(0x00ff88, 0.25);
        g.fillCircle(cx, cy, CELL / 2);
        // Dot
        g.fillStyle(0x00ff88);
        g.fillCircle(cx, cy, CELL / 2 - 8);
    }

    showHint(CELL, offsetX, offsetY) {
        const path = this.solveMazeBFS(this.maze, this.playerPos, this.goal);
        const g = this.pathGfx;
        g.clear();
        g.lineStyle(3, 0xff8800, 0.7);
        if (path.length > 1) {
            g.beginPath();
            const [sr, sc] = path[0];
            g.moveTo(offsetX + sc * CELL + CELL / 2, offsetY + sr * CELL + CELL / 2);
            for (let i = 1; i < path.length; i++) {
                const [pr, pc] = path[i];
                g.lineTo(offsetX + pc * CELL + CELL / 2, offsetY + pr * CELL + CELL / 2);
            }
            g.strokePath();
        }
    }

    handleSolved() {
        if (this.solved) return;
        this.solved = true;
        this.scene.input.keyboard.off('keydown', this.keyHandler);

        const win = this.scene.add.text(400, 295, '✅ MAZE SOLVED!', {
            fontSize: '32px', fill: '#00ff88', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 5,
            backgroundColor: '#00000099',
            padding: { x: 16, y: 8 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(400);

        this.scene.time.delayedCall(1400, () => {
            [this.overlay, this.titleText, this.algoText,
            this.hintText, this.gfx, this.dotGfx, this.pathGfx, this.skipBtn, win]
                .forEach(o => { if (o && o.destroy) o.destroy(); });
            this.onSolve();
        });
    }
}