// src/scenes/BootScene.js
export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    init(data) {
        this.win = data?.win || false;
        this.finalScore = data?.score || 0;
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a1a');

        if (this.win) {
            this.showWinScreen();
        } else if (this.finalScore > 0) {
            this.showGameOverScreen();
        } else {
            this.showTitleScreen();
        }
    }

    showTitleScreen() {
        const cx = 400, cy = 300;

        // Title
        this.add.text(cx, 100, 'PUZZLE PLATFORMER', {
            fontSize: '42px', fill: '#ffdd00', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(cx, 155, 'Mario × Level Devil × Puzzle Solver', {
            fontSize: '16px', fill: '#aaaaff', fontFamily: 'monospace'
        }).setOrigin(0.5);

        // Controls box
        const box = this.add.graphics();
        box.fillStyle(0x111133, 0.9);
        box.fillRoundedRect(cx - 200, 190, 400, 180, 12);
        box.lineStyle(2, 0x4444aa);
        box.strokeRoundedRect(cx - 200, 190, 400, 180, 12);

        this.add.text(cx, 210, 'CONTROLS', {
            fontSize: '14px', fill: '#ffdd00', fontFamily: 'monospace'
        }).setOrigin(0.5);

        const controls = [
            '← → or A D    Move',
            '↑ or W or SPACE    Jump',
            'Arrow Keys    Navigate Puzzles',
        ];
        controls.forEach((line, i) => {
            this.add.text(cx, 235 + i * 28, line, {
                fontSize: '13px', fill: '#ffffff', fontFamily: 'monospace'
            }).setOrigin(0.5);
        });

        this.add.text(cx, 330, 'Solve puzzles at each level exit to progress!', {
            fontSize: '12px', fill: '#aaaaaa', fontFamily: 'monospace'
        }).setOrigin(0.5);

        // Puzzle types
        this.add.text(cx, 360, 'L1: Maze  L2: Sudoku  L3: Pattern  L4: Memory  L5: Minesweeper', {
            fontSize: '11px', fill: '#8888cc', fontFamily: 'monospace'
        }).setOrigin(0.5);

        // Blinking start text
        const startText = this.add.text(cx, 420, '▶  PRESS ANY KEY TO START', {
            fontSize: '20px', fill: '#00ff88', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5);

        this.tweens.add({
            targets: startText, alpha: 0.2, duration: 700,
            yoyo: true, repeat: -1
        });

        this.input.keyboard.once('keydown', () => this.scene.start('Level1'));
    }

    showWinScreen() {
        const cx = 400, cy = 300;

        this.add.text(cx, 80, '🎉 YOU WIN! 🎉', {
            fontSize: '52px', fill: '#ffdd00', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(cx, 160, 'CLAUDE THE DESTROYER has been defeated!', {
            fontSize: '16px', fill: '#ff8888', fontFamily: 'monospace'
        }).setOrigin(0.5);

        this.add.text(cx, 210, `Final Score: ${this.finalScore}`, {
            fontSize: '32px', fill: '#00ff88', fontFamily: 'monospace'
        }).setOrigin(0.5);

        // Star rating
        const stars = this.finalScore >= 3000 ? 3 : this.finalScore >= 1500 ? 2 : 1;
        this.add.text(cx, 265, '★'.repeat(stars) + '☆'.repeat(3 - stars), {
            fontSize: '40px', fill: '#ffdd00', fontFamily: 'monospace'
        }).setOrigin(0.5);

        // Fireworks effect
        this.time.addEvent({
            delay: 400, repeat: 20, callback: () => this.spawnFirework()
        });

        const replayText = this.add.text(cx, 380, 'PRESS ANY KEY TO PLAY AGAIN', {
            fontSize: '18px', fill: '#ffffff', fontFamily: 'monospace'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: replayText, alpha: 0.2, duration: 600,
            yoyo: true, repeat: -1
        });

        this.input.keyboard.once('keydown', () => {
            this.scene.start('BootScene', {});
        });
        this.input.once('pointerdown', () => {
            this.scene.start('BootScene', {});
        });
    }

    showGameOverScreen() {
        const cx = 400, cy = 300;

        this.add.text(cx, 120, 'GAME OVER', {
            fontSize: '52px', fill: '#ff2222', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(cx, 210, `Score: ${this.finalScore}`, {
            fontSize: '28px', fill: '#ffdd00', fontFamily: 'monospace'
        }).setOrigin(0.5);

        this.add.text(cx, 270, 'Better luck next time!', {
            fontSize: '18px', fill: '#aaaaaa', fontFamily: 'monospace'
        }).setOrigin(0.5);

        const retryText = this.add.text(cx, 360, 'PRESS ANY KEY TO TRY AGAIN', {
            fontSize: '18px', fill: '#00ff88', fontFamily: 'monospace'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: retryText, alpha: 0.2, duration: 600,
            yoyo: true, repeat: -1
        });

        this.input.keyboard.once('keydown', () => {
            this.scene.start('BootScene', {});
        });
    }

    spawnFirework() {
        const x = Phaser.Math.Between(100, 700);
        const y = Phaser.Math.Between(50, 350);
        const color = [0xff4444, 0xffdd00, 0x00ff88, 0x4488ff, 0xff88ff][
            Phaser.Math.Between(0, 4)
        ];

        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const g = this.add.graphics();
            g.fillStyle(color);
            g.fillCircle(0, 0, 4);
            g.x = x; g.y = y;

            this.tweens.add({
                targets: g,
                x: x + Math.cos(angle) * Phaser.Math.Between(40, 90),
                y: y + Math.sin(angle) * Phaser.Math.Between(40, 90),
                alpha: 0, duration: 700,
                onComplete: () => g.destroy()
            });
        }
    }
}