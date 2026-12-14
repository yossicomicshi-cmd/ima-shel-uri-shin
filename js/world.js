function sectorKey(sx, sy) {
    return `${sx},${sy}`;
}

function getSectorName(sx, sy) {
    if (sx === 0 && sy === 0) return 'הדיר (0,0)';
    let ns = sy < 0 ? 'צפון' : (sy > 0 ? 'דרום' : '');
    let ew = sx > 0 ? 'מזרח' : (sx < 0 ? 'מערב' : '');
    let dir = (ns && ew) ? `${ns}-${ew}` : (ns || ew);
    return `יער ${dir} (${sx},${sy})`;
}

function createSectorData(sx, sy) {
    const data = {
        sx, sy,
        trees: [],
        rocks: [],
        fences: [],
        traps: [],
        torches: [],
        wolves: [],
        snakes: [],
        lostSheep: [],
        chests: [],
        lakes: [],
        decor: []
    };

    const margin = 65;
    const isHome = (sx === 0 && sy === 0);

    function isSafeSpot(x, y, minDist = 75) {
        if (isHome) {
            if (Math.hypot(x - homeCampfire.x, y - homeCampfire.y) < minDist + 45) return false;
            if (Math.hypot(x - homeBarn.x, y - homeBarn.y) < minDist + 55) return false;
            if (Math.hypot(x - merchantSpot.x, y - merchantSpot.y) < minDist + 45) return false;
        }
        return true;
    }

    const lakeCount = isHome ? 0 : (Math.random() < 0.65 ? (Math.random() < 0.35 ? 2 : 1) : 0);
    for (let i = 0; i < lakeCount; i++) {
        let lx, ly, rx, ry, valid = false;
        for (let attempts = 0; attempts < 30; attempts++) {
            lx = 160 + Math.random() * (canvas.width - 320);
            ly = 160 + Math.random() * (canvas.height - 320);
            rx = 55 + Math.random() * 45;
            ry = 38 + Math.random() * 32;
            if (isSafeSpot(lx, ly, 120)) {
                valid = true;
                break;
            }
        }
        if (valid) {
            data.lakes.push({
                x: lx,
                y: ly,
                rx,
                ry,
                angle: (Math.random() - 0.5) * 0.6
            });
        }
    }

    function isInsideLake(x, y, pad = 25) {
        for (let l of data.lakes) {
            const dx = x - l.x;
            const dy = y - l.y;
            const cos = Math.cos(-l.angle);
            const sin = Math.sin(-l.angle);
            const rx = dx * cos - dy * sin;
            const ry = dx * sin + dy * cos;
            const norm = (rx * rx) / ((l.rx + pad) * (l.rx + pad)) + (ry * ry) / ((l.ry + pad) * (l.ry + pad));
            if (norm <= 1) return true;
        }
        return false;
    }

    for (let i = 0; i < 65; i++) {
        const dx = Math.random() * canvas.width;
        const dy = Math.random() * canvas.height;
        if (!isInsideLake(dx, dy, 8)) {
            data.decor.push({
                x: dx,
                y: dy,
                type: Math.random() < 0.72 ? 'grass' : 'flower',
                color: Math.random() < 0.5 ? '#f1c40f' : (Math.random() < 0.5 ? '#ffffff' : '#ff7675')
            });
        }
    }

    const treeCount = isHome ? 15 : 22 + Math.floor(Math.random() * 10);
    for (let i = 0; i < treeCount; i++) {
        let tx, ty, valid = false;
        for (let attempts = 0; attempts < 35; attempts++) {
            tx = margin + Math.random() * (canvas.width - margin * 2);
            ty = margin + Math.random() * (canvas.height - margin * 2);
            if (!isSafeSpot(tx, ty, 70)) continue;
            if (isInsideLake(tx, ty, 28)) continue;
            let tooClose = data.trees.some(t => Math.hypot(t.x - tx, t.y - ty) < 42);
            if (!tooClose) {
                valid = true;
                break;
            }
        }
        if (valid) {
            data.trees.push({
                x: tx,
                y: ty,
                hp: 3,
                maxHp: 3,
                scale: 0.85 + Math.random() * 0.45,
                shade: Math.random() < 0.5 ? '#1e4620' : '#255228',
                hitShake: 0
            });
        }
    }

    const rockCount = isHome ? 4 : 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < rockCount; i++) {
        let rx, ry, valid = false;
        for (let attempts = 0; attempts < 35; attempts++) {
            rx = margin + Math.random() * (canvas.width - margin * 2);
            ry = margin + Math.random() * (canvas.height - margin * 2);
            if (!isSafeSpot(rx, ry, 75)) continue;
            if (isInsideLake(rx, ry, 25)) continue;
            let tooClose = data.trees.some(t => Math.hypot(t.x - rx, t.y - ry) < 42) ||
                          data.rocks.some(r => Math.hypot(r.x - rx, r.y - ry) < 45);
            if (!tooClose) {
                valid = true;
                break;
            }
        }
        if (valid) {
            data.rocks.push({
                x: rx,
                y: ry,
                hp: 3,
                maxHp: 3,
                scale: 0.9 + Math.random() * 0.35,
                hitShake: 0
            });
        }
    }

    if (!isHome) {
        const dist = Math.abs(sx) + Math.abs(sy);

        if (Math.random() < 0.72) {
            let lx, ly, valid = false;
            for (let attempts = 0; attempts < 30; attempts++) {
                lx = 110 + Math.random() * (canvas.width - 220);
                ly = 110 + Math.random() * (canvas.height - 220);
                if (!isInsideLake(lx, ly, 25) && !data.trees.some(t => Math.hypot(t.x - lx, t.y - ly) < 45)) {
                    valid = true;
                    break;
                }
            }
            if (valid) {
                data.lostSheep.push({
                    x: lx,
                    y: ly,
                    vx: 0,
                    vy: 0,
                    rescued: false,
                    walkPhase: Math.random() * 10
                });
            }
        }

        if (Math.random() < 0.62) {
            let cx, cy, valid = false;
            for (let attempts = 0; attempts < 30; attempts++) {
                cx = 100 + Math.random() * (canvas.width - 200);
                cy = 100 + Math.random() * (canvas.height - 200);
                if (!isInsideLake(cx, cy, 25) && !data.trees.some(t => Math.hypot(t.x - cx, t.y - cy) < 45)) {
                    valid = true;
                    break;
                }
            }
            if (valid) {
                data.chests.push({
                    x: cx,
                    y: cy,
                    opened: false,
                    isRare: dist >= 3 || Math.random() < 0.25
                });
            }
        }

        const snakeCount = Math.random() < 0.65 ? (dist >= 3 ? 2 : 1) : 0;
        for (let s = 0; s < snakeCount; s++) {
            let snx, sny, valid = false;
            for (let attempts = 0; attempts < 30; attempts++) {
                snx = 110 + Math.random() * (canvas.width - 220);
                sny = 110 + Math.random() * (canvas.height - 220);
                if (!isInsideLake(snx, sny, 22)) {
                    valid = true;
                    break;
                }
            }
            if (valid) {
                data.snakes.push({
                    x: snx,
                    y: sny,
                    vx: 0,
                    vy: 0,
                    hp: 2,
                    maxHp: 2,
                    angle: Math.random() * Math.PI * 2,
                    slitherPhase: Math.random() * 10,
                    attackCooldown: 0,
                    hitFlash: 0
                });
            }
        }
    }

    return data;
}

function getCurrentSector() {
    const key = sectorKey(currentSector.x, currentSector.y);
    if (!worldSectors[key]) {
        worldSectors[key] = createSectorData(currentSector.x, currentSector.y);
    }
    return worldSectors[key];
}

function isPointInLake(sector, x, y, pad = 0) {
    if (!sector || !sector.lakes) return false;
    for (let l of sector.lakes) {
        const dx = x - l.x;
        const dy = y - l.y;
        const cos = Math.cos(-l.angle);
        const sin = Math.sin(-l.angle);
        const rx = dx * cos - dy * sin;
        const ry = dx * sin + dy * cos;
        const norm = (rx * rx) / ((l.rx + pad) * (l.rx + pad)) + (ry * ry) / ((l.ry + pad) * (l.ry + pad));
        if (norm <= 1) return true;
    }
    return false;
}

function initHomeSheep() {
    for (let i = 0; i < 5; i++) {
        sheep.push({
            x: homeCampfire.x + (Math.random() - 0.5) * 90,
            y: homeCampfire.y + (Math.random() - 0.5) * 90,
            vx: 0,
            vy: 0,
            scared: false,
            walkPhase: Math.random() * 10,
            woolTimer: 16 + Math.random() * 12
        });
    }
}