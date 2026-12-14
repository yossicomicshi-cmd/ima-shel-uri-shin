const SWORD_MAX_USES = 3;
const SECTOR_HALF = 42; // גודל כל אזור ביער התלת-ממדי (84x84 מטר)
const MIN_SECTOR = -3;
const MAX_SECTOR = 3;

let day = 1;
let isNight = false;
let phaseTimer = 30;
let wood = 10;
let stone = 0;
let wool = 0;
let rescuedCount = 0;
let gameRunning = true;
let isShopOpen = false;
let isPointerLocked = false;
let frameCount = 0;
let campfireFuel = 100;

let nightEvent = 'normal';
let lastNightWasSpecial = false;
let nightBannerTimer = 0;

let currentSector = { x: 0, y: 0 };
const worldSectors = {};

const homeCampfire = { x: 0, z: 0 };
const homeBarn = { x: -13, z: -12 };
const merchantSpot = { x: 13, z: -11 };

const keys = {};

const player = {
    x: 3,
    y: 1.75, // גובה עיניים של הדמות במטרים
    z: 5,
    yaw: 0,
    pitch: 0,
    speed: 9.5,
    radius: 0.7,
    hp: 100,
    maxHp: 100,
    hurtTimer: 0,
    swordLevel: 1,
    swordUses: 0,
    swingTimer: 0,
    flashlightLevel: 0,
    bootsLevel: 0,
    armorLevel: 0
};

const sheep = [];
const followingSheep = [];

function getSwordDamage() {
    if (player.swordLevel === 1) return 1;
    if (player.swordLevel === 2) return 1.5;
    return 3;
}

function getSwordTierName(lvl = player.swordLevel) {
    if (lvl === 1) return 'עץ';
    if (lvl === 2) return 'אבן';
    return 'זהב';
}

function getSectorKey(sx, sy) {
    return `${sx},${sy}`;
}

function getSectorName(sx, sy) {
    if (sx === 0 && sy === 0) return 'הדיר (0,0)';
    let ns = sy < 0 ? 'צפון' : (sy > 0 ? 'דרום' : '');
    let ew = sx < 0 ? 'מערב' : (sx > 0 ? 'מזרח' : '');
    let dir = [ns, ew].filter(Boolean).join('-');
    return `${dir} (${sx},${sy})`;
}

function isMerchantHere() {
    return (day % 3 === 0) && !isNight;
}