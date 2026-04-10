// src/scenes/Level5.js
import { BaseLevel } from './BaseLevel.js';
import { MinesweeperPuzzle } from '../puzzles/MinesweeperPuzzle.js';
import { PHYSICS } from '../utils/Constants.js';

export class Level5 extends BaseLevel {
    constructor() {
        super({ key: 'Level5' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a2e');
        this.worldWidth = 6400;
        this.physics.world.setBounds(0, 0, this.worldWidth, 2000); // tall for gap detection
        this.cameras.main.setBounds(0, 0, this.worldWidth, 600);

        this.createStarBackground();
        this.createPlatforms();
        this.createPlayer();
        this.createTraps();
        this.createCoins();
        this.createPowerUps();
        this.createHiddenAreas();
        this.createBoss();
        this.createDoor();
        this.createHUD();
        this.setupControls();
        this.setupColliders();

        this.bossDefeated = false;
        this.bossActivated = false;
        this.bossCountdownActive = false;
        this.time.timeScale = 1.0; // Reset from victory slow-motion if needed
    }

    createStarBackground() {
        // Parallax star layers
        const gfx = this.add.graphics().setScrollFactor(0);
        for (let i = 0; i < 200; i++) {
            const x = Phaser.Math.Between(0, 800);
            const y = Phaser.Math.Between(0, 600);
            const size = Phaser.Math.Between(1, 3);
            const alpha = Math.random() * 0.8 + 0.2;
            gfx.fillStyle(0xffffff, alpha);
            gfx.fillCircle(x, y, size);
        }

        // Distant cloud platforms (decorative)
        for (let i = 0; i < 20; i++) {
            const x = Phaser.Math.Between(0, this.worldWidth);
            const y = Phaser.Math.Between(50, 250);
            const g = this.add.graphics();
            g.fillStyle(0x1a1a4e, 0.6);
            g.fillEllipse(x, y, Phaser.Math.Between(80, 200), 30);
        }
    }

    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const platformData = [
            // === Section 1: Entry ===
            { x: 0, y: 550, w: 300, h: 20, color: 0x4444cc }, // Start ground
            { x: 400, y: 490, w: 120, h: 20, color: 0x4444cc },
            { x: 600, y: 420, w: 100, h: 20, color: 0x4444cc },
            { x: 800, y: 360, w: 100, h: 20, color: 0x4444cc },
            { x: 1000, y: 300, w: 120, h: 20, color: 0x4444cc },

            // === Section 2: Moving trap corridor ===
            { x: 1200, y: 520, w: 80, h: 20, color: 0x5555dd },
            { x: 1380, y: 460, w: 80, h: 20, color: 0x5555dd },
            { x: 1560, y: 400, w: 80, h: 20, color: 0x5555dd },
            { x: 1740, y: 340, w: 80, h: 20, color: 0x5555dd },
            { x: 1900, y: 280, w: 120, h: 20, color: 0x5555dd },

            // === Section 3: Spike gauntlet ===
            { x: 2100, y: 550, w: 400, h: 20, color: 0x4444cc },
            { x: 2600, y: 480, w: 100, h: 20, color: 0x4444cc },
            { x: 2800, y: 420, w: 100, h: 20, color: 0x4444cc },
            { x: 3000, y: 360, w: 100, h: 20, color: 0x4444cc },

            // === Section 4: Moving platforms zone ===
            { x: 3200, y: 300, w: 80, h: 20, color: 0x6666ff },
            { x: 3400, y: 380, w: 80, h: 20, color: 0x6666ff },
            { x: 3600, y: 300, w: 80, h: 20, color: 0x6666ff },
            { x: 3800, y: 380, w: 80, h: 20, color: 0x6666ff },
            { x: 4000, y: 300, w: 100, h: 20, color: 0x6666ff },

            // === Section 5: Pre-boss arena ===
            { x: 4200, y: 550, w: 600, h: 20, color: 0x3333aa }, // Wide base
            { x: 4300, y: 420, w: 100, h: 20, color: 0x3333aa },
            { x: 4600, y: 350, w: 100, h: 20, color: 0x3333aa },
            { x: 4900, y: 420, w: 100, h: 20, color: 0x3333aa },

            // === Section 6: Boss arena ===
            { x: 5000, y: 560, w: 1400, h: 20, color: 0x222288 }, // Boss floor
            { x: 5000, y: 0, w: 1400, h: 20, color: 0x222288 }, // Ceiling (no escape!)
            { x: 5000, y: 300, w: 20, h: 280, color: 0x222288 }, // Left wall
            { x: 6380, y: 300, w: 20, h: 280, color: 0x222288 }, // Right wall
            { x: 5200, y: 430, w: 120, h: 20, color: 0x333399 }, // Arena platforms
            { x: 5500, y: 360, w: 120, h: 20, color: 0x333399 },
            { x: 5800, y: 430, w: 120, h: 20, color: 0x333399 },
            { x: 6000, y: 480, w: 120, h: 20, color: 0x333399 },
        ];

        platformData.forEach(p => {
            const gfx = this.add.graphics();
            gfx.fillStyle(p.color);
            gfx.fillRect(0, 0, p.w, p.h);
            // Glowing edge
            gfx.lineStyle(2, 0x8888ff, 0.8);
            gfx.strokeRect(0, 0, p.w, p.h);
            const tex = gfx.generateTexture(`plat5_${p.x}_${p.y}`, p.w, p.h);
            gfx.destroy();

            const plat = this.platforms.create(p.x + p.w / 2, p.y, `plat5_${p.x}_${p.y}`);
            plat.setImmovable(true);
            plat.refreshBody();
        });

        // Moving platforms (tweened)
        this.movingPlatforms = this.physics.add.group();
        const movingData = [
            { x: 3250, y: 300, range: 150, axis: 'y', speed: 1500 },
            { x: 3450, y: 380, range: 150, axis: 'y', speed: 1800 },
            { x: 3650, y: 300, range: 150, axis: 'y', speed: 1600 },
        ];

        movingData.forEach(m => {
            const g = this.add.graphics();
            g.fillStyle(0x8888ff);
            g.fillRect(0, 0, 80, 16);
            g.generateTexture(`mplat5_${m.x}`, 80, 16);
            g.destroy();

            const mp = this.movingPlatforms.create(m.x, m.y, `mplat5_${m.x}`);
            mp.setImmovable(true);
            mp.body.allowGravity = false;

            const prop = m.axis === 'y' ? 'y' : 'x';
            this.tweens.add({
                targets: mp,
                [prop]: m.axis === 'y' ? m.y + m.range : m.x + m.range,
                duration: m.speed,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                onUpdate: () => mp.body.reset(mp.x, mp.y)
            });
        });
    }

    createTraps() {
        this.traps = this.physics.add.staticGroup();
        this.trapTimers = [];

        // Immediate spike fields
        const immediateSpikes = [
            { x: 2150, y: 535 }, { x: 2180, y: 535 }, { x: 2210, y: 535 },
            { x: 2240, y: 535 }, { x: 2300, y: 535 }, { x: 2360, y: 535 },
            { x: 2420, y: 535 }, { x: 2450, y: 535 },
        ];

        immediateSpikes.forEach(s => this.addSpike(s.x, s.y, true));

        // Level-Devil delayed traps — appear as player progresses
        const delayedTraps = [
            { x: 400, y: 474, delay: 3500 },
            { x: 600, y: 404, delay: 4000 },
            { x: 800, y: 344, delay: 4500 },
            { x: 1200, y: 504, delay: 5000 },
            { x: 1380, y: 444, delay: 5200 },
            { x: 1560, y: 384, delay: 5400 },
            { x: 1740, y: 324, delay: 5600 },
            { x: 3200, y: 284, delay: 2000 },
            { x: 3400, y: 364, delay: 2200 },
            { x: 3600, y: 284, delay: 2400 },
            { x: 3800, y: 364, delay: 2600 },
            { x: 4300, y: 404, delay: 1500 },
            { x: 4600, y: 334, delay: 1800 },
            { x: 4900, y: 404, delay: 2100 },
        ];

        delayedTraps.forEach(t => {
            const timer = this.time.delayedCall(t.delay, () => {
                this.addSpike(t.x, t.y);
                this.showTrapWarning();
            });
            this.trapTimers.push(timer);
        });

        // Projectile trap in boss arena (fired by boss)
        this.bossProjectiles = this.physics.add.group();
    }

    addSpike(x, y, immediate = false) {
        const g = this.add.graphics();
        g.fillStyle(0xff2222);
        // Triangle spike
        g.fillTriangle(0, 16, 8, 0, 16, 16);
        g.generateTexture(`spike5_${x}_${y}`, 16, 16);
        g.destroy();

        const spike = this.traps.create(x, y, `spike5_${x}_${y}`);
        spike.setImmovable(true);
        spike.refreshBody();

        if (!immediate) {
            spike.setAlpha(0);
            this.tweens.add({ targets: spike, alpha: 1, duration: 400 });
        }
        return spike;
    }

    showTrapWarning() {
        if (this.warningText) this.warningText.destroy();
        this.warningText = this.add.text(400, 30, '⚠ TRAP!', {
            fontSize: '22px', fill: '#ff4444', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4
        }).setScrollFactor(0).setOrigin(0.5);
        this.tweens.add({
            targets: this.warningText, alpha: 0, duration: 1000,
            onComplete: () => { if (this.warningText) this.warningText.destroy(); }
        });
    }

    createCoins() {
        this.coins = this.physics.add.staticGroup();
        const coinPositions = [
            { x: 420, y: 465 }, { x: 460, y: 465 },
            { x: 620, y: 395 }, { x: 660, y: 395 },
            { x: 820, y: 335 }, { x: 860, y: 335 },
            { x: 1020, y: 275 }, { x: 1060, y: 275 },
            { x: 1910, y: 255 }, { x: 1950, y: 255 },
            { x: 2620, y: 455 }, { x: 2660, y: 455 },
            { x: 2820, y: 395 }, { x: 2860, y: 395 },
            { x: 4320, y: 395 }, { x: 4620, y: 325 },
            { x: 4920, y: 395 }, { x: 5520, y: 335 },
            { x: 5820, y: 405 }, { x: 6020, y: 455 },
        ];

        coinPositions.forEach(c => {
            const g = this.add.graphics();
            g.fillStyle(0xffdd00);
            g.fillCircle(8, 8, 8);
            g.lineStyle(2, 0xffaa00);
            g.strokeCircle(8, 8, 8);
            g.generateTexture(`coin5_${c.x}`, 16, 16);
            g.destroy();

            const coin = this.coins.create(c.x, c.y, `coin5_${c.x}`);
            coin.refreshBody();
            this.tweens.add({
                targets: coin, y: c.y - 8, duration: 800 + Math.random() * 400,
                yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });
        });
    }

    createPowerUps() {
        this.powerUpGroup = this.physics.add.staticGroup();

        const powerUpData = [
            { x: 1000, y: 270, type: 'speed', color: 0x00ffff, label: '⚡' },
            { x: 2800, y: 390, type: 'shield', color: 0x00ff88, label: '🛡' },
            { x: 4600, y: 320, type: 'slowtime', color: 0xaa00ff, label: '⏱' },
            { x: 5500, y: 330, type: 'invincible', color: 0xffff00, label: '★' },
        ];

        powerUpData.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(p.color, 0.9);
            g.fillRoundedRect(0, 0, 28, 28, 6);
            g.lineStyle(2, 0xffffff, 1);
            g.strokeRoundedRect(0, 0, 28, 28, 6);
            g.generateTexture(`pu5_${p.type}_${p.x}`, 28, 28);
            g.destroy();

            const pu = this.powerUpGroup.create(p.x, p.y, `pu5_${p.type}_${p.x}`);
            pu.powerUpType = p.type;
            pu.refreshBody();

            // Floating label
            this.add.text(p.x, p.y - 22, p.label, {
                fontSize: '14px', fontFamily: 'monospace'
            }).setOrigin(0.5);

            this.tweens.add({
                targets: pu, y: p.y - 10, duration: 1000,
                yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });
        });
    }

    createHiddenAreas() {
        // Secret sky passage above Section 2 — contains bonus coins + shield
        this.hiddenGroup = this.physics.add.staticGroup();

        const secretPlatforms = [
            { x: 1250, y: 150, w: 80, h: 16 },
            { x: 1420, y: 120, w: 80, h: 16 },
            { x: 1590, y: 150, w: 80, h: 16 },
        ];

        secretPlatforms.forEach(p => {
            const g = this.add.graphics();
            g.fillStyle(0xffffff, 0.15); // nearly invisible
            g.fillRect(0, 0, p.w, p.h);
            g.generateTexture(`hplat5_${p.x}`, p.w, p.h);
            g.destroy();

            const hp = this.hiddenGroup.create(p.x, p.y, `hplat5_${p.x}`);
            hp.setImmovable(true);
            hp.refreshBody();
        });

        // Bonus coins in hidden area
        [1260, 1300, 1340, 1430, 1470, 1600, 1640].forEach(cx => {
            const g = this.add.graphics();
            g.fillStyle(0xffdd00, 0.3);
            g.fillCircle(8, 8, 8);
            g.generateTexture(`hcoin5_${cx}`, 16, 16);
            g.destroy();
            const hc = this.hiddenGroup.create(cx, 100, `hcoin5_${cx}`);
            hc.isHiddenCoin = true;
            hc.refreshBody();
        });
    }

    createBoss() {
        // Boss starts off-screen, activates when player enters arena (x > 5100)
        this.boss = this.add.graphics();
        this.drawBossGraphic();

        this.bossContainer = this.add.container(5700, 460);
        this.bossContainer.add(this.boss);
        this.bossContainer.setDepth(100); // Higher depth to be sure it's visible

        this.bossHP = 10;
        this.bossMaxHP = 10;
        this.bossPhysicsBody = this.physics.add.existing(
            this.add.rectangle(5700, 515, 80, 90, 0x000000, 0),
            false
        );
        this.bossPhysicsBody.body.setCollideWorldBounds(true);
        this.bossPhysicsBody.body.allowGravity = false; // Static position on the floor
        this.bossPhysicsBody.body.setImmovable(true);

        // HP bar (hidden until activated)
        this.bossHPBarBg = this.add.rectangle(400, 80, 400, 24, 0x000000, 0.7).setScrollFactor(0).setDepth(400);
        this.bossHPBar = this.add.rectangle(400 - 196, 80, 392, 18, 0xff2222).setScrollFactor(0).setOrigin(0, 0.5).setDepth(401);
        this.bossLabel = this.add.text(400, 52, '⚔️ THE HELLFORGE MONARCH ⚔️', {
            fontSize: '18px', fill: '#ff4444', fontFamily: 'monospace', fontStyle: 'bold',
            stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(401);

        // Hide until boss activates
        [this.bossHPBarBg, this.bossHPBar, this.bossLabel].forEach(o => o.setVisible(false));
    }

    drawBossGraphic() {
        this.boss.clear();
        // Body
        this.boss.fillStyle(0xcc0000);
        this.boss.fillRect(-40, -45, 80, 90);
        // Eyes
        this.boss.fillStyle(0xffff00);
        this.boss.fillCircle(-15, -20, 12);
        this.boss.fillCircle(15, -20, 12);
        this.boss.fillStyle(0x000000);
        this.boss.fillCircle(-15, -20, 6);
        this.boss.fillCircle(15, -20, 6);
        // Mouth
        this.boss.fillStyle(0x000000);
        this.boss.fillRect(-25, 5, 50, 10);
        // Teeth
        this.boss.fillStyle(0xffffff);
        for (let i = 0; i < 5; i++) {
            this.boss.fillTriangle(-22 + i * 11, 5, -17 + i * 11, 5, -19 + i * 11, 15);
        }
        // Arms
        this.boss.fillStyle(0x990000);
        this.boss.fillRect(-65, -30, 25, 15);
        this.boss.fillRect(40, -30, 25, 15);
        // Crown
        this.boss.fillStyle(0xffdd00);
        this.boss.fillRect(-35, -55, 70, 12);
        this.boss.fillTriangle(-30, -55, -20, -75, -10, -55);
        this.boss.fillTriangle(-5, -55, 5, -75, 15, -55);
        this.boss.fillTriangle(20, -55, 30, -75, 40, -55);
    }

    activateBoss() {
        if (this.bossActivated) return;
        this.bossActivated = true;

        if (this.bossContainer) {
            this.bossContainer.setAlpha(1);
            this.bossContainer.setVisible(true);
        }

        [this.bossHPBarBg, this.bossHPBar, this.bossLabel].forEach(o => o.setVisible(true));

        // Hide regular skip level button and show Skip Boss button
        if (this.skipBtn) this.skipBtn.setVisible(false);
        this.createSkipBossButton();

        // Boss movement pattern
        this.bossDirection = 1;
        this.bossSpeed = 120;

        this.bossAttackTimer = this.time.addEvent({
            delay: 2000,
            callback: this.bossAttack,
            callbackScope: this,
            loop: true
        });

        this.bossMoveTimer = this.time.addEvent({
            delay: 2500,
            callback: () => {
                this.bossDirection *= -1;
                this.bossPhysicsBody.body.setVelocityX(this.bossSpeed * this.bossDirection);
            },
            loop: true
        });

        // Start horizontal movement
        this.bossPhysicsBody.body.setVelocityX(this.bossSpeed);

        // Phase 2 trigger at 50% HP
        this.bossPhase = 1;
    }

    createSkipBossButton() {
        this.skipBossBtn = this.add.text(794, 594, '⏭ SKIP BOSS FIGHT', {
            fontSize: '12px', fill: '#ffffff', backgroundColor: '#990000', padding: { x: 8, y: 5 },
            fontFamily: 'monospace'
        })
            .setOrigin(1, 1).setScrollFactor(0).setInteractive({ useHandCursor: true }).setDepth(400);

        this.skipBossBtn.on('pointerover', () => this.skipBossBtn.setStyle({ backgroundColor: '#cc0000' }));
        this.skipBossBtn.on('pointerout', () => this.skipBossBtn.setStyle({ backgroundColor: '#990000' }));
        this.skipBossBtn.on('pointerdown', () => {
            if (this.bossPhysicsBody) {
                this.bossHP = 0;
                this.handleBossDefeated();
            }
        });
    }

    bossAttack() {
        if (!this.player || this.bossDefeated) return;

        const bx = this.bossPhysicsBody.x;
        const by = this.bossPhysicsBody.y;

        // Shoot 3 projectiles in spread
        const angles = this.bossPhase === 1 ? [-15, 0, 15] : [-30, -15, 0, 15, 30];

        angles.forEach(angle => {
            const g = this.add.graphics();
            g.fillStyle(0xff6600);
            g.fillCircle(6, 6, 6);
            g.generateTexture('bproj5', 12, 12);
            g.destroy();

            const proj = this.bossProjectiles.create(bx, by - 20, 'bproj5');
            proj.body.allowGravity = false;

            const rad = Phaser.Math.DegToRad(angle - 90);
            const speed = 250 + (this.bossPhase === 2 ? 80 : 0);
            proj.setVelocity(Math.cos(rad) * speed, Math.sin(rad) * speed);

            this.time.delayedCall(3000, () => { if (proj.active) proj.destroy(); });
        });
    }

    damageBoss() {
        if (this.bossDefeated || !this.bossActivated) return;
        this.bossHP--;

        this.cameras.main.shake(150, 0.015);

        // Update HP bar
        const pct = this.bossHP / this.bossMaxHP;
        this.bossHPBar.setScale(pct, 1);
        this.bossHPBar.setFillStyle(pct > 0.5 ? 0xff2222 : 0xff8800);

        // Flash boss red
        this.tweens.add({
            targets: this.bossContainer, alpha: 0.3, duration: 100,
            yoyo: true, repeat: 2,
            onComplete: () => this.bossContainer.setAlpha(1)
        });

        // Phase 2 at 50%
        if (this.bossHP <= this.bossMaxHP / 2 && this.bossPhase === 1) {
            this.bossPhase = 2;
            this.bossSpeed = 200;
            this.bossAttackTimer.delay = 1200;
            this.showMessage('⚠ PHASE 2 — He\'s enraged!', '#ff8800');
        }

        if (this.bossHP <= 0) {
            this.handleBossDefeated();
        }
    }

    handleBossDefeated() {
        if (this.bossDefeated) return;
        this.bossDefeated = true;

        if (this.skipBossBtn) this.skipBossBtn.destroy();
        this.bossAttackTimer.remove();
        this.bossMoveTimer.remove();
        this.bossPhysicsBody.body.setVelocity(0, 0);

        // --- VICTORY SEQUENCE START ---
        // 1. Slow down time for dramatic impact
        this.time.timeScale = 0.2;

        // 2. Initial dramatic effects
        this.cameras.main.shake(1200, 0.04);
        this.cameras.main.flash(800, 255, 255, 255);

        // 3. Multi-phase explosion animation — screen-space so always visible
        const bsx = 400; // screen center X
        const bsy = 340; // screen center Y
        for (let i = 0; i < 40; i++) {
            this.time.delayedCall(i * 40, () => {
                const ex = bsx + Phaser.Math.Between(-160, 160);
                const ey = bsy + Phaser.Math.Between(-120, 120);
                const eg = this.add.graphics().setScrollFactor(0).setDepth(450);
                const colors = [0xffffff, 0xffaa00, 0xff6600, 0xff0000, 0x00ffff, 0xffdd00];
                eg.fillStyle(colors[Phaser.Math.Between(0, colors.length - 1)]);
                eg.fillCircle(0, 0, Phaser.Math.Between(14, 32));
                eg.x = ex; eg.y = ey;

                this.tweens.add({
                    targets: eg, alpha: 0, scaleX: 4, scaleY: 4, duration: 500,
                    ease: 'Quad.easeOut',
                    onComplete: () => eg.destroy()
                });
            });
        }

        // 4. "SYSTEM LIBERATED" Text Announcement
        this.time.delayedCall(800, () => {
            const vicText = this.add.text(400, 250, 'SYSTEM LIBERATED', {
                fontSize: '56px', fill: '#00ff88', fontFamily: 'monospace',
                fontStyle: 'bold', stroke: '#000', strokeThickness: 8,
                backgroundColor: '#000000cc', padding: { x: 20, y: 10 }
            }).setOrigin(0.5).setScrollFactor(0).setDepth(400).setAlpha(0).setScale(0.5);

            // Make the boss disappear smoothly as the text appears
            if (this.bossContainer && this.bossContainer.active) {
                this.tweens.add({
                    targets: this.bossContainer,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => {
                        if (this.bossContainer.active) this.bossContainer.destroy();
                    }
                });
            }

            // Glitchy/Dramatic entrance
            this.tweens.add({
                targets: vicText,
                alpha: 1, scale: 1, duration: 200,
                ease: 'Back.easeOut',
                onComplete: () => {
                    this.cameras.main.shake(300, 0.02);
                }
            });

            // Sparkles on text
            this.time.addEvent({
                delay: 150, repeat: 10,
                callback: () => {
                    const tx = 400 + Phaser.Math.Between(-200, 200);
                    const ty = 250 + Phaser.Math.Between(-30, 30);
                    const s = this.add.circle(tx, ty, 4, 0xffffff).setScrollFactor(0).setDepth(401);
                    this.tweens.add({ targets: s, alpha: 0, scale: 2, duration: 300, onComplete: () => s.destroy() });
                }
            });
        });

        // 5. Finalize the victory
        this.time.delayedCall(2500, () => {
            // Restore normal time scale
            this.time.timeScale = 1.0;
            this.showMessage('BOSS DEFEATED! Reach the final gateway!', '#00ff88');

            // Reveal exit door
            if (this.exitDoor) {
                this.exitDoor.setVisible(true);
                this.exitDoor.refreshBody();
                this.cameras.main.pan(this.exitDoor.x, this.exitDoor.y, 1000, 'Sine.easeInOut');
            }
        });
    }

    createDoor() {
        const g = this.add.graphics();
        g.fillStyle(0x8800ff);
        g.fillRect(0, 0, 40, 60);
        g.fillStyle(0xaa44ff);
        g.fillRect(5, 5, 30, 50);
        g.fillStyle(0xffffff);
        g.fillCircle(32, 35, 4);
        g.generateTexture('door5', 40, 60);
        g.destroy();

        // Door hidden until boss dies
        this.exitDoor = this.physics.add.staticImage(6300, 520, 'door5');
        this.exitDoor.setVisible(false);
        this.exitDoor.refreshBody();

        // Puzzle trigger zone (before boss — at x=5000)
        const pg = this.add.graphics();
        pg.fillStyle(0x8800ff, 0.6);
        pg.fillRect(0, 0, 30, 70);
        pg.generateTexture('puzzlegate5', 30, 70);
        pg.destroy();

        this.puzzleGate = this.physics.add.staticImage(5050, 515, 'puzzlegate5');

        const pulseText = this.add.text(5050, 470, '? PUZZLE', {
            fontSize: '11px', fill: '#cc88ff', fontFamily: 'monospace'
        }).setOrigin(0.5);
        this.tweens.add({ targets: pulseText, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });
    }

    createPlayer() {
        const g = this.add.graphics();
        // Hat
        g.fillStyle(0xdd2222);
        g.fillRect(4, 0, 24, 10);
        g.fillRect(0, 10, 32, 6);
        // Face
        g.fillStyle(0xffcc99);
        g.fillRect(4, 16, 24, 18);
        // Eyes
        g.fillStyle(0x000000);
        g.fillRect(9, 20, 5, 5);
        g.fillRect(18, 20, 5, 5);
        // Moustache
        g.fillStyle(0x5c3d1e);
        g.fillRect(7, 28, 18, 4);
        // Body (overalls)
        g.fillStyle(0x1155cc);
        g.fillRect(2, 34, 28, 20);
        // Buttons
        g.fillStyle(0xffffff);
        g.fillRect(8, 38, 4, 4);
        g.fillRect(20, 38, 4, 4);
        // Legs
        g.fillStyle(0x5c3d1e);
        g.fillRect(4, 54, 10, 10);
        g.fillRect(18, 54, 10, 10);
        g.generateTexture('player5', 32, 64);
        g.destroy();

        this.player = this.physics.add.sprite(80, 470, 'player5');
        this.player.setCollideWorldBounds(true);
        this.player.body.setGravityY(PHYSICS.EXTRA_GRAVITY || 200);
        this.player.setMaxVelocity(500, 600);

        // Clamp jump height — fixes the "jump too high" issue
        this.player.maxJumpVelocity = -500;

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

        // Lives/score come from init(data) — not reset here on restart
        this.hasShield = false;
        this.speedBoost = false;
        this.slowTime = false;
        this.invincible = false;

        this.isDead = false;
        this.puzzleSolved = false;
        this.puzzleOpen = false;
    }

    createHUD() {
        this.hudLives = this.add.text(16, 16, `❤ ${this.lives}`, {
            fontSize: '20px', fill: '#ff4444', fontFamily: 'monospace'
        }).setScrollFactor(0);

        this.hudScore = this.add.text(16, 44, `Score: ${this.score}`, {
            fontSize: '18px', fill: '#ffdd00', fontFamily: 'monospace'
        }).setScrollFactor(0);

        this.hudLevel = this.add.text(400, 16, 'Level 5 — Sky Fortress', {
            fontSize: '16px', fill: '#aaaaff', fontFamily: 'monospace'
        }).setOrigin(0.5, 0).setScrollFactor(0);

        this.hudPower = this.add.text(16, 72, '', {
            fontSize: '14px', fill: '#00ffff', fontFamily: 'monospace'
        }).setScrollFactor(0);
    }

    setupControls() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
        });
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.createSkipLevelButton();
    }

    setupColliders() {
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.player, this.movingPlatforms);
        this.physics.add.collider(this.player, this.hiddenGroup);

        this.physics.add.overlap(this.player, this.traps, this.handleTrapHit, null, this);
        this.physics.add.overlap(this.player, this.coins, this.collectCoin, null, this);
        this.physics.add.overlap(this.player, this.hiddenGroup, this.collectHiddenCoin, null, this);
        this.physics.add.overlap(this.player, this.powerUpGroup, this.collectPowerUp, null, this);
        this.physics.add.overlap(this.player, this.puzzleGate, this.triggerPuzzle, null, this);
        this.physics.add.overlap(this.player, this.exitDoor, this.enterDoor, null, this);
        this.physics.add.overlap(this.player, this.bossProjectiles, this.handleProjectileHit, null, this);

        // Boss physics body must collide with platforms so it stands on the floor
        this.physics.add.collider(this.bossPhysicsBody, this.platforms);

        // Player collides with boss to enable stomping (blocked.down)
        this.physics.add.collider(this.player, this.bossPhysicsBody);
    }

    handleTrapHit() {
        if (this.invincible || this.isDead || this._hitCooldown) return;
        if (this.hasShield) { this.hasShield = false; this.hudPower.setText(''); return; }
        this.playerDie();
    }

    handleProjectileHit(player, proj) {
        if (this.invincible || this.isDead) return;
        proj.destroy();
        if (this.hasShield) { this.hasShield = false; this.hudPower.setText(''); return; }
        this.playerDie();
    }

    collectCoin(player, coin) {
        coin.destroy();
        this.score += 100;
        this.hudScore.setText(`Score: ${this.score}`);
    }

    collectHiddenCoin(player, obj) {
        if (obj.isHiddenCoin && obj.active) {
            obj.destroy();
            this.score += 500;
            this.hudScore.setText(`Score: ${this.score}`);
            this.showMessage('✨ SECRET DATA RECOVERED!', '#00ff88');
        }
    }

    collectPowerUp(player, p) {
        p.destroy();
        if (p.type === 'shield') {
            this.hasShield = true;
            this.hudPower.setText('🛡 SHIELD ACTIVE');
            this.player.setTint(0x00ffcc);
        } else if (p.type === 'boost') {
            this.speedBoost = true;
            this.hudPower.setText('⚡ SPEED BOOST');
            this.time.delayedCall(5000, () => {
                this.speedBoost = false;
                this.hudPower.setText('');
            });
        }
    }

    triggerPuzzle(player, gate) {
        if (this.puzzleOpen || this.puzzleSolved) return;
        this.puzzleOpen = true;
        if (gate && gate.destroy) gate.destroy();
        else if (this.puzzleGate && this.puzzleGate.destroy) this.puzzleGate.destroy();

        const puzzle = new MinesweeperPuzzle(this, () => {
            this.puzzleSolved = true;
            this.puzzleOpen = false;
            this.bossCountdownActive = true; // block movement + auto-trigger during intro

            // Pan camera dramatically to the boss arena
            this.cameras.main.stopFollow();
            this.cameras.main.pan(5700, 420, 1500, 'Sine.easeInOut', false, (cam, pct) => {
                if (pct === 1) {
                    this.cameras.main.shake(400, 0.02);
                    this.showMessage('🚨 BOSS DETECTED!', '#ffdd00');

                    // Teleport player into the arena — close enough to see the boss
                    this.player.setPosition(5500, 500);
                    this.player.setVelocity(0, 0);

                    // Show countdown on screen
                    const countdownBg = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.55)
                        .setScrollFactor(0).setDepth(500);
                    const countdownLabel = this.add.text(400, 260, 'GET READY...', {
                        fontSize: '28px', fill: '#ffdd00', fontFamily: 'monospace',
                        stroke: '#000', strokeThickness: 6
                    }).setOrigin(0.5).setScrollFactor(0).setDepth(501);
                    const countdownNum = this.add.text(400, 320, '5', {
                        fontSize: '72px', fill: '#ffffff', fontFamily: 'monospace',
                        stroke: '#000', strokeThickness: 8
                    }).setOrigin(0.5).setScrollFactor(0).setDepth(501);

                    let count = 5;
                    const tick = () => {
                        count--;
                        if (count > 0) {
                            countdownNum.setText(String(count));
                            this.time.delayedCall(1000, tick);
                        } else {
                            // Countdown done — start the fight
                            countdownBg.destroy();
                            countdownLabel.destroy();
                            countdownNum.destroy();
                            this.bossCountdownActive = false;
                            this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
                            this.activateBoss();
                            this.showMessage('⚔ FIGHT!', '#ff4444');
                        }
                    };
                    this.time.delayedCall(1000, tick);
                }
            });
        });
        puzzle.open();
    }

    enterDoor(player, door) {
        if (!this.bossDefeated) return;
        door.destroy();
        this.scene.start('BootScene', { win: true, score: this.score });
    }

    playerDie() {
        if (this.isDead || this.invincible || this._hitCooldown) return;

        // Shield absorbs one hit: knockback, no heart loss
        if (this.hasShield) {
            if (this._shieldCooldown) return;
            this._shieldCooldown = true;
            this.hasShield = false;
            if (this.hudPower) this.hudPower.setText('🛡 SHIELD BROKEN!');
            this.player.setTint(0x00ff88);
            const kDir = this.player.flipX ? 1 : -1;
            this.player.setVelocity(kDir * 220, -320);
            this.time.delayedCall(700, () => {
                if (this.player) this.player.clearTint();
                this._shieldCooldown = false;
                if (this.hudPower) this.hudPower.setText('');
            });
            return;
        }

        // Deduct 1 heart
        this._hitCooldown = true;
        this.lives--;
        this.hudLives.setText(`❤ ${this.lives}`);

        if (this.lives <= 0) {
            this.isDead = true;
            this.player.setTint(0xff0000);
            this.player.setVelocity(0, -300);
            this.time.delayedCall(900, () => {
                this.scene.restart({ lives: 3, score: this.score });
            });
            return;
        }

        // Hearts remain — bounce off spike, flash, stay in level
        const knockDir = this.player.flipX ? 1 : -1;
        this.player.setVelocity(knockDir * 220, -320);
        this.player.setTint(0xff4444);

        const flashEvent = this.time.addEvent({
            delay: 100, repeat: 14,
            callback: () => {
                if (this.player?.active)
                    this.player.setAlpha(this.player.alpha > 0.5 ? 0.2 : 1);
            }
        });

        this.time.delayedCall(1500, () => {
            this._hitCooldown = false;
            if (this.player?.active) {
                this.player.clearTint();
                this.player.setAlpha(1);
            }
            flashEvent.remove();
        });
    }

    showMessage(text, color) {
        const msg = this.add.text(400, 150, text, {
            fontSize: '32px', fill: color, fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4, backgroundColor: '#00000088',
            padding: { x: 12, y: 6 }
        }).setOrigin(0.5).setScrollFactor(0);

        this.time.delayedCall(2500, () => { if (msg.active) msg.destroy(); });
    }

    update() {
        if (this.isDead || this.puzzleOpen || this.bossCountdownActive) return;

        const onGround = this.player.body.blocked.down;
        const speed = this.speedBoost ? 280 : 190;

        const goLeft = this.cursors.left.isDown || this.wasd.left.isDown;
        const goRight = this.cursors.right.isDown || this.wasd.right.isDown;
        const jump = Phaser.Input.Keyboard.JustDown(this.cursors.up)
            || Phaser.Input.Keyboard.JustDown(this.wasd.up)
            || Phaser.Input.Keyboard.JustDown(this.spaceKey);

        if (goLeft) this.player.setVelocityX(-speed);
        else if (goRight) this.player.setVelocityX(speed);
        else this.player.setVelocityX(0);

        if (jump && onGround) {
            // Clamped jump — prevents flying off screen
            this.player.setVelocityY(this.player.maxJumpVelocity);
        }

        // Flip sprite direction
        if (goLeft) this.player.setFlipX(true);
        else if (goRight) this.player.setFlipX(false);

        // While invincible, float above gaps instead of falling through them
        if (this.invincible && this.player.y > 560) {
            this.player.setVelocityY(-220);
        }

        // Kill if fell through a gap — instant restart, no hearts lost (blocked while invincible)
        if (this.player.y > 620 && !this.invincible) this.playerFell();

        // Sync boss container and handle combat logic
        if (this.bossContainer && this.bossContainer.active && !this.bossDefeated) {
            // Always sync position so the container is always exactly where the hit-box is
            this.bossContainer.x = this.bossPhysicsBody.x;
            this.bossContainer.y = this.bossPhysicsBody.y - 10;

            if (this.bossActivated) {
                // Player stomps boss from above
                const pb = this.player.body;
                const bb = this.bossPhysicsBody.body;
                // Check for overlap + moving down + being above
                const stomping = (pb.blocked.down || pb.touching.down)
                    && this.player.y < this.bossPhysicsBody.y - 15
                    && Math.abs(this.player.x - this.bossPhysicsBody.x) < 65;

                if (stomping && !this._lastStomp) {
                    this._lastStomp = true;
                    this.player.setVelocityY(-350); // Bounce higher
                    this.damageBoss();
                    this.time.delayedCall(250, () => { this._lastStomp = false; });
                }
            } else {
                // Not activated yet — check for auto-activation if countdown isn't taking care of it
                if (this.player.x > 5150 && !this.bossCountdownActive) {
                    this.activateBoss();
                }
            }
        }
    }
}