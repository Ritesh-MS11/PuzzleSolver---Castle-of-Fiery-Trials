// src/scenes/Level1.js
import { BaseLevel } from './BaseLevel.js';
import { MazePuzzle } from '../puzzles/MazePuzzle.js';

export class Level1 extends BaseLevel {
    constructor() {
        super({ key: 'Level1' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#5c94fc');
        this.worldWidth = 3200;
        this.physics.world.setBounds(0, 0, this.worldWidth, 2000); // tall enough to detect gap falls
        this.cameras.main.setBounds(0, 0, this.worldWidth, 600);

        // Lives/score come from BaseLevel.init() — preserved across restarts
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

        // Player
        this.createPlayerTexture('player');
        this.player = this.physics.add.sprite(80, 500, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.body.setGravityY(200);
        this.player.setMaxVelocity(500, 600);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.createBaseHUD('Level 1 — Grasslands');
        this.setupBaseControls();
        this.setupColliders();
    }

    createBackground() {
        // Sky gradient strips
        const colors = [0x5c94fc, 0x6aa0fc, 0x78acfc];
        colors.forEach((c, i) => {
            const g = this.add.graphics();
            g.fillStyle(c);
            g.fillRect(0, i * 200, this.worldWidth, 200);
            g.setScrollFactor(0.2);
        });

        // Clouds
        for (let i = 0; i < 15; i++) {
            const g = this.add.graphics();
            g.fillStyle(0xffffff, 0.85);
            const cx = Phaser.Math.Between(0, this.worldWidth);
            const cy = Phaser.Math.Between(30, 200);
            g.fillEllipse(cx, cy, 120, 45);
            g.fillEllipse(cx - 35, cy + 10, 70, 35);
            g.fillEllipse(cx + 35, cy + 10, 70, 35);
            g.setScrollFactor(0.3);
        }

        // Ground decoration (bushes)
        for (let i = 0; i < 20; i++) {
            const g = this.add.graphics();
            g.fillStyle(0x228b22);
            const bx = Phaser.Math.Between(0, this.worldWidth);
            g.fillEllipse(bx, 565, 60, 30);
            g.fillEllipse(bx - 20, 572, 40, 22);
            g.fillEllipse(bx + 20, 572, 40, 22);
        }
    }

    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const platData = [
            // Ground sections
            { x: 0, y: 580, w: 500, h: 24, color: 0x228b22 },
            { x: 600, y: 580, w: 400, h: 24, color: 0x228b22 },
            { x: 1100, y: 580, w: 300, h: 24, color: 0x228b22 },
            { x: 1500, y: 580, w: 500, h: 24, color: 0x228b22 },
            { x: 2100, y: 580, w: 600, h: 24, color: 0x228b22 },
            { x: 2800, y: 580, w: 400, h: 24, color: 0x228b22 },

            // Floating platforms
            { x: 250, y: 460, w: 100, h: 20, color: 0x8b4513 },
            { x: 480, y: 400, w: 100, h: 20, color: 0x8b4513 },
            { x: 700, y: 460, w: 100, h: 20, color: 0x8b4513 },
            { x: 900, y: 380, w: 120, h: 20, color: 0x8b4513 },
            { x: 1150, y: 460, w: 100, h: 20, color: 0x8b4513 },
            { x: 1350, y: 400, w: 100, h: 20, color: 0x8b4513 },
            { x: 1600, y: 460, w: 120, h: 20, color: 0x8b4513 },
            { x: 1850, y: 380, w: 100, h: 20, color: 0x8b4513 },
            { x: 2050, y: 460, w: 100, h: 20, color: 0x8b4513 },
            { x: 2300, y: 400, w: 120, h: 20, color: 0x8b4513 },
            { x: 2550, y: 460, w: 100, h: 20, color: 0x8b4513 },
            { x: 2750, y: 380, w: 100, h: 20, color: 0x8b4513 },

            // Low ceiling blockers — stops flying over traps
            { x: 400, y: 300, w: 200, h: 16, color: 0x8b4513 },
            { x: 1200, y: 280, w: 200, h: 16, color: 0x8b4513 },
            { x: 2000, y: 300, w: 200, h: 16, color: 0x8b4513 },
        ];

        platData.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color);
            g.fillRect(0, 0, p.w, p.h);
            // Grass top
            if (p.color === 0x228b22) {
                g.fillStyle(0x32cd32);
                g.fillRect(0, 0, p.w, 6);
            }
            g.generateTexture(`l1p_${p.x}_${p.y}`, p.w, p.h);
            g.destroy();

            const plat = this.platforms.create(p.x + p.w / 2, p.y, `l1p_${p.x}_${p.y}`);
            plat.setImmovable(true);
            plat.refreshBody();
        });
    }

    createTraps() {
        this.traps = this.physics.add.staticGroup();

        // Immediate spikes
        const immediate = [
            { x: 530, y: 564 }, { x: 546, y: 564 },
            { x: 1060, y: 564 }, { x: 1076, y: 564 },
        ];
        immediate.forEach(s => this.createSpikeAt(this.traps, s.x, s.y, 'spike_l1'));

        // Delayed Level-Devil traps
        const delayed = [
            { x: 270, y: 444, delay: 3000 },
            { x: 700, y: 444, delay: 4000 },
            { x: 900, y: 364, delay: 4500 },
            { x: 1600, y: 444, delay: 5000 },
            { x: 2300, y: 384, delay: 5500 },
            { x: 2550, y: 444, delay: 6000 },
        ];
        delayed.forEach(t => {
            this.time.delayedCall(t.delay, () => {
                this.createSpikeAt(this.traps, t.x, t.y, 'spike_l1');
                this.showTrapWarning();
            });
        });
    }

    createCoins() {
        this.coins = this.physics.add.staticGroup();
        const positions = [
            { x: 260, y: 435 }, { x: 300, y: 435 },
            { x: 490, y: 375 }, { x: 530, y: 375 },
            { x: 710, y: 435 }, { x: 750, y: 435 },
            { x: 910, y: 355 }, { x: 950, y: 355 },
            { x: 1160, y: 435 }, { x: 1200, y: 435 },
            { x: 1610, y: 435 }, { x: 1650, y: 435 },
            { x: 1860, y: 355 }, { x: 1900, y: 355 },
            { x: 2310, y: 375 }, { x: 2350, y: 375 },
            { x: 2760, y: 355 }, { x: 2800, y: 355 },
        ];
        positions.forEach(c => this.createCoinAt(this.coins, c.x, c.y, 'coin_l1'));
    }

    createPowerUps() {
        this.powerUpGroup = this.physics.add.staticGroup();
        const pups = [
            { x: 480, y: 370, type: 'speed', color: 0x00ffff, label: '⚡' },
            { x: 1850, y: 350, type: 'shield', color: 0x00ff88, label: '🛡' },
        ];
        pups.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color, 0.9);
            g.fillRoundedRect(0, 0, 28, 28, 6);
            g.lineStyle(2, 0xffffff);
            g.strokeRoundedRect(0, 0, 28, 28, 6);
            g.generateTexture(`pu1_${p.type}`, 28, 28);
            g.destroy();

            const pu = this.powerUpGroup.create(p.x, p.y, `pu1_${p.type}`);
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
        g.fillStyle(0xcc6600);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0xff8800);
        g.fillRect(5, 5, 30, 50);
        g.fillStyle(0xffffff);
        g.fillCircle(32, 35, 4);
        g.generateTexture('door1', 40, 60);
        g.destroy();

        this.door = this.physics.add.staticImage(3140, 540, 'door1');
        this.door.refreshBody();

        const pt = this.add.text(3140, 495, '? PUZZLE', {
            fontSize: '11px', fill: '#ffdd00', fontFamily: 'monospace'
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

        const puzzle = new MazePuzzle(this, () => {
            this.puzzleSolved = true;
            this.puzzleOpen = false;
            this.showMessage('Maze solved! Proceeding...', '#00ff88');
            this.time.delayedCall(1200, () => this.scene.start('Level2'));
        });
        puzzle.open();
    }

    update() {
        this.handlePlayerMovement();
    }
}