// src/scenes/BaseLevel.js
import { PHYSICS } from '../utils/Constants.js';

export class BaseLevel extends Phaser.Scene {
    constructor(config) {
        super(config);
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

        // Clamped jump — prevents jumping too high
        if (jump && onGround) {
            this.player.setVelocityY(-500);
        }

        if (goLeft) this.player.setFlipX(true);
        else if (goRight) this.player.setFlipX(false);

        // Death by falling
        if (this.player.y > 620) this.playerDie();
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
            onComplete: () => {
                if (this.warningText) this.warningText.destroy();
            }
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

    // ── Shared power-up handler ────────────────────────────────────────
    applyPowerUp(type) {
        const DURATION = 7000;
        switch (type) {
            case 'speed':
                this.speedBoost = true;
                this.hudPower?.setText('⚡ SPEED BOOST');
                this.time.delayedCall(DURATION, () => {
                    this.speedBoost = false;
                    this.hudPower?.setText('');
                });
                break;
            case 'shield':
                this.hasShield = true;
                this.hudPower?.setText('🛡 SHIELD');
                break;
            case 'slowtime':
                this.slowTime = true;
                this.physics.world.timeScale = 0.5;
                this.hudPower?.setText('⏱ SLOW TIME');
                this.time.delayedCall(DURATION, () => {
                    this.slowTime = false;
                    this.physics.world.timeScale = 1;
                    this.hudPower?.setText('');
                });
                break;
            case 'invincible':
                this.invincible = true;
                this.hudPower?.setText('★ INVINCIBLE');
                this.time.delayedCall(5000, () => {
                    this.invincible = false;
                    this.hudPower?.setText('');
                });
                break;
        }
    }

    // ── Shared player death ────────────────────────────────────────────
    playerDie() {
        if (this.isDead || this.invincible) return;
        if (this.hasShield) {
            this.hasShield = false;
            this.hudPower?.setText('');
            return;
        }

        this.isDead = true;
        this.player.setTint(0xff0000);
        this.player.setVelocity(0, -300);
        this.lives--;
        this.updateHUD();

        this.time.delayedCall(800, () => {
            if (this.lives <= 0) {
                this.scene.start('BootScene', { win: false, score: this.score });
            } else {
                this.scene.restart();
            }
        });
    }
}