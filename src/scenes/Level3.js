// src/scenes/Level3.js
import { BaseLevel } from './BaseLevel.js';
import { PatternPuzzle } from '../puzzles/PatternPuzzle.js';

export class Level3 extends BaseLevel {
    constructor() {
        super({ key: 'Level3' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0d0d0d');
        this.worldWidth = 4200;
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
        this.createHiddenArea();
        this.createDoor();

        this.createPlayerTexture('player');
        this.player = this.physics.add.sprite(80, 500, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.body.setGravityY(200);
        this.player.setMaxVelocity(500, 600);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.createBaseHUD('Level 3 — Haunted Castle');
        this.setupBaseControls();
        this.setupColliders();
    }

    createBackground() {
        // Dark stone walls
        for (let x = 0; x < this.worldWidth; x += 80) {
            for (let y = 0; y < 600; y += 60) {
                const g = this.add.graphics();
                g.fillStyle(y % 120 === 0 ? 0x1a1a1a : 0x151515);
                g.fillRect(x, y, 79, 59);
                g.lineStyle(1, 0x0a0a0a);
                g.strokeRect(x, y, 79, 59);
                g.setScrollFactor(0.4);
            }
        }

        // Torches (animated)
        for (let i = 0; i < 15; i++) {
            const tx = i * 280 + 140;
            const ty = 480;
            const torch = this.add.graphics();
            torch.fillStyle(0xff6600, 0.9);
            torch.fillRect(tx - 4, ty, 8, 20);
            torch.fillStyle(0xffaa00, 0.7);
            torch.fillEllipse(tx, ty - 8, 16, 24);
            this.tweens.add({
                targets: torch, alpha: 0.5, scaleX: 1.2, duration: 300 + i * 50,
                yoyo: true, repeat: -1
            });
        }
    }

    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const platData = [
            // Ground — broken sections
            { x: 0, y: 580, w: 350, h: 24, color: 0x555555 },
            { x: 450, y: 580, w: 300, h: 24, color: 0x555555 },
            { x: 850, y: 580, w: 350, h: 24, color: 0x555555 },
            { x: 1300, y: 580, w: 250, h: 24, color: 0x555555 },
            { x: 1650, y: 580, w: 400, h: 24, color: 0x555555 },
            { x: 2150, y: 580, w: 350, h: 24, color: 0x555555 },
            { x: 2600, y: 580, w: 350, h: 24, color: 0x555555 },
            { x: 3050, y: 580, w: 300, h: 24, color: 0x555555 },
            { x: 3450, y: 580, w: 400, h: 24, color: 0x555555 },
            { x: 3950, y: 580, w: 250, h: 24, color: 0x555555 },

            // Platforms — castle bricks
            { x: 180, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 360, y: 390, w: 90, h: 20, color: 0x666666 },
            { x: 540, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 720, y: 380, w: 90, h: 20, color: 0x666666 },
            { x: 900, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 1080, y: 390, w: 90, h: 20, color: 0x666666 },
            { x: 1260, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 1440, y: 370, w: 90, h: 20, color: 0x666666 },
            { x: 1620, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 1800, y: 390, w: 90, h: 20, color: 0x666666 },
            { x: 1980, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 2160, y: 380, w: 90, h: 20, color: 0x666666 },
            { x: 2340, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 2520, y: 390, w: 90, h: 20, color: 0x666666 },
            { x: 2700, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 2880, y: 380, w: 90, h: 20, color: 0x666666 },
            { x: 3060, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 3240, y: 390, w: 90, h: 20, color: 0x666666 },
            { x: 3420, y: 450, w: 90, h: 20, color: 0x666666 },
            { x: 3600, y: 380, w: 90, h: 20, color: 0x666666 },
            { x: 3800, y: 450, w: 90, h: 20, color: 0x666666 },

            // Ceiling blockers
            { x: 200, y: 290, w: 300, h: 14, color: 0x444444 },
            { x: 800, y: 270, w: 300, h: 14, color: 0x444444 },
            { x: 1500, y: 280, w: 300, h: 14, color: 0x444444 },
            { x: 2200, y: 270, w: 300, h: 14, color: 0x444444 },
            { x: 3000, y: 280, w: 300, h: 14, color: 0x444444 },
            { x: 3700, y: 270, w: 300, h: 14, color: 0x444444 },
        ];

        platData.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color);
            g.fillRect(0, 0, p.w, p.h);
            g.lineStyle(1, 0x333333);
            g.strokeRect(0, 0, p.w, p.h);
            g.generateTexture(`l3p_${p.x}_${p.y}`, p.w, p.h);
            g.destroy();

            const plat = this.platforms.create(p.x + p.w / 2, p.y, `l3p_${p.x}_${p.y}`);
            plat.setImmovable(true);
            plat.refreshBody();
        });
    }

    createTraps() {
        this.traps = this.physics.add.staticGroup();

        const immediate = [
            { x: 390, y: 564 }, { x: 406, y: 564 },
            { x: 790, y: 564 }, { x: 806, y: 564 },
            { x: 1230, y: 564 }, { x: 1246, y: 564 },
            { x: 2080, y: 564 }, { x: 2096, y: 564 },
        ];
        immediate.forEach(s => this.createSpikeAt(this.traps, s.x, s.y, 'spike_l3'));

        const delayed = [
            { x: 190, y: 434, delay: 2000 },
            { x: 540, y: 434, delay: 2500 },
            { x: 720, y: 364, delay: 3000 },
            { x: 1080, y: 374, delay: 3500 },
            { x: 1440, y: 354, delay: 4000 },
            { x: 1800, y: 374, delay: 4500 },
            { x: 2160, y: 364, delay: 5000 },
            { x: 2520, y: 374, delay: 5500 },
            { x: 2880, y: 364, delay: 6000 },
            { x: 3240, y: 374, delay: 6500 },
            { x: 3600, y: 364, delay: 7000 },
            { x: 3800, y: 434, delay: 7500 },
        ];
        delayed.forEach(t => {
            this.time.delayedCall(t.delay, () => {
                this.createSpikeAt(this.traps, t.x, t.y, 'spike_l3');
                this.showTrapWarning();
            });
        });
    }

    createCoins() {
        this.coins = this.physics.add.staticGroup();
        const positions = [
            { x: 190, y: 425 }, { x: 230, y: 425 },
            { x: 370, y: 365 }, { x: 410, y: 365 },
            { x: 550, y: 425 }, { x: 590, y: 425 },
            { x: 730, y: 355 }, { x: 770, y: 355 },
            { x: 1090, y: 365 }, { x: 1130, y: 365 },
            { x: 1450, y: 345 }, { x: 1490, y: 345 },
            { x: 1810, y: 365 }, { x: 1850, y: 365 },
            { x: 2170, y: 355 }, { x: 2210, y: 355 },
            { x: 2890, y: 355 }, { x: 2930, y: 355 },
            { x: 3610, y: 355 }, { x: 3650, y: 355 },
        ];
        positions.forEach(c => this.createCoinAt(this.coins, c.x, c.y, 'coin_l3'));
    }

    createPowerUps() {
        this.powerUpGroup = this.physics.add.staticGroup();
        const pups = [
            { x: 720, y: 350, type: 'speed', color: 0x00ffff, label: '⚡' },
            { x: 2160, y: 350, type: 'shield', color: 0x00ff88, label: '🛡' },
            { x: 3600, y: 350, type: 'invincible', color: 0xffff00, label: '★' },
        ];
        pups.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color, 0.9);
            g.fillRoundedRect(0, 0, 28, 28, 6);
            g.lineStyle(2, 0xffffff);
            g.strokeRoundedRect(0, 0, 28, 28, 6);
            g.generateTexture(`pu3_${p.type}`, 28, 28);
            g.destroy();

            const pu = this.powerUpGroup.create(p.x, p.y, `pu3_${p.type}`);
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

    createHiddenArea() {
        // Secret passage above mid-section — barely visible
        this.hiddenGroup = this.physics.add.staticGroup();

        const hPlats = [
            { x: 1500, y: 180, w: 80, h: 14 },
            { x: 1680, y: 160, w: 80, h: 14 },
            { x: 1860, y: 180, w: 80, h: 14 },
        ];
        hPlats.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(0xffffff, 0.08);
            g.fillRect(0, 0, p.w, p.h);
            g.generateTexture(`l3hp_${p.x}`, p.w, p.h);
            g.destroy();
            const hp = this.hiddenGroup.create(p.x, p.y, `l3hp_${p.x}`);
            hp.setImmovable(true);
            hp.refreshBody();
        });

        [1510, 1550, 1590, 1690, 1730, 1870, 1910].forEach(cx => {
            const g = this.add.graphics();
            g.fillStyle(0xffdd00, 0.25);
            g.fillCircle(8, 8, 8);
            g.generateTexture(`l3hc_${cx}`, 16, 16);
            g.destroy();
            const hc = this.hiddenGroup.create(cx, 140, `l3hc_${cx}`);
            hc.isHiddenCoin = true;
            hc.refreshBody();
        });

        this.physics.add.collider(this.platforms,
            this.add.rectangle(0, 0, 0, 0)); // placeholder, set in setupColliders
    }

    createDoor() {
        const g = this.add.graphics();
        g.fillStyle(0x330033);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0x660066);
        g.fillRect(5, 5, 30, 50);
        g.fillStyle(0xffaaff);
        g.fillCircle(32, 35, 4);
        g.generateTexture('door3', 40, 60);
        g.destroy();

        this.door = this.physics.add.staticImage(4140, 540, 'door3');
        this.door.refreshBody();

        const pt = this.add.text(4140, 495, '? PUZZLE', {
            fontSize: '11px', fill: '#ff88ff', fontFamily: 'monospace'
        }).setOrigin(0.5);
        this.tweens.add({ targets: pt, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });
    }

    setupColliders() {
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.player, this.hiddenGroup);
        this.physics.add.overlap(this.player, this.traps, () => this.playerDie(), null, this);
        this.physics.add.overlap(this.player, this.coins, (p, coin) => {
            coin.destroy(); this.score += 100; this.updateHUD();
        }, null, this);
        this.physics.add.overlap(this.player, this.hiddenGroup, (p, obj) => {
            if (obj.isHiddenCoin && obj.active) {
                obj.destroy(); this.score += 250; this.updateHUD();
            }
        }, null, this);
        this.physics.add.overlap(this.player, this.powerUpGroup, (p, pu) => {
            const t = pu.powerUpType; pu.destroy(); this.applyPowerUp(t);
        }, null, this);
        this.physics.add.overlap(this.player, this.door, () => this.triggerPuzzle(), null, this);
    }

    triggerPuzzle() {
        if (this.puzzleOpen || this.puzzleSolved) return;
        this.puzzleOpen = true;

        const puzzle = new PatternPuzzle(this, () => {
            this.puzzleSolved = true;
            this.puzzleOpen = false;
            this.showMessage('Pattern matched! Castle opens...', '#00ff88');
            this.time.delayedCall(1200, () => this.scene.start('Level4'));
        });
        puzzle.open();
    }

    update() {
        this.handlePlayerMovement();
    }
}