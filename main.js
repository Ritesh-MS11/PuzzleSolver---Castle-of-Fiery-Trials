// main.js
import Phaser from 'phaser';
import { BootScene } from './src/scenes/BootScene.js';
import { Level1 } from './src/scenes/Level1.js';
import { Level2 } from './src/scenes/Level2.js';
import { Level3 } from './src/scenes/Level3.js';
import { Level4 } from './src/scenes/Level4.js';
import { Level5 } from './src/scenes/Level5.js';

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#0a0a1a',
    pixelArt: true,

    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 700 },
            debug: false
        }
    },

    scene: [BootScene, Level1, Level2, Level3, Level4, Level5]
};

new Phaser.Game(config);