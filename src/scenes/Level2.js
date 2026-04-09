// src/scenes/Level2.js
import { BaseLevel } from './BaseLevel.js';
import { SudokuPuzzle } from '../puzzles/SudokuPuzzle.js';

export class Level2 extends BaseLevel {
    constructor() {
        super({ key: 'Level2' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#1a0a2e');
        this.worldWidth = 3800;
        this.physics.world.setBounds(0, 0, this.worldWidth, 600);
        this.cameras.main.setBounds(0, 0, this.worldWidth, 600);

        this.lives = 3;
        this.score = 0;
        this.isDead = false;
        this.puzzleOpen = false;
        this.puzzleSolved = false;
        this.speedBoost = false;
        this.hasShield = false;
        this.invincible = false;

        this.createBackground();
        this.createPlatforms();
        this.createTraps();
        this.createCoins();
        this.createPowerUps();
        this.createDoor();

        this.createPlayerTexture('player');
        this.player = this.physics.add.sprite(80, 500, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.body.setGravityY(200);
        this.player.setMaxVelocity(500, 600);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.createBaseHUD('Level 2 — Underground Caves');
        this.setupBaseControls();
        this.setupColliders();
    }

    createBackground() {
        const g = this.add.graphics();
        g.fillStyle(0x1a0a2e);
        g.fillRect(0, 0, this.worldWidth, 600);

        // Cave stalactites
        for (let i = 0; i < 30; i++) {
            const sg = this.add.graphics();
            sg.fillStyle(0x2d1a4e);
            const sx = Phaser.Math.Between(0, this.worldWidth);
            const sh = Phaser.Math.Between(30, 80);
            sg.fillTriangle(sx - 12, 0, sx + 12, 0, sx, sh);
        }

        // Glowing crystals
        for (let i = 0; i < 25; i++) {
            const cg = this.add.graphics();
            const colors = [0x8800ff, 0x0088ff, 0xff0088];
            cg.fillStyle(colors[i % 3], 0.4);
            const cx = Phaser.Math.Between(0, this.worldWidth);
            const cy = Phaser.Math.Between(100, 500);
            cg.fillTriangle(cx, cy - 20, cx - 8, cy + 10, cx + 8, cy + 10);
            this.tweens.add({ targets: cg, alpha: 0.1, duration: 1000 + i * 200, yoyo: true, repeat: -1 });
        }
    }

    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const platData = [
            // Ground
            { x: 0, y: 580, w: 400, h: 24, color: 0x4a2d6e },
            { x: 500, y: 580, w: 350, h: 24, color: 0x4a2d6e },
            { x: 950, y: 580, w: 400, h: 24, color: 0x4a2d6e },
            { x: 1450, y: 580, w: 300, h: 24, color: 0x4a2d6e },
            { x: 1850, y: 580, w: 500, h: 24, color: 0x4a2d6e },
            { x: 2450, y: 580, w: 400, h: 24, color: 0x4a2d6e },
            { x: 2950, y: 580, w: 500, h: 24, color: 0x4a2d6e },
            { x: 3550, y: 580, w: 250, h: 24, color: 0x4a2d6e },

            // Platforms — tighter gaps, lower ceiling
            { x: 200, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 380, y: 400, w: 90, h: 18, color: 0x6a3d9e },
            { x: 560, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 740, y: 380, w: 90, h: 18, color: 0x6a3d9e },
            { x: 920, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 1100, y: 400, w: 90, h: 18, color: 0x6a3d9e },
            { x: 1280, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 1460, y: 380, w: 90, h: 18, color: 0x6a3d9e },
            { x: 1640, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 1820, y: 400, w: 90, h: 18, color: 0x6a3d9e },
            { x: 2000, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 2200, y: 380, w: 90, h: 18, color: 0x6a3d9e },
            { x: 2400, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 2600, y: 400, w: 90, h: 18, color: 0x6a3d9e },
            { x: 2800, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 3000, y: 380, w: 90, h: 18, color: 0x6a3d9e },
            { x: 3200, y: 460, w: 90, h: 18, color: 0x6a3d9e },
            { x: 3400, y: 400, w: 90, h: 18, color: 0x6a3d9e },

            // Low ceilings to block high jumps
            { x: 300, y: 310, w: 250, h: 14, color: 0x3a1d5e },
            { x: 800, y: 280, w: 250, h: 14, color: 0x3a1d5e },
            { x: 1400, y: 290, w: 250, h: 14, color: 0x3a1d5e },
            { x: 2100, y: 280, w: 300, h: 14, color: 0x3a1d5e },
            { x: 2900, y: 290, w: 300, h: 14, color: 0x3a1d5e },
        ];

        platData.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color);
            g.fillRect(0, 0, p.w, p.h);
            g.lineStyle(1, 0x8855cc, 0.5);
            g.strokeRect(0, 0, p.w, p.h);
            g.generateTexture(`l2p_${p.x}_${p.y}`, p.w, p.h);
            g.destroy();

            const plat = this.platforms.create(p.x + p.w / 2, p.y, `l2p_${p.x}_${p.y}`);
            plat.setImmovable(true);
            plat.refreshBody();
        });
    }

    createTraps() {
        this.traps = this.physics.add.staticGroup();

        const immediate = [
            { x: 430, y: 564 }, { x: 446, y: 564 },
            { x: 870, y: 564 }, { x: 886, y: 564 },
            { x: 1380, y: 564 }, { x: 1396, y: 564 },
        ];
        immediate.forEach(s => this.createSpikeAt(this.traps, s.x, s.y, 'spike_l2'));

        const delayed = [
            { x: 210, y: 444, delay: 2500 },
            { x: 560, y: 444, delay: 3000 },
            { x: 740, y: 364, delay: 3500 },
            { x: 1100, y: 384, delay: 4000 },
            { x: 1460, y: 364, delay: 4500 },
            { x: 1640, y: 444, delay: 5000 },
            { x: 2000, y: 444, delay: 5500 },
            { x: 2200, y: 364, delay: 6000 },
            { x: 2600, y: 384, delay: 6500 },
            { x: 3000, y: 364, delay: 7000 },
            { x: 3200, y: 444, delay: 7500 },
        ];
        delayed.forEach(t => {
            this.time.delayedCall(t.delay, () => {
                this.createSpikeAt(this.traps, t.x, t.y, 'spike_l2');
                this.showTrapWarning();
            });
        });
    }

    createCoins() {
        this.coins = this.physics.add.staticGroup();
        const positions = [
            { x: 210, y: 435 }, { x: 250, y: 435 },
            { x: 390, y: 375 }, { x: 430, y: 375 },
            { x: 570, y: 435 }, { x: 610, y: 435 },
            { x: 750, y: 355 }, { x: 790, y: 355 },
            { x: 930, y: 435 }, { x: 970, y: 435 },
            { x: 1110, y: 375 }, { x: 1150, y: 375 },
            { x: 1290, y: 435 }, { x: 1330, y: 435 },
            { x: 1470, y: 355 }, { x: 1510, y: 355 },
            { x: 2010, y: 435 }, { x: 2050, y: 435 },
            { x: 2610, y: 375 }, { x: 2650, y: 375 },
            { x: 3010, y: 355 }, { x: 3050, y: 355 },
        ];
        positions.forEach(c => this.createCoinAt(this.coins, c.x, c.y, 'coin_l2'));
    }

    createPowerUps() {
        this.powerUpGroup = this.physics.add.staticGroup();
        const pups = [
            { x: 740, y: 350, type: 'speed', color: 0x00ffff, label: '⚡' },
            { x: 2200, y: 350, type: 'shield', color: 0x00ff88, label: '🛡' },
            { x: 3400, y: 370, type: 'slowtime', color: 0xaa00ff, label: '⏱' },
        ];
        pups.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color, 0.9);
            g.fillRoundedRect(0, 0, 28, 28, 6);
            g.lineStyle(2, 0xffffff);
            g.strokeRoundedRect(0, 0, 28, 28, 6);
            g.generateTexture(`pu2_${p.type}`, 28, 28);
            g.destroy();

            const pu = this.powerUpGroup.create(p.x, p.y, `pu2_${p.type}`);
            pu.powerUpType = p.type;
            pu.refreshBody();
            this.add.text(p.x, p.y - 22, p.label, {
                fontSize: '14px', fontFamily: 'monospace'
            }).setOrigin(0.5);
            this.tweens.add({
                targets: pu, y: p.y - 10, duration: 1000,
                yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });
        });
    }

    createDoor() {
        const g = this.add.graphics();
        g.fillStyle(0x6600cc);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0x8822ee);
        g.fillRect(5, 5, 30, 50);
        g.fillStyle(0xffffff);
        g.fillCircle(32, 35, 4);
        g.generateTexture('door2', 40, 60);
        g.destroy();

        this.door = this.physics.add.staticImage(3740, 540, 'door2');
        this.door.refreshBody();

        const pt = this.add.text(3740, 495, '? PUZZLE', {
            fontSize: '11px', fill: '#cc88ff', fontFamily: 'monospace'
        }).setOrigin(0.5);
        this.tweens.add({ targets: pt, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });
    }

    setupColliders() {
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.overlap(this.player, this.traps, () => this.playerDie(), null, this);
        this.physics.add.overlap(this.player, this.coins, (p, coin) => {
            coin.destroy(); this.score += 100; this.updateHUD();
        }, null, this);
        this.physics.add.overlap(this.player, this.powerUpGroup, (p, pu) => {
            const t = pu.powerUpType; pu.destroy(); this.applyPowerUp(t);
        }, null, this);
        this.physics.add.overlap(this.player, this.door, () => this.triggerPuzzle(), null, this);
    }

    triggerPuzzle() {
        if (this.puzzleOpen || this.puzzleSolved) return;
        this.puzzleOpen = true;

        const puzzle = new SudokuPuzzle(this, () => {
            this.puzzleSolved = true;
            this.puzzleOpen = false;
            this.showMessage('Sudoku solved! Moving on...', '#00ff88');
            this.time.delayedCall(1200, () => this.scene.start('Level3'));
        });
        puzzle.open();
    }

    update() {
        this.handlePlayerMovement();
    }
}