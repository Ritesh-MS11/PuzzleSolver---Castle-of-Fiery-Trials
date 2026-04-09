// src/utils/PuzzleManager.js
// Handles opening/closing any puzzle overlay and showing the algorithm
// info card. Each Level calls PuzzleManager.open(puzzleInstance) when
// the player touches the exit door.

import { MazePuzzle } from '../puzzles/MazePuzzle.js';
import { SudokuPuzzle } from '../puzzles/SudokuPuzzle.js';
import { PatternPuzzle } from '../puzzles/PatternPuzzle.js';
import { MemoryPuzzle } from '../puzzles/MemoryPuzzle.js';
import { MinesweeperPuzzle } from '../puzzles/MinesweeperPuzzle.js';

// ── Algorithm metadata shown in the info card ─────────────────────────
const ALGO_INFO = {
    maze: {
        name: 'Maze — BFS Solver',
        gen: 'Generated via Recursive Backtracking (DFS)',
        solve: 'Solved with Breadth-First Search (BFS)',
        complexity: 'O(R × C) time & space',
        hint: 'Press H to reveal the BFS shortest path'
    },
    sudoku: {
        name: 'Sudoku — Backtracking',
        gen: 'Full board generated, then 18 cells removed',
        solve: 'Solved with constraint-checking backtracking',
        complexity: 'O(9^m) worst case, m = empty cells',
        hint: 'Press H to fill the selected cell with the correct value'
    },
    pattern: {
        name: 'Pattern Matching — Sequence Validation',
        gen: 'Sequence grows each round (+1 colour per round)',
        solve: 'Exact index-by-index comparison of player vs sequence',
        complexity: 'O(n) per input check, n = sequence length',
        hint: 'Watch the sequence carefully — no skip penalty for mistakes'
    },
    memory: {
        name: 'Memory — Random Pair Placement',
        gen: '8 symbol pairs shuffled into a 4×4 grid',
        solve: 'Match all 8 pairs to win',
        complexity: 'O(1) match check — pure memory skill',
        hint: 'Cards are shown for 3 seconds at start — memorise them!'
    },
    minesweeper: {
        name: 'Minesweeper — Constraint Propagation',
        gen: '10 mines placed avoiding first-click cell + neighbours',
        solve: 'Constraint solver deduces safe/mine cells from number clues',
        complexity: 'O(R × C × neighbours) per hint pass',
        hint: 'Press H — green cells are safe, red cells are mines'
    }
};

// ── Map level number → puzzle class & algo key ────────────────────────
const LEVEL_PUZZLE = {
    1: { Class: MazePuzzle, key: 'maze' },
    2: { Class: SudokuPuzzle, key: 'sudoku' },
    3: { Class: PatternPuzzle, key: 'pattern' },
    4: { Class: MemoryPuzzle, key: 'memory' },
    5: { Class: MinesweeperPuzzle, key: 'minesweeper' }
};

export class PuzzleManager {
    /**
     * @param {Phaser.Scene} scene  - the active Level scene
     * @param {number}       level  - 1–5
     * @param {Function}     onSolve - callback when puzzle is solved
     */
    constructor(scene, level, onSolve) {
        this.scene = scene;
        this.level = level;
        this.onSolve = onSolve;
        this.infoObjects = [];
    }

    // ── Open the puzzle for this level ───────────────────────────────────
    open() {
        const entry = LEVEL_PUZZLE[this.level];
        if (!entry) {
            console.warn(`PuzzleManager: no puzzle defined for level ${this.level}`);
            this.onSolve();
            return;
        }

        // Pause the platformer physics / player input
        this.scene.physics.pause();
        this.scene.isInPuzzle = true;

        // Show algorithm info card (top of screen, above puzzle overlay)
        this._showInfoCard(entry.key);

        // Instantiate and open the puzzle
        // The puzzle calls onSolve() when completed
        this.puzzle = new entry.Class(this.scene, () => this._onPuzzleSolved());
        this.puzzle.open();
    }

    // ── Called by the puzzle when it's completed ─────────────────────────
    _onPuzzleSolved() {
        // Destroy info card
        this.infoObjects.forEach(o => { if (o && o.destroy) o.destroy(); });
        this.infoObjects = [];

        // Resume platformer
        this.scene.physics.resume();
        this.scene.isInPuzzle = false;

        // Trigger level's onSolve callback
        this.onSolve();
    }

    // ── Render the algorithm info card ───────────────────────────────────
    _showInfoCard(key) {
        const info = ALGO_INFO[key];
        const scene = this.scene;
        const depth = 350; // above puzzle overlay (300)

        // Semi-transparent strip at very top — above everything
        const bg = scene.add.rectangle(400, 11, 800, 22, 0x000033, 0.95)
            .setScrollFactor(0).setDepth(depth);
        this.infoObjects.push(bg);

        const label = scene.add.text(400, 11,
            `🔬 ${info.name}  |  ${info.gen}  |  ${info.solve}  |  ${info.complexity}`,
            {
                fontSize: '9px',
                fill: '#aaaaff',
                fontFamily: 'monospace'
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(depth + 1);
        this.infoObjects.push(label);
    }

    // ── Static factory — convenience method used by levels ───────────────
    /**
     * Usage in a Level scene:
     *   PuzzleManager.launch(this, 1, () => this.scene.start('Level2'));
     */
    static launch(scene, level, onSolve) {
        const pm = new PuzzleManager(scene, level, onSolve);
        pm.open();
        return pm;
    }
}