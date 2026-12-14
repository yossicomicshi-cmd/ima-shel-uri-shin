const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const lightCanvas = document.createElement('canvas');
const lightCtx = lightCanvas.getContext('2d');

function resizeCanvasToFullScreen() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    lightCanvas.width = canvas.width;
    lightCanvas.height = canvas.height;
}
resizeCanvasToFullScreen();

// קבועי איזון ומשחק
const SWORD_MAX_USES = 3;
const MIN_SECTOR = -3;
const MAX_SECTOR = 3;

let day = 1;
let isNight = false;
let phaseTimer = 30;
let totalSecondsSurvived = 0;
let wood = 10;
let stone = 0;
let wool = 0;
let rescuedCount = 0;
let gameRunning = true;
let isShopOpen = false;
let frameCount = 0;
let campfireFuel = 100;

let nightEvent = 'normal';
let lastNightWasSpecial = false;
let nightBanner = { text: '', subtext: '', color: '#fff', timer: 0 };

let currentSector = { x: 0, y: 0 };
const worldSectors = {};

const homeCampfire = { x: Math.round(canvas.width * 0.5), y: Math.round(canvas.height * 0.5) };
const homeBarn = { x: Math.round(canvas.width * 0.34), y: Math.round(canvas.height * 0.35) };
const merchantSpot = { x: Math.round(canvas.width * 0.66), y: Math.round(canvas.height * 0.37) };

const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2 };

const player = {
    x: homeCampfire.x + 35,
    y: homeCampfire.y + 35,
    speed: 3.6,
    radius: 14,
    hp: 100,
    maxHp: 100,
    hurtTimer: 0,
    swordLevel: 1,
    swordUses: 0,
    swingTimer: 0,
    swingAngle: 0,
    facing: 1,
    isMoving: false,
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