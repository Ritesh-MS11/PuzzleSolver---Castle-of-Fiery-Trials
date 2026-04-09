// src/utils/Constants.js

export const CANVAS = {
    WIDTH: 800,
    HEIGHT: 600
};

// ── Physics & Player ──────────────────────────────────────────────────
export const PHYSICS = {
    GRAVITY: 700,
    PLAYER_SPEED: 190,
    JUMP_VELOCITY: -430,   // Reduced from default — stops over-jumping
    MAX_FALL_SPEED: 600
};

// ── Tile sizes ────────────────────────────────────────────────────────
export const TILE = {
    SIZE: 32
};

// ── Level Devil trap timing (ms) ──────────────────────────────────────
export const TRAP = {
    WARNING_DURATION: 800,   // how long the ⚠ warning flashes before trap appears
    SPIKE_DELAY_MIN: 2000,
    SPIKE_DELAY_MAX: 5000
};

// ── Power-up types ────────────────────────────────────────────────────
export const POWERUP = {
    SPEED_BOOST: 'speed_boost',   // +40% speed for 5s
    SHIELD: 'shield',        // absorbs 1 hit
    EXTRA_LIFE: 'extra_life',    // +1 life
    HINT_TOKEN: 'hint_token',    // reveals puzzle hint for free
    DOUBLE_JUMP: 'double_jump',   // allows a second jump in mid-air for 8s
    SLOW_TRAPS: 'slow_traps'     // delays all future trap spawns by 3s
};

export const POWERUP_DURATION = {
    [POWERUP.SPEED_BOOST]: 5000,
    [POWERUP.DOUBLE_JUMP]: 8000,
    [POWERUP.SLOW_TRAPS]: 3000   // extra delay added to each trap timer
};

// ── Colours used across levels ────────────────────────────────────────
export const COLORS = {
    // HUD
    HUD_BG: 0x000000,
    HUD_TEXT: '#ffffff',
    HUD_ACCENT: '#ffdd00',

    // Platform themes per level
    LEVEL: [
        { bg: 0x1a2e1a, platform: 0x4a7c4a, accent: 0x88ff88 },  // L1 Grassland
        { bg: 0x1a1200, platform: 0x5c3a1a, accent: 0xffaa44 },  // L2 Underground
        { bg: 0x1a001a, platform: 0x3a1a3a, accent: 0xcc44ff },  // L3 Haunted Castle
        { bg: 0x1a0000, platform: 0x5c1a00, accent: 0xff6600 },  // L4 Lava Kingdom
        { bg: 0x00101a, platform: 0x1a3a5c, accent: 0x00ccff }   // L5 Sky Fortress
    ],

    // Trap / danger
    TRAP_WARN: 0xff8800,
    TRAP_ACTIVE: 0xff2200,
    SPIKE: 0xcc0000,

    // Collectibles
    COIN: 0xffdd00,
    GEM: 0x00ffff,
    STAR: 0xffff00,

    // Power-ups
    POWERUP_GLOW: 0xffffff
};

// ── HUD layout ────────────────────────────────────────────────────────
export const HUD = {
    PADDING: 12,
    FONT_SIZE: '14px',
    FONT: 'monospace'
};

// ── Hidden area triggers ──────────────────────────────────────────────
export const HIDDEN = {
    TRIGGER_ALPHA: 0,        // invisible zones
    REVEAL_ALPHA: 0.6,
    BONUS_COINS: 5
};

// ── Scoring ───────────────────────────────────────────────────────────
export const SCORE = {
    COIN: 100,
    GEM: 300,
    ENEMY_KILL: 200,
    PUZZLE_SOLVE: 500,
    LEVEL_COMPLETE: 1000
};

// ── Lives ─────────────────────────────────────────────────────────────
export const LIVES = {
    START: 3,
    MAX: 5
};