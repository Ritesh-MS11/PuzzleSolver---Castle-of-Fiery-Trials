// src/scenes/BaseLevel.js
import { PHYSICS } from '../utils/Constants.js';

export class BaseLevel extends Phaser.Scene {
    constructor(config) {
        super(config);
    }

    // Phaser calls init() before create() on every start/restart.
    // Passing { lives, score } to scene.restart() lands here.
    init(data) {
        this.lives = (data && data.lives != null) ? data.lives : 3;
        this.score = (data && data.score != null) ? data.score : 0;
    }

    // ── Shared player texture ──────────────────────────────────────────
    createPlayerTexture(key) {
        if (this.textures.exists(key)) return;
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
        // Body
        g.fillStyle(0x1155cc);
        g.fillRect(2, 34, 28, 20);
        g.fillStyle(0xffffff);
        g.fillRect(8, 38, 4, 4);
        g.fillRect(20, 38, 4, 4);
        // Legs
        g.fillStyle(0x5c3d1e);
        g.fillRect(4, 54, 10, 10);
        g.fillRect(18, 54, 10, 10);
        g.generateTexture(key, 32, 64);
        g.destroy();
    }

    // ── Shared spike texture ───────────────────────────────────────────
    createSpikeAt(group, x, y, texKey) {
        if (!this.textures.exists(texKey)) {
            const g = this.add.graphics();
            g.fillStyle(0xff2222);
            g.fillTriangle(0, 16, 8, 0, 16, 16);
            g.generateTexture(texKey, 16, 16);
            g.destroy();
        }
        const spike = group.create(x, y, texKey);
        spike.setImmovable(true);
        spike.refreshBody();
        return spike;
    }

    // ── Shared coin texture ────────────────────────────────────────────
    createCoinAt(group, x, y, texKey) {
        if (!this.textures.exists(texKey)) {
            const g = this.add.graphics();
            g.fillStyle(0xffdd00);
            g.fillCircle(8, 8, 8);
            g.lineStyle(2, 0xffaa00);
            g.strokeCircle(8, 8, 8);
            g.generateTexture(texKey, 16, 16);
            g.destroy();
        }
        const coin = group.create(x, y, texKey);
        coin.refreshBody();
        this.tweens.add({
            targets: coin, y: y - 8, duration: 800 + Math.random() * 400,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
        return coin;
    }

    // ── Shared HUD ─────────────────────────────────────────────────────
    createBaseHUD(levelName) {
        this.hudLives = this.add.text(16, 16, `❤ ${this.lives}`, {
            fontSize: '20px', fill: '#ff4444', fontFamily: 'monospace'
        }).setScrollFactor(0).setDepth(100);

        this.hudScore = this.add.text(16, 44, `Score: ${this.score}`, {
            fontSize: '18px', fill: '#ffdd00', fontFamily: 'monospace'
        }).setScrollFactor(0).setDepth(100);

        this.hudLevel = this.add.text(400, 16, levelName, {
            fontSize: '16px', fill: '#ffffff', fontFamily: 'monospace'
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

        this.hudPower = this.add.text(16, 72, '', {
            fontSize: '14px', fill: '#00ffff', fontFamily: 'monospace'
        }).setScrollFactor(0).setDepth(100);
    }

    updateHUD() {
        if (this.hudLives) this.hudLives.setText(`❤ ${this.lives}`);
        if (this.hudScore) this.hudScore.setText(`Score: ${this.score}`);
    }

    // ── Shared player movement ─────────────────────────────────────────
    handlePlayerMovement() {
        if (!this.player || this.isDead || this.puzzleOpen) return;

        const onGround = this.player.body.blocked.down;
        const speed = this.speedBoost ? 280 : 190;

        const goLeft = this.cursors.left.isDown || this.wasd?.left.isDown;
        const goRight = this.cursors.right.isDown || this.wasd?.right.isDown;
        const jump = Phaser.Input.Keyboard.JustDown(this.cursors.up)
            || (this.wasd && Phaser.Input.Keyboard.JustDown(this.wasd.up))
            || (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey));

        if (goLeft) this.player.setVelocityX(-speed);
        else if (goRight) this.player.setVelocityX(speed);
        else this.player.setVelocityX(0);

        if (jump && onGround) {
            this.player.setVelocityY(-500);
        }

        if (goLeft) this.player.setFlipX(true);
        else if (goRight) this.player.setFlipX(false);

        // While invincible, float above gaps instead of falling through them
        if (this.invincible && this.player.y > 560) {
            this.player.setVelocityY(-220);
        }

        // Gap fall — instant restart, no hearts deducted (blocked while invincible)
        if (this.player.y > 620 && !this.invincible) this.playerFell();
    }

    // ── Shared controls setup ──────────────────────────────────────────
    setupBaseControls() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
        });
        this.spaceKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        );
        this.createSkipLevelButton();
    }

    // ── Skip Level button ──────────────────────────────────────────────
    createSkipLevelButton() {
        this.skipBtn = this.add.text(794, 594, '⏭ SKIP LEVEL', {
            fontSize: '12px', fill: '#ffdd00', fontFamily: 'monospace',
            backgroundColor: '#00000099', padding: { x: 8, y: 4 }
        }).setOrigin(1, 1).setScrollFactor(0).setDepth(200)
            .setInteractive({ useHandCursor: true });

        this.skipBtn.on('pointerover', () => this.skipBtn.setStyle({ fill: '#ffffff' }));
        this.skipBtn.on('pointerout', () => this.skipBtn.setStyle({ fill: '#ffdd00' }));
        this.skipBtn.on('pointerdown', () => {
            if (!this.puzzleOpen && !this.puzzleSolved && this.triggerPuzzle) {
                this.triggerPuzzle();
            }
        });
    }

    // ── Shared trap warning ────────────────────────────────────────────
    showTrapWarning() {
        if (this.warningText) this.warningText.destroy();
        this.warningText = this.add.text(400, 30, '⚠ TRAP!', {
            fontSize: '22px', fill: '#ff4444', fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4
        }).setScrollFactor(0).setOrigin(0.5).setDepth(200);

        this.tweens.add({
            targets: this.warningText, alpha: 0, duration: 1000,
            onComplete: () => { if (this.warningText) this.warningText.destroy(); }
        });
    }

    // ── Shared on-screen message ───────────────────────────────────────
    showMessage(text, color = '#ffffff') {
        const msg = this.add.text(400, 200, text, {
            fontSize: '22px', fill: color, fontFamily: 'monospace',
            stroke: '#000', strokeThickness: 4,
            backgroundColor: '#00000088',
            padding: { x: 12, y: 6 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(200);

        this.time.delayedCall(2500, () => { if (msg.active) msg.destroy(); });
    }

    // ── Power-up countdown timer ───────────────────────────────────────
    startPowerTimer(label, durationMs) {
        if (this._powerTimer) { this._powerTimer.remove(); this._powerTimer = null; }
        if (this._powerInterval) { this._powerInterval.remove(); this._powerInterval = null; }

        let remaining = Math.round(durationMs / 1000);
        const update = () => {
            if (this.hudPower) this.hudPower.setText(`${label}  ${remaining}s`);
        };
        update();

        this._powerInterval = this.time.addEvent({
            delay: 1000, repeat: remaining - 1,
            callback: () => { remaining--; update(); }
        });

        this._powerTimer = this.time.delayedCall(durationMs, () => {
            if (this.hudPower) this.hudPower.setText('');
            if (this._powerInterval) this._powerInterval.remove();
        });
    }

    // ── Shared power-up handler ────────────────────────────────────────
    applyPowerUp(type) {
        const DURATION = 7000;
        switch (type) {
            case 'speed':
                this.speedBoost = true;
                this.startPowerTimer('⚡ SPEED BOOST', DURATION);
                this.time.delayedCall(DURATION, () => { this.speedBoost = false; });
                break;
            case 'shield':
                this.hasShield = true;
                this._shieldCooldown = false; // reset cooldown on fresh pickup
                this.startPowerTimer('🛡 SHIELD', 10000);
                this.time.delayedCall(10000, () => {
                    this.hasShield = false;
                    if (this.hudPower) this.hudPower.setText('');
                });
                break;
            case 'slowtime':
                this.slowTime = true;
                this.physics.world.timeScale = 0.5;
                this.startPowerTimer('⏱ SLOW TIME', DURATION);
                this.time.delayedCall(DURATION, () => {
                    this.slowTime = false;
                    this.physics.world.timeScale = 1;
                });
                break;
            case 'invincible':
                this.invincible = true;
                this.startPowerTimer('★ INVINCIBLE', 5000);
                this.time.delayedCall(5000, () => { this.invincible = false; });
                break;
        }
    }

    // ── Spike / trap hit — knockback + lose heart (restart only at 0 hearts) ─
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
        this.updateHUD();

        if (this.lives <= 0) {
            // No hearts — restart level and reset lives to 3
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

        // Flashing invincibility for 1.5s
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

    // ── Gap fall — instant restart, hearts unaffected ─────────────────
    playerFell() {
        if (this.isDead) return;
        this.isDead = true;
        this.player.setVelocity(0, 0);
        this.player.setTint(0x4444ff);
        this.cameras.main.shake(200, 0.02);
        this.time.delayedCall(400, () => this.scene.restart({ lives: this.lives, score: this.score }));
    }
}