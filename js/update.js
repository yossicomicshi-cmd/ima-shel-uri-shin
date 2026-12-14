function startNightEvent() {
    if (day === 1 || lastNightWasSpecial) {
        nightEvent = 'normal';
        lastNightWasSpecial = false;
        nightBanner = {
            text: `🌙 לילה ${day} יורד על היער`,
            subtext: 'הזאבים יוצאים לצוד – שמור על העדר ליד האור!',
            color: '#f1c40f',
            timer: 200
        };
        return;
    }

    const events = ['bloodMoon', 'denseFog', 'packHunt'];
    nightEvent = events[Math.floor(Math.random() * events.length)];
    lastNightWasSpecial = true;

    if (nightEvent === 'bloodMoon') {
        playSound('alarm');
        nightBanner = {
            text: '🩸 ליל ירח דם!',
            subtext: 'הזאבים מהירים ואגרסיביים מתמיד!',
            color: '#ff4d4d',
            timer: 240
        };
    } else if (nightEvent === 'denseFog') {
        playSound('howl');
        nightBanner = {
            text: '🌫️ ערפל כבד ביער!',
            subtext: 'הראות מוגבלת והאור מצטמצם – היזהר!',
            color: '#a3cb38',
            timer: 240
        };
    } else if (nightEvent === 'packHunt') {
        playSound('alarm');
        nightBanner = {
            text: '🐺 מתקפת להקה!',
            subtext: 'זאבים רבים תוקפים יחד – ודא שהגדרות חזקות!',
            color: '#ff9f1a',
            timer: 240
        };
    }
}

function updateCycle(dt) {
    if (isShopOpen) return;

    phaseTimer -= dt;
    if (isNight) totalSecondsSurvived += dt;
    if (nightBanner.timer > 0) nightBanner.timer--;

    if (currentSector.x === 0 && currentSector.y === 0) {
        campfireFuel = Math.max(0, campfireFuel - (isNight ? 1.55 : 0.65) * dt);
    } else {
        campfireFuel = Math.max(0, campfireFuel - (isNight ? 1.0 : 0.4) * dt);
    }

    const sector = getCurrentSectorData();

    for (let i = sector.torches.length - 1; i >= 0; i--) {
        sector.torches[i].life -= dt;
        if (sector.torches[i].life <= 0) {
            sector.torches.splice(i, 1);
        }
    }

    for (let bush of sector.berryBushes) {
        if (!bush.hasBerries) {
            bush.regrowTimer -= dt;
            if (bush.regrowTimer <= 0) {
                bush.hasBerries = true;
            }
        }
    }

    if (phaseTimer <= 0) {
        if (!isNight) {
            isNight = true;
            closeMerchantShop();
            phaseTimer = 35 + Math.min(20, day * 2);
            startNightEvent();
            spawnNightWolves();
        } else {
            isNight = false;
            day++;
            phaseTimer = 32;
            nightEvent = 'normal';
            sector.wolves = [];
            regrowResourcesOnNewDay();

            if (isMerchantHere()) {
                spawnFloatingText(player.x, player.y - 40, '🛒 הסוחר הנודד הגיע לדיר (0,0)!', '#f1c40f');
            }
        }
    }
}

function regrowResourcesOnNewDay() {
    for (let key in worldSectors) {
        const sec = worldSectors[key];
        const parts = key.split(',');
        const sx = parseInt(parts[0], 10);
        const sy = parseInt(parts[1], 10);

        const marginX = Math.max(95, Math.round(canvas.width * 0.1));
        const marginY = Math.max(95, Math.round(canvas.height * 0.11));

        const isSafe = (x, y) => {
            if (sx === 0 && sy === 0) {
                if (Math.hypot(x - homeCampfire.x, y - homeCampfire.y) < 145) return false;
                if (Math.hypot(x - homeBarn.x, y - homeBarn.y) < 130) return false;
                if (Math.hypot(x - merchantSpot.x, y - merchantSpot.y) < 115) return false;
            }
            return true;
        };

        if (sec.trees.length < 18) {
            for (let k = 0; k < 2; k++) {
                let tx = marginX + Math.random() * (canvas.width - marginX * 2);
                let ty = marginY + Math.random() * (canvas.height - marginY * 2);
                if (isSafe(tx, ty) && !sec.trees.some(t => Math.hypot(t.x - tx, t.y - ty) < 55)) {
                    sec.trees.push(createTreeAt(tx, ty));
                }
            }
        }

        if (sec.rocks.length < 7) {
            let rx = marginX + Math.random() * (canvas.width - marginX * 2);
            let ry = marginY + Math.random() * (canvas.height - marginY * 2);
            if (isSafe(rx, ry) && !sec.rocks.some(r => Math.hypot(r.x - rx, r.y - ry) < 55)) {
                sec.rocks.push(createRockAt(rx, ry));
            }
        }
    }
}

function spawnNightWolves() {
    playSound('howl');
    const sector = getCurrentSectorData();
    const dist = Math.hypot(currentSector.x, currentSector.y);

    let count = 2 + Math.floor(day * 0.85) + Math.floor(dist);
    if (nightEvent === 'packHunt') count += 2;
    if (day === 1) count = 2;

    for (let i = 0; i < count; i++) {
        let wx, wy;
        const side = Math.floor(Math.random() * 4);
        if (side === 0) { wx = Math.random() * canvas.width; wy = -25; }
        else if (side === 1) { wx = canvas.width + 25; wy = Math.random() * canvas.height; }
        else if (side === 2) { wx = Math.random() * canvas.width; wy = canvas.height + 25; }
        else { wx = -25; wy = Math.random() * canvas.height; }

        const isAlpha = (day >= 2 || dist >= 1) && (Math.random() < (nightEvent === 'bloodMoon' ? 0.35 : 0.25));
        let baseSpeed = isAlpha ? 1.85 : (1.55 + Math.min(0.45, day * 0.05));
        if (nightEvent === 'bloodMoon') baseSpeed *= 1.18;

        sector.wolves.push({
            x: wx, y: wy,
            radius: isAlpha ? 18 : 14,
            speed: baseSpeed,
            hp: isAlpha ? 3 : 1,
            maxHp: isAlpha ? 3 : 1,
            isAlpha,
            stunTimer: 0,
            hurtTimer: 0
        });
    }
}

function checkSectorTransition() {
    const pad = 16;
    let moved = false;

    if (player.x < pad && currentSector.x > MIN_SECTOR) {
        currentSector.x--;
        player.x = canvas.width - pad - 12;
        moved = true;
    } else if (player.x > canvas.width - pad && currentSector.x < MAX_SECTOR) {
        currentSector.x++;
        player.x = pad + 12;
        moved = true;
    } else if (player.y < pad && currentSector.y > MIN_SECTOR) {
        currentSector.y--;
        player.y = canvas.height - pad - 12;
        moved = true;
    } else if (player.y > canvas.height - pad && currentSector.y < MAX_SECTOR) {
        currentSector.y++;
        player.y = pad + 12;
        moved = true;
    }

    if (moved) {
        closeMerchantShop();
        generateSector(currentSector.x, currentSector.y);
        followingSheep.forEach((s, idx) => {
            s.x = player.x + (Math.random() - 0.5) * 30;
            s.y = player.y + (Math.random() - 0.5) * 30 + idx * 5;
        });

        if (currentSector.x === 0 && currentSector.y === 0 && followingSheep.length > 0) {
            const count = followingSheep.length;
            while (followingSheep.length > 0) {
                const rescued = followingSheep.pop();
                rescued.x = homeCampfire.x + (Math.random() - 0.5) * 80;
                rescued.y = homeCampfire.y + (Math.random() - 0.5) * 80;
                sheep.push(rescued);
                rescuedCount++;
            }
            playSound('baa');
            spawnFloatingText(homeBarn.x, homeBarn.y - 30, `הצלת ${count} כבשים! 🐑`, '#2ecc71');
        }
    }
}

function updatePlayer() {
    if (isShopOpen) return;

    if (player.swingTimer > 0) player.swingTimer--;
    if (player.hurtTimer > 0) player.hurtTimer--;

    let dx = 0, dy = 0;
    if (keys['w'] || keys['arrowup']) dy -= 1;
    if (keys['s'] || keys['arrowdown']) dy += 1;
    if (keys['a'] || keys['arrowleft']) dx -= 1;
    if (keys['d'] || keys['arrowright']) dx += 1;

    player.isMoving = (dx !== 0 || dy !== 0);

    if (player.isMoving) {
        const len = Math.hypot(dx, dy);
        dx /= len; dy /= len;
        if (dx < -0.1) player.facing = -1;
        if (dx > 0.1) player.facing = 1;

        player.x += dx * player.speed;
        player.y += dy * player.speed;
    }

    checkSectorTransition();

    if (currentSector.x === MIN_SECTOR) player.x = Math.max(player.radius + 8, player.x);
    if (currentSector.x === MAX_SECTOR) player.x = Math.min(canvas.width - player.radius - 8, player.x);
    if (currentSector.y === MIN_SECTOR) player.y = Math.max(player.radius + 8, player.y);
    if (currentSector.y === MAX_SECTOR) player.y = Math.min(canvas.height - player.radius - 8, player.y);

    const sector = getCurrentSectorData();

    [...sector.trees, ...sector.rocks].forEach(obj => {
        const dist = Math.hypot(player.x - obj.x, player.y - obj.y);
        const minDist = player.radius + obj.radius * 0.78;
        if (dist < minDist && dist > 0) {
            const angle = Math.atan2(player.y - obj.y, player.x - obj.x);
            player.x = obj.x + Math.cos(angle) * minDist;
            player.y = obj.y + Math.sin(angle) * minDist;
        }
    });

    for (let i = sector.lostSheep.length - 1; i >= 0; i--) {
        const ls = sector.lostSheep[i];
        if (Math.hypot(player.x - ls.x, player.y - ls.y) < player.radius + ls.radius + 14) {
            sector.lostSheep.splice(i, 1);
            followingSheep.push(ls);
            playSound('baa');
            spawnFloatingText(ls.x, ls.y - 20, 'כבשה מצטרפת! הובל לדיר (0,0)', '#f1c40f');
        }
    }
}

function updateSnakes() {
    const sector = getCurrentSectorData();
    for (let sn of sector.snakes) {
        sn.slitherPhase += 0.16;
        if (sn.hurtTimer > 0) sn.hurtTimer--;
        if (sn.attackCooldown > 0) sn.attackCooldown--;

        const distPlayerToChest = Math.hypot(player.x - sn.homeX, player.y - sn.homeY);
        const distPlayerToSnake = Math.hypot(player.x - sn.x, player.y - sn.y);

        let targetX = sn.homeX + Math.cos(sn.slitherPhase * 0.4) * 26;
        let targetY = sn.homeY + Math.sin(sn.slitherPhase * 0.4) * 20;

        if (distPlayerToChest < 145) {
            targetX = player.x;
            targetY = player.y;
        }

        const dx = targetX - sn.x;
        const dy = targetY - sn.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
            const moveSpd = distPlayerToChest < 145 ? sn.speed : 1.1;
            sn.x += (dx / dist) * moveSpd;
            sn.y += (dy / dist) * moveSpd;
        }

        if (distPlayerToSnake < player.radius + sn.radius + 4 && sn.attackCooldown <= 0) {
            const dmg = Math.max(8, 14 - player.armorLevel * 3);
            player.hp = Math.max(0, player.hp - dmg);
            player.hurtTimer = 18;
            sn.attackCooldown = 55;
            playSound('snakeHiss');
            spawnParticles(player.x, player.y, '#2ecc71', 10);
            spawnFloatingText(player.x, player.y - 25, `🐍 הכשת נחש! -${dmg} ❤️`, '#e74c3c');

            const pushAng = Math.atan2(player.y - sn.y, player.x - sn.x);
            player.x += Math.cos(pushAng) * 22;
            player.y += Math.sin(pushAng) * 22;

            if (player.hp <= 0) {
                endGame('הוכשת למוות על ידי נחש שומר תיבה!');
            }
        }
    }
}

function updateSheep(dt) {
    if (currentSector.x === 0 && currentSector.y === 0) {
        for (let s of sheep) {
            if (!s.woolReady) {
                s.woolGrowth += dt * 4.5;
                if (s.woolGrowth >= 100) {
                    s.woolGrowth = 100;
                    s.woolReady = true;
                }
            }

            if (s.woolReady && Math.hypot(player.x - s.x, player.y - s.y) < player.radius + s.radius + 10) {
                s.woolReady = false;
                s.woolGrowth = 0;
                wool++;
                playSound('shear');
                spawnParticles(s.x, s.y, '#ffffff', 10);
                spawnFloatingText(s.x, s.y - 20, '+1 🧶 צמר', '#f8c291');
            }

            const distToFire = Math.hypot(homeCampfire.x - s.x, homeCampfire.y - s.y);
            if (isNight && campfireFuel > 5) {
                if (distToFire > 65) {
                    const angle = Math.atan2(homeCampfire.y - s.y, homeCampfire.x - s.x);
                    s.vx += Math.cos(angle) * 0.14;
                    s.vy += Math.sin(angle) * 0.14;
                }
            } else {
                if (Math.random() < 0.025) {
                    s.vx += (Math.random() - 0.5) * 0.8;
                    s.vy += (Math.random() - 0.5) * 0.8;
                }
                if (distToFire > 155) {
                    const angle = Math.atan2(homeCampfire.y - s.y, homeCampfire.x - s.x);
                    s.vx += Math.cos(angle) * 0.09;
                    s.vy += Math.sin(angle) * 0.09;
                }
            }

            s.vx *= 0.9; s.vy *= 0.9;
            s.x += s.vx; s.y += s.vy;
        }
    }

    for (let i = 0; i < followingSheep.length; i++) {
        const fs = followingSheep[i];
        const target = i === 0 ? player : followingSheep[i - 1];
        const dist = Math.hypot(target.x - fs.x, target.y - fs.y);
        if (dist > 30) {
            const angle = Math.atan2(target.y - fs.y, target.x - fs.x);
            fs.x += Math.cos(angle) * 3.1;
            fs.y += Math.sin(angle) * 3.1;
        }
    }
}

function getFlashlightSpecs() {
    if (player.flashlightLevel === 0) return { cone: 0.44, maxDist: 230, stunDist: 175 };
    if (player.flashlightLevel === 1) return { cone: 0.55, maxDist: 300, stunDist: 230 };
    return { cone: 0.68, maxDist: 375, stunDist: 290 };
}

function updateWolves() {
    const sector = getCurrentSectorData();
    const flashAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    const specs = getFlashlightSpecs();

    for (let i = sector.wolves.length - 1; i >= 0; i--) {
        const w = sector.wolves[i];
        if (w.hurtTimer > 0) w.hurtTimer--;

        const dxToPlayer = w.x - player.x;
        const dyToPlayer = w.y - player.y;
        const distToPlayer = Math.hypot(dxToPlayer, dyToPlayer);
        const angleToWolf = Math.atan2(dyToPlayer, dxToPlayer);

        let angleDiff = angleToWolf - flashAngle;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        if (isNight && distToPlayer < specs.stunDist && Math.abs(angleDiff) < specs.cone) {
            w.stunTimer = w.isAlpha ? 10 : 18;
            w.x += Math.cos(angleToWolf) * (w.isAlpha ? 1.1 : 2.1);
            w.y += Math.sin(angleToWolf) * (w.isAlpha ? 1.1 : 2.1);
            continue;
        }

        if (w.stunTimer > 0) {
            w.stunTimer--;
            continue;
        }

        let targetX = player.x;
        let targetY = player.y;
        let targetSheepIndex = -1;
        let isFollowingTarget = false;

        if (followingSheep.length > 0) {
            targetX = followingSheep[0].x;
            targetY = followingSheep[0].y;
            targetSheepIndex = 0;
            isFollowingTarget = true;
        } else if (currentSector.x === 0 && currentSector.y === 0 && sheep.length > 0) {
            let closestDist = Infinity;
            sheep.forEach((s, idx) => {
                const d = Math.hypot(s.x - w.x, s.y - w.y);
                if (d < closestDist) {
                    closestDist = d;
                    targetX = s.x; targetY = s.y;
                    targetSheepIndex = idx;
                }
            });
        }

        if (currentSector.x === 0 && currentSector.y === 0 && campfireFuel > 10) {
            const safeR = 45 + (campfireFuel / 100) * 85;
            const dFire = Math.hypot(w.x - homeCampfire.x, w.y - homeCampfire.y);
            if (dFire < safeR) {
                const pushAngle = Math.atan2(w.y - homeCampfire.y, w.x - homeCampfire.x);
                w.x += Math.cos(pushAngle) * 2.5;
                w.y += Math.sin(pushAngle) * 2.5;
                continue;
            }
        }

        const moveAngle = Math.atan2(targetY - w.y, targetX - w.x);
        const nextX = w.x + Math.cos(moveAngle) * w.speed;
        const nextY = w.y + Math.sin(moveAngle) * w.speed;

        let blockedByFence = false;
        for (let fIdx = sector.fences.length - 1; fIdx >= 0; fIdx--) {
            const f = sector.fences[fIdx];
            if (Math.hypot(nextX - f.x, nextY - f.y) < w.radius + f.radius) {
                blockedByFence = true;
                if (Math.random() < (w.isAlpha ? 0.08 : 0.04)) {
                    f.hp--;
                    spawnParticles(f.x, f.y, f.type === 'stone' ? '#95a5a6' : '#8B4513', 5);
                    if (f.hp <= 0) {
                        sector.fences.splice(fIdx, 1);
                        playSound('chop');
                    }
                }
                break;
            }
        }

        if (!blockedByFence) {
            w.x = nextX;
            w.y = nextY;
        }

        for (let tIdx = sector.traps.length - 1; tIdx >= 0; tIdx--) {
            const tr = sector.traps[tIdx];
            if (Math.hypot(w.x - tr.x, w.y - tr.y) < w.radius + tr.radius) {
                playSound('trap');
                spawnParticles(tr.x, tr.y, '#e74c3c', 15);
                sector.traps.splice(tIdx, 1);
                w.hp -= 2;
                if (w.hp <= 0) {
                    wool += w.isAlpha ? 3 : 1;
                    spawnFloatingText(w.x, w.y, 'נלכד במלכודת!', '#e67e22');
                    sector.wolves.splice(i, 1);
                } else {
                    spawnFloatingText(w.x, w.y, 'אלפא נפצע במלכודת!', '#e67e22');
                }
                break;
            }
        }
        if (!sector.wolves[i]) continue;

        if (distToPlayer < player.radius + w.radius && player.hurtTimer <= 0) {
            const rawDmg = w.isAlpha ? 24 : 15;
            const dmg = Math.max(6, rawDmg - player.armorLevel * 4);
            player.hp = Math.max(0, player.hp - dmg);
            player.hurtTimer = 32;
            playSound('hurt');
            spawnParticles(player.x, player.y, '#e74c3c', 12);
            spawnFloatingText(player.x, player.y - 25, `🐺 נשיכה! -${dmg} ❤️`, '#e74c3c');

            const pushAng = Math.atan2(player.y - w.y, player.x - w.x);
            player.x += Math.cos(pushAng) * 26;
            player.y += Math.sin(pushAng) * 26;

            if (player.hp <= 0) {
                endGame('נטרפת על ידי הזאבים ביער!');
                return;
            }
        }

        if (targetSheepIndex !== -1 && Math.hypot(targetX - w.x, targetY - w.y) < w.radius + 13) {
            playSound('baa');
            spawnParticles(targetX, targetY, '#e74c3c', 18);
            if (isFollowingTarget) {
                followingSheep.splice(targetSheepIndex, 1);
            } else {
                sheep.splice(targetSheepIndex, 1);
            }
            sector.wolves.splice(i, 1);

            if (sheep.length + followingSheep.length === 0) {
                endGame('כל הכבשים בעדר נטרפו!');
            }
        }
    }
}