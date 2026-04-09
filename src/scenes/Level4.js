// src/scenes/Level4.js
import { BaseLevel } from './BaseLevel.js';
import { MemoryPuzzle } from '../puzzles/MemoryPuzzle.js';

export class Level4 extends BaseLevel {
    constructor() {
        super({ key: 'Level4' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#1a0000');
        this.worldWidth = 4800;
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
        this.createBaseHUD('Level 4 — Lava Kingdom');
        this.setupBaseControls();
        this.setupColliders();
    }

    createBackground() {
        // Lava glow background
        const g = this.add.graphics();
        g.fillGradientStyle(0x1a0000, 0x1a0000, 0x3d0000, 0x3d0000, 1);
        g.fillRect(0, 0, this.worldWidth, 600);

        // Lava pools at bottom
        for (let x = 0; x < this.worldWidth; x += 200) {
            const lg = this.add.graphics();
            lg.fillStyle(0xff4400, 0.3 + Math.random() * 0.3);
            lg.fillEllipse(x + 100, 595, 220, 30);
            this.tweens.add({
                targets: lg, alpha: 0.15, duration: 800 + Math.random() * 600,
                yoyo: true, repeat: -1
            });
        }

        // Embers
        this.time.addEvent({
            delay: 300, loop: true, callback: () => {
                const ex = Phaser.Math.Between(0, this.worldWidth);
                const eg = this.add.graphics();
                eg.fillStyle(0xff6600, 0.9);
                eg.fillCircle(0, 0, Phaser.Math.Between(2, 5));
                eg.x = ex; eg.y = 590;
                this.tweens.add({
                    targets: eg, y: eg.y - Phaser.Math.Between(60, 150),
                    alpha: 0, duration: Phaser.Math.Between(800, 1500),
                    onComplete: () => eg.destroy()
                });
            }
        });
    }

    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const platData = [
            // Ground — lava gaps everywhere
            { x: 0, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 400, y: 580, w: 250, h: 24, color: 0x5c1a00 },
            { x: 750, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 1150, y: 580, w: 250, h: 24, color: 0x5c1a00 },
            { x: 1500, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 1900, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 2300, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 2700, y: 580, w: 250, h: 24, color: 0x5c1a00 },
            { x: 3050, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 3450, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 3850, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 4250, y: 580, w: 300, h: 24, color: 0x5c1a00 },
            { x: 4650, y: 580, w: 150, h: 24, color: 0x5c1a00 },

            // Step platforms — tighter
            { x: 160, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 330, y: 395, w: 80, h: 18, color: 0x7a2200 },
            { x: 500, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 670, y: 380, w: 80, h: 18, color: 0x7a2200 },
            { x: 850, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 1020, y: 395, w: 80, h: 18, color: 0x7a2200 },
            { x: 1190, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 1360, y: 375, w: 80, h: 18, color: 0x7a2200 },
            { x: 1530, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 1700, y: 395, w: 80, h: 18, color: 0x7a2200 },
            { x: 1870, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 2040, y: 375, w: 80, h: 18, color: 0x7a2200 },
            { x: 2210, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 2380, y: 395, w: 80, h: 18, color: 0x7a2200 },
            { x: 2550, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 2720, y: 375, w: 80, h: 18, color: 0x7a2200 },
            { x: 2900, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 3070, y: 395, w: 80, h: 18, color: 0x7a2200 },
            { x: 3250, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 3430, y: 375, w: 80, h: 18, color: 0x7a2200 },
            { x: 3610, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 3790, y: 395, w: 80, h: 18, color: 0x7a2200 },
            { x: 3970, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 4150, y: 375, w: 80, h: 18, color: 0x7a2200 },
            { x: 4350, y: 455, w: 80, h: 18, color: 0x7a2200 },
            { x: 4550, y: 395, w: 80, h: 18, color: 0x7a2200 },

            // Ceiling blockers — keeps player in the lava zone
            { x: 100, y: 285, w: 300, h: 14, color: 0x3c0a00 },
            { x: 700, y: 265, w: 300, h: 14, color: 0x3c0a00 },
            { x: 1400, y: 275, w: 300, h: 14, color: 0x3c0a00 },
            { x: 2100, y: 265, w: 300, h: 14, color: 0x3c0a00 },
            { x: 2800, y: 275, w: 300, h: 14, color: 0x3c0a00 },
            { x: 3500, y: 265, w: 300, h: 14, color: 0x3c0a00 },
            { x: 4200, y: 275, w: 300, h: 14, color: 0x3c0a00 },
        ];

        platData.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color);
            g.fillRect(0, 0, p.w, p.h);
            // Hot glow edge
            g.lineStyle(2, 0xff4400, 0.4);
            g.strokeRect(0, 0, p.w, p.h);
            g.generateTexture(`l4p_${p.x}_${p.y}`, p.w, p.h);
            g.destroy();

            const plat = this.platforms.create(p.x + p.w / 2, p.y, `l4p_${p.x}_${p.y}`);
            plat.setImmovable(true);
            plat.refreshBody();
        });

        // Moving lava platforms
        this.movingPlatforms = this.physics.add.group();
        const movingData = [
            { x: 2050, y: 375, rangeY: 120, speed: 1400 },
            { x: 2730, y: 375, rangeY: 120, speed: 1600 },
            { x: 3440, y: 375, rangeY: 100, speed: 1300 },
        ];
        movingData.forEach(m => {
            const g = this.add.graphics();
            g.fillStyle(0x992200);
            g.fillRect(0, 0, 80, 16);
            g.lineStyle(2, 0xff4400, 0.5);
            g.strokeRect(0, 0, 80, 16);
            g.generateTexture(`l4mp_${m.x}`, 80, 16);
            g.destroy();

            const mp = this.movingPlatforms.create(m.x, m.y, `l4mp_${m.x}`);
            mp.setImmovable(true);
            mp.body.allowGravity = false;
            this.tweens.add({
                targets: mp, y: m.y + m.rangeY, duration: m.speed,
                yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
                onUpdate: () => mp.body.reset(mp.x, mp.y)
            });
        });
    }

    createTraps() {
        this.traps = this.physics.add.staticGroup();

        const immediate = [
            { x: 342, y: 564 }, { x: 358, y: 564 },
            { x: 690, y: 564 }, { x: 706, y: 564 },
            { x: 1090, y: 564 }, { x: 1106, y: 564 },
            { x: 2230, y: 564 }, { x: 2246, y: 564 },
            { x: 2960, y: 564 }, { x: 2976, y: 564 },
        ];
        immediate.forEach(s => this.createSpikeAt(this.traps, s.x, s.y, 'spike_l4'));

        const delayed = [
            { x: 170, y: 439, delay: 2000 },
            { x: 340, y: 379, delay: 2300 },
            { x: 510, y: 439, delay: 2600 },
            { x: 680, y: 364, delay: 2900 },
            { x: 860, y: 439, delay: 3200 },
            { x: 1030, y: 379, delay: 3500 },
            { x: 1200, y: 439, delay: 3800 },
            { x: 1370, y: 359, delay: 4100 },
            { x: 1540, y: 439, delay: 4400 },
            { x: 1710, y: 379, delay: 4700 },
            { x: 1880, y: 439, delay: 5000 },
            { x: 2050, y: 359, delay: 5300 },
            { x: 2220, y: 439, delay: 5600 },
            { x: 2390, y: 379, delay: 5900 },
            { x: 2560, y: 439, delay: 6200 },
            { x: 2730, y: 359, delay: 6500 },
            { x: 2910, y: 439, delay: 6800 },
            { x: 3080, y: 379, delay: 7100 },
            { x: 3260, y: 439, delay: 7400 },
            { x: 3440, y: 359, delay: 7700 },
            { x: 3620, y: 439, delay: 8000 },
            { x: 3800, y: 379, delay: 8300 },
            { x: 3980, y: 439, delay: 8600 },
            { x: 4160, y: 359, delay: 8900 },
            { x: 4360, y: 439, delay: 9200 },
            { x: 4560, y: 379, delay: 9500 },
        ];
        delayed.forEach(t => {
            this.time.delayedCall(t.delay, () => {
                this.createSpikeAt(this.traps, t.x, t.y, 'spike_l4');
                this.showTrapWarning();
            });
        });
    }

    createCoins() {
        this.coins = this.physics.add.staticGroup();
        const positions = [
            { x: 170, y: 430 }, { x: 210, y: 430 },
            { x: 340, y: 370 }, { x: 380, y: 370 },
            { x: 680, y: 355 }, { x: 720, y: 355 },
            { x: 1030, y: 370 }, { x: 1070, y: 370 },
            { x: 1370, y: 350 }, { x: 1410, y: 350 },
            { x: 2050, y: 350 }, { x: 2090, y: 350 },
            { x: 2730, y: 350 }, { x: 2770, y: 350 },
            { x: 3440, y: 350 }, { x: 3480, y: 350 },
            { x: 4160, y: 350 }, { x: 4200, y: 350 },
            { x: 4560, y: 370 }, { x: 4600, y: 370 },
        ];
        positions.forEach(c => this.createCoinAt(this.coins, c.x, c.y, 'coin_l4'));
    }

    createPowerUps() {
        this.powerUpGroup = this.physics.add.staticGroup();
        const pups = [
            { x: 670, y: 350, type: 'shield', color: 0x00ff88, label: '🛡' },
            { x: 2040, y: 345, type: 'slowtime', color: 0xaa00ff, label: '⏱' },
            { x: 3430, y: 345, type: 'speed', color: 0x00ffff, label: '⚡' },
            { x: 4550, y: 365, type: 'invincible', color: 0xffff00, label: '★' },
        ];
        pups.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color, 0.9);
            g.fillRoundedRect(0, 0, 28, 28, 6);
            g.lineStyle(2, 0xffffff);
            g.strokeRoundedRect(0, 0, 28, 28, 6);
            g.generateTexture(`pu4_${p.type}`, 28, 28);
            g.destroy();

            const pu = this.powerUpGroup.create(p.x, p.y, `pu4_${p.type}`);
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
        g.fillStyle(0x550000);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0xaa2200);
        g.fillRect(5, 5, 30, 50);
        g.fillStyle(0xff8800);
        g.fillCircle(32, 35, 4);
        g.generateTexture('door4', 40, 60);
        g.destroy();

        this.door = this.physics.add.staticImage(4740, 540, 'door4');
        this.door.refreshBody();

        const pt = this.add.text(4740, 495, '? PUZZLE', {
            fontSize: '11px', fill: '#ff6644', fontFamily: 'monospace'
        }).setOrigin(0.5);
        this.tweens.add({ targets: pt, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });
    }

    setupColliders() {
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.player, this.movingPlatforms);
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

        const puzzle = new MemoryPuzzle(this, () => {
            this.puzzleSolved = true;
            this.puzzleOpen = false;
            this.showMessage('Memory cleared! Gate opens!', '#00ff88');
            this.time.delayedCall(1200, () => this.scene.start('Level5'));
        });
        puzzle.open();
    }

    update() {
        this.handlePlayerMovement();
        // Sync moving platforms
        if (this.movingPlatforms) {
            this.movingPlatforms.getChildren().forEach(mp => {
                if (mp.body) mp.body.reset(mp.x, mp.y);
            });
        }
    }
}