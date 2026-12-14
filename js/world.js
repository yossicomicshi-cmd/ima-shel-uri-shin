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

function createTreeAt(x, y) {
    const scale = 0.85 + Math.random() * 0.35;
    return {
        x, y,
        radius: Math.round(22 * scale),
        scale,
        variant: Math.floor(Math.random() * 3),
        hp: 4,
        shake: 0
    };
}

function createRockAt(x, y) {
    const scale = 0.85 + Math.random() * 0.35;
    return {
        x, y,
        radius: Math.round(20 * scale),
        scale,
        variant: Math.floor(Math.random() * 3),
        hp: 5,
        shake: 0
    };
}

function createBerryBushAt(x, y) {
    return {
        x, y,
        radius: 17,
        hasBerries: true,
        regrowTimer: 0
    };
}

function generateSector(sx, sy) {
    const key = getSectorKey(sx, sy);
    if (worldSectors[key]) return worldSectors[key];

    const data = {
        trees: [],
        rocks: [],
        berryBushes: [],
        torches: [],
        fences: [],
        traps: [],
        wolves: [],
        lostSheep: [],
        chests: [],
        snakes: [],
        decorations: []
    };

    const marginX = Math.max(95, Math.round(canvas.width * 0.1));
    const marginY = Math.max(95, Math.round(canvas.height * 0.11));

    const numDeco = Math.floor(canvas.width * canvas.height / 24000);
    for (let i = 0; i < numDeco; i++) {
        data.decorations.push({
            x: 35 + Math.random() * (canvas.width - 70),
            y: 35 + Math.random() * (canvas.height - 70),
            type: Math.random() < 0.72 ? 'grass' : (Math.random() < 0.5 ? 'flowerY' : 'flowerW'),
            scale: 0.8 + Math.random() * 0.45
        });
    }

    const isSafeSpot = (x, y) => {
        if (sx === 0 && sy === 0) {
            if (Math.hypot(x - homeCampfire.x, y - homeCampfire.y) < 150) return false;
            if (Math.hypot(x - homeBarn.x, y - homeBarn.y) < 135) return false;
            if (Math.hypot(x - merchantSpot.x, y - merchantSpot.y) < 120) return false;
        }
        return true;
    };

    const dist = Math.hypot(sx, sy);
    const numTrees = sx === 0 && sy === 0 ? 18 : 16 + Math.floor(Math.random() * 8);
    for (let i = 0; i < numTrees; i++) {
        let tx = marginX + Math.random() * (canvas.width - marginX * 2);
        let ty = marginY + Math.random() * (canvas.height - marginY * 2);
        if (!isSafeSpot(tx, ty)) continue;
        if (data.trees.some(t => Math.hypot(t.x - tx, t.y - ty) < 58)) continue;
        data.trees.push(createTreeAt(tx, ty));
    }

    const numRocks = sx === 0 && sy === 0 ? 7 : 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < numRocks; i++) {
        let rx = marginX + Math.random() * (canvas.width - marginX * 2);
        let ry = marginY + Math.random() * (canvas.height - marginY * 2);
        if (!isSafeSpot(rx, ry)) continue;
        if (data.trees.some(t => Math.hypot(t.x - rx, t.y - ry) < 54)) continue;
        if (data.rocks.some(r => Math.hypot(r.x - rx, r.y - ry) < 54)) continue;
        data.rocks.push(createRockAt(rx, ry));
    }

    const numBushes = sx === 0 && sy === 0 ? 3 : 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numBushes; i++) {
        let bx = marginX + Math.random() * (canvas.width - marginX * 2);
        let by = marginY + Math.random() * (canvas.height - marginY * 2);
        if (!isSafeSpot(bx, by)) continue;
        if (data.trees.some(t => Math.hypot(t.x - bx, t.y - by) < 50)) continue;
        if (data.rocks.some(r => Math.hypot(r.x - bx, r.y - by) < 48)) continue;
        if (data.berryBushes.some(b => Math.hypot(b.x - bx, b.y - by) < 55)) continue;
        data.berryBushes.push(createBerryBushAt(bx, by));
    }

    if (!(sx === 0 && sy === 0)) {
        if (Math.random() < 0.65 + dist * 0.08) {
            let lsx = marginX + 35 + Math.random() * (canvas.width - marginX * 2 - 70);
            let lsy = marginY + 35 + Math.random() * (canvas.height - marginY * 2 - 70);
            data.lostSheep.push({
                x: lsx, y: lsy,
                vx: 0, vy: 0,
                radius: 13,
                woolReady: true,
                woolGrowth: 100
            });
        }

        if (Math.random() < 0.72) {
            let cx = marginX + 45 + Math.random() * (canvas.width - marginX * 2 - 90);
            let cy = marginY + 45 + Math.random() * (canvas.height - marginY * 2 - 90);
            const isGuarded = Math.random() < 0.68;
            const chestObj = {
                x: cx, y: cy,
                opened: false,
                guarded: isGuarded,
                lootType: Math.random() < 0.35 ? 'armor' : (Math.random() < 0.6 ? 'resources' : 'swordUpgrade')
            };
            data.chests.push(chestObj);

            if (isGuarded) {
                data.snakes.push({
                    x: cx + 28,
                    y: cy + 16,
                    homeX: cx,
                    homeY: cy,
                    radius: 13,
                    hp: 2,
                    maxHp: 2,
                    speed: 2.35,
                    attackCooldown: 0,
                    hurtTimer: 0,
                    slitherPhase: Math.random() * Math.PI * 2,
                    chestRef: chestObj
                });
            }
        }
    }

    worldSectors[key] = data;
    return data;
}

function getCurrentSectorData() {
    return generateSector(currentSector.x, currentSector.y);
}

function initHomeSheep() {
    for (let i = 0; i < 5; i++) {
        sheep.push({
            x: homeCampfire.x + (Math.random() - 0.5) * 110,
            y: homeCampfire.y + (Math.random() - 0.5) * 110,
            vx: 0, vy: 0,
            radius: 13,
            woolReady: true,
            woolGrowth: 100
        });
    }
}