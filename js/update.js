function chooseNightEvent() {
    if (lastNightWasSpecial) {
        nightEvent = 'normal';
        lastNightWasSpecial = false;
        nightBanner = { text: '🌙 לילה רגיל ביער', subtext: 'הזאבים אורבים בחשיכה — שמור על האש!', color: '#f1c40f', timer: 180 };
        return;
    }

    const r = Math.random();
    if (r < 0.30) {
        nightEvent = 'blood_moon';
        lastNightWasSpecial = true;
        nightBanner = { text: '🌕 ירח דם עלה!', subtext: 'הזאבים מהירים ואגרסיביים מתמיד!', color: '#ff4d4d', timer: 220 };
    } else if (r < 0.56) {
        nightEvent = 'thick_fog';
        lastNightWasSpecial = true;
        nightBanner = { text: '🌫️ ערפל כבד יורד על היער', subtext: 'טווח הראייה והפנס הצטמצם משמעותית!', color: '#a4b0be', timer: 220 };
    } else if (r < 0.80) {
        nightEvent = 'alpha_pack';
        lastNightWasSpecial = true;
        nightBanner = { text: '🐺 להקת אלפא תוקפת!', subtext: 'זאבי אלפא ענקיים מובילים את המתקפה!', color: '#ff9f43', timer: 220 };
    } else {
        nightEvent = 'normal';
        lastNightWasSpecial = false;
        nightBanner = { text: '🌙 לילה רגיל ביער', subtext: 'הזאבים אורבים בחשיכה — שמור על האש!', color: '#f1c40f', timer: 180 };
    }
}

function spawnWolves() {
    const sec = getCurrentSector();
    const dist = Math.abs(currentSector.x) + Math.abs(currentSector.y);
    let wolfCount = 2 + Math.floor(day * 1.1) + Math.floor(dist * 0.7);
    if (nightEvent === 'alpha_pack') wolfCount += 1;
    if (nightEvent === 'blood_moon') wolfCount += 1;

    for (let i = 0; i < wolfCount; i++) {
        let wx, wy;
        if (Math.random() < 0.5) {
            wx = Math.random() < 0.5 ? -30 : canvas.width + 30;
            wy = Math.random() * canvas.height;
        } else {
            wx = Math.random() * canvas.width;
            wy = Math.random() < 0.5 ? -30 : canvas.height + 30;
        }

        const isAlpha = (nightEvent === 'alpha_pack')
            ? (i < 2 || Math.random() < 0.45)
            : (day >= 2 && Math.random() < Math.min(0.45, 0.15 + day * 0.05));

        const baseSpeed = isAlpha ? (1.6 + Math.random() * 0.35) : (1.3 + Math.random() * 0.45 + (day * 0.05));
        const finalSpeed = nightEvent === 'blood_moon' ? baseSpeed * 1.25 : baseSpeed;

        sec.wolves.push({
            x: wx,
            y: wy,
            speed: finalSpeed,
            isAlpha: isAlpha,
            hp: isAlpha ? 3 : 1,
            maxHp: isAlpha ? 3 : 1,
            stunned: 0,
            attackCooldown: 0,
            hitFlash: 0,
            runPhase: Math.random() * 10
        });
    }
    playSound('howl');
}

function update() {
    if (!gameRunning) return;
    frameCount++;

    if (screenShake.timer > 0) screenShake.timer--;
    if (nightBanner.timer > 0) nightBanner.timer--;

    const sec = getCurrentSector();

    if (frameCount % 60 === 0) {
        totalSecondsSurvived++;
        phaseTimer--;

        if (isNight) {
            campfireFuel = Math.max(0, campfireFuel - 2.6);
        } else {
            campfireFuel = Math.max(0, campfireFuel - 0.7);
        }

        if (phaseTimer <= 0) {
            isNight = !isNight;
            if (isNight) {
                closeMerchantShop();
                phaseTimer = 35 + Math.min(20, day * 2);
                chooseNightEvent();
                spawnWolves();
            } else {
                day++;
                phaseTimer = 30;
                nightEvent = 'normal';
                sec.wolves = [];
                for (let key in worldSectors) {
                    const s = worldSectors[key];
                    s.wolves = [];
                    for (let i = s.torches.length - 1; i >= 0; i--) {
                        s.torches[i].life--;
                        if (s.torches[i].life <= 0) s.torches.splice(i, 1);
                    }
                }
                playSound('morning');
                addFloatingText(player.x, player.y - 35, `☀️ בוקר יום ${day}! הסוחר הגיע לדיר`, '#f1c40f');
            }
        }
    }

    let dx = 0, dy = 0;
    if (!isShopOpen) {
        if (keys['w'] || keys['arrowup']) dy -= 1;
        if (keys['s'] || keys['arrowdown']) dy += 1;
        if (keys['a'] || keys['arrowleft']) dx -= 1;
        if (keys['d'] || keys['arrowright']) dx += 1;
    }

    player.isMoving = (dx !== 0 || dy !== 0);
    if (player.isMoving) {
        let len = Math.hypot(dx, dy);
        dx /= len; dy /= len;
        let currentSpeed = player.speed;
        if (isPointInLake(sec, player.x, player.y, -4)) {
            currentSpeed *= 0.55;
            if (frameCount % 14 === 0) {
                spawnParticles(player.x, player.y + 8, '#74b9ff', 3);
            }
        }
        player.x += dx * currentSpeed;
        player.y += dy * currentSpeed;
    }

    const edgePad = 14;
    if (player.x < edgePad) {
        if (currentSector.x > MIN_SECTOR) {
            currentSector.x--;
            player.x = canvas.width - 36;
            getCurrentSector();
            addFloatingText(player.x - 40, player.y, `🌲 ${getSectorName(currentSector.x, currentSector.y)}`, '#a3cb38');
        } else {
            player.x = edgePad;
            if (frameCount % 45 === 0) addFloatingText(player.x + 45, player.y, 'גבול היער המערבי', '#aaa');
        }
    } else if (player.x > canvas.width - edgePad) {
        if (currentSector.x < MAX_SECTOR) {
            currentSector.x++;
            player.x = 36;
            getCurrentSector();
            addFloatingText(player.x + 40, player.y, `🌲 ${getSectorName(currentSector.x, currentSector.y)}`, '#a3cb38');
        } else {
            player.x = canvas.width - edgePad;
            if (frameCount % 45 === 0) addFloatingText(player.x - 45, player.y, 'גבול היער המזרחי', '#aaa');
        }
    }

    if (player.y < edgePad) {
        if (currentSector.y > MIN_SECTOR) {
            currentSector.y--;
            player.y = canvas.height - 36;
            getCurrentSector();
            addFloatingText(player.x, player.y - 30, `🌲 ${getSectorName(currentSector.x, currentSector.y)}`, '#a3cb38');
        } else {
            player.y = edgePad;
            if (frameCount % 45 === 0) addFloatingText(player.x, player.y + 30, 'גבול היער הצפוני', '#aaa');
        }
    } else if (player.y > canvas.height - edgePad) {
        if (currentSector.y < MAX_SECTOR) {
            currentSector.y++;
            player.y = 36;
            getCurrentSector();
            addFloatingText(player.x, player.y + 30, `🌲 ${getSectorName(currentSector.x, currentSector.y)}`, '#a3cb38');
        } else {
            player.y = canvas.height - edgePad;
            if (frameCount % 45 === 0) addFloatingText(player.x, player.y - 30, 'גבול היער הדרומי', '#aaa');
        }
    }

    if (mouse.x < player.x) player.facing = -1;
    else player.facing = 1;

    if (player.swingTimer > 0) player.swingTimer--;
    if (player.hurtTimer > 0) player.hurtTimer--;

    for (let t of sec.trees) if (t.hitShake > 0) t.hitShake--;
    for (let r of sec.rocks) if (r.hitShake > 0) r.hitShake--;
    for (let tr of sec.traps) if (tr.triggeredAnim > 0) tr.triggeredAnim--;

    for (let i = sec.lostSheep.length - 1; i >= 0; i--) {
        let ls = sec.lostSheep[i];
        ls.walkPhase += 0.08;
        if (Math.hypot(player.x - ls.x, player.y - ls.y) < 42) {
            sec.lostSheep.splice(i, 1);
            followingSheep.push({
                x: player.x,
                y: player.y,
                walkPhase: 0
            });
            playSound('baa');
            spawnParticles(ls.x, ls.y, '#ffffff', 12);
            addFloatingText(ls.x, ls.y - 25, '🐑 כבשה תועה הצטרפה אליך! החזר אותה לדיר (0,0)', '#2ecc71');
        }
    }

    for (let i = followingSheep.length - 1; i >= 0; i--) {
        let fs = followingSheep[i];
        const targetX = i === 0 ? player.x : followingSheep[i - 1].x;
        const targetY = i === 0 ? player.y : followingSheep[i - 1].y;
        const dist = Math.hypot(targetX - fs.x, targetY - fs.y);
        if (dist > 34) {
            const ang = Math.atan2(targetY - fs.y, targetX - fs.x);
            fs.x += Math.cos(ang) * (player.speed * 0.96);
            fs.y += Math.sin(ang) * (player.speed * 0.96);
            fs.walkPhase += 0.16;
        }

        if (currentSector.x === 0 && currentSector.y === 0) {
            if (Math.hypot(fs.x - homeBarn.x, fs.y - homeBarn.y) < 95 || Math.hypot(fs.x - homeCampfire.x, fs.y - homeCampfire.y) < 95) {
                followingSheep.splice(i, 1);
                sheep.push({
                    x: homeCampfire.x + (Math.random() - 0.5) * 60,
                    y: homeCampfire.y + (Math.random() - 0.5) * 60,
                    vx: 0,
                    vy: 0,
                    scared: false,
                    walkPhase: 0,
                    woolTimer: 16
                });
                rescuedCount++;
                wool += 2;
                playSound('chest');
                spawnParticles(homeBarn.x, homeBarn.y, '#f1c40f', 18);
                addFloatingText(homeBarn.x, homeBarn.y - 35, '🎉 כבשה ניצלה לדיר! (+2 🧶 צמר)', '#f1c40f');
            }
        }
    }

    const homeSec = getCurrentSector();
    const activeWolvesOnHome = (currentSector.x === 0 && currentSector.y === 0) ? homeSec.wolves : [];

    for (let s of sheep) {
        s.scared = false;
        let moveX = 0, moveY = 0;

        if (!isNight && frameCount % 60 === 0) {
            s.woolTimer--;
            if (s.woolTimer <= 0) {
                s.woolTimer = 22 + Math.floor(Math.random() * 10);
                wool++;
                spawnParticles(s.x, s.y - 8, '#ffffff', 6);
                addFloatingText(s.x, s.y - 20, '+1 🧶 צמר', '#f8c291');
            }
        }

        for (let w of activeWolvesOnHome) {
            let d = Math.hypot(s.x - w.x, s.y - w.y);
            if (d < 130) {
                s.scared = true;
                let ang = Math.atan2(s.y - w.y, s.x - w.x);
                moveX += Math.cos(ang) * 1.9;
                moveY += Math.sin(ang) * 1.9;
            }
        }

        if (!s.scared) {
            let distToCamp = Math.hypot(s.x - homeCampfire.x, s.y - homeCampfire.y);
            if (distToCamp > 115) {
                let ang = Math.atan2(homeCampfire.y - s.y, homeCampfire.x - s.x);
                moveX += Math.cos(ang) * 0.65;
                moveY += Math.sin(ang) * 0.65;
            } else if (Math.random() < 0.03) {
                s.vx = (Math.random() - 0.5) * 1.1;
                s.vy = (Math.random() - 0.5) * 1.1;
            }
            moveX += s.vx;
            moveY += s.vy;
        }

        s.x += moveX;
        s.y += moveY;
        if (Math.hypot(moveX, moveY) > 0.1) s.walkPhase += 0.15;

        s.x = Math.max(40, Math.min(canvas.width - 40, s.x));
        s.y = Math.max(40, Math.min(canvas.height - 40, s.y));
    }

    for (let s of sec.snakes) {
        s.slitherPhase += 0.14;
        if (s.hitFlash > 0) s.hitFlash--;
        if (s.attackCooldown > 0) s.attackCooldown--;

        const distToPlayer = Math.hypot(player.x - s.x, player.y - s.y);
        if (distToPlayer < 210) {
            s.angle = Math.atan2(player.y - s.y, player.x - s.x);
            const spd = 2.05;
            s.x += Math.cos(s.angle) * spd;
            s.y += Math.sin(s.angle) * spd;

            if (distToPlayer < 24 && s.attackCooldown <= 0) {
                const rawDmg = 10;
                const dmgReduction = player.armorLevel * 0.25;
                const finalDmg = Math.max(4, Math.round(rawDmg * (1 - dmgReduction)));
                player.hp = Math.max(0, player.hp - finalDmg);
                player.hurtTimer = 18;
                s.attackCooldown = 60;
                playSound('playerHurt');
                triggerShake(6, 12);
                spawnParticles(player.x, player.y, '#2ecc71', 10);
                addFloatingText(player.x, player.y - 25, `🐍 הכשת נחש! -${finalDmg} ❤️`, '#ff4d4d');

                if (player.hp <= 0) {
                    endGame('הוכשת למוות על ידי נחש ארסי ביער!');
                    return;
                }
            }
        } else {
            if (Math.random() < 0.02) {
                s.angle += (Math.random() - 0.5) * 1.5;
            }
            const nextX = s.x + Math.cos(s.angle) * 0.7;
            const nextY = s.y + Math.sin(s.angle) * 0.7;
            if (!isPointInLake(sec, nextX, nextY, 12) && nextX > 50 && nextX < canvas.width - 50 && nextY > 50 && nextY < canvas.height - 50) {
                s.x = nextX;
                s.y = nextY;
            } else {
                s.angle += Math.PI * 0.7;
            }
        }
    }

    const aimAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    let flashRange = 230 + player.flashlightLevel * 55;
    let flashCone = 0.48 + player.flashlightLevel * 0.1;
    let flashStun = 45 + player.flashlightLevel * 22;

    if (nightEvent === 'thick_fog') {
        flashRange *= 0.65;
        flashCone *= 0.82;
    }

    for (let i = sec.wolves.length - 1; i >= 0; i--) {
        let w = sec.wolves[i];
        w.runPhase += 0.22;
        if (w.hitFlash > 0) w.hitFlash--;

        for (let tIdx = sec.traps.length - 1; tIdx >= 0; tIdx--) {
            let tr = sec.traps[tIdx];
            if (Math.hypot(w.x - tr.x, w.y - tr.y) < 24) {
                w.hp -= 2;
                w.hitFlash = 12;
                w.stunned = 65;
                tr.charges--;
                tr.triggeredAnim = 15;
                playSound('trapSnap');
                triggerShake(5, 10);
                spawnParticles(tr.x, tr.y, '#e74c3c', 14);
                if (tr.charges <= 0) {
                    sec.traps.splice(tIdx, 1);
                }
                if (w.hp <= 0) {
                    addFloatingText(w.x, w.y - 20, '🪤 הזאב נתפס במלכודת!', '#ff6b6b');
                    sec.wolves.splice(i, 1);
                } else {
                    addFloatingText(w.x, w.y - 20, '🪤 מלכודת פצעה את האלפא!', '#f39c12');
                }
                break;
            }
        }
        if (!sec.wolves[i]) continue;

        let distToPlayer = Math.hypot(w.x - player.x, w.y - player.y);
        let angleToWolf = Math.atan2(w.y - player.y, w.x - player.x);
        let angleDiff = Math.abs(Math.atan2(Math.sin(angleToWolf - aimAngle), Math.cos(angleToWolf - aimAngle)));

        if (isNight && distToPlayer < flashRange && angleDiff < flashCone) {
            w.stunned = w.isAlpha ? Math.round(flashStun * 0.65) : flashStun;
            let pushAng = Math.atan2(w.y - player.y, w.x - player.x);
            w.x += Math.cos(pushAng) * (w.isAlpha ? 1.5 : 2.3);
            w.y += Math.sin(pushAng) * (w.isAlpha ? 1.5 : 2.3);
        }

        if (currentSector.x === 0 && currentSector.y === 0) {
            let campRadius = 40 + (campfireFuel / 100) * 85;
            if (campfireFuel > 5 && Math.hypot(w.x - homeCampfire.x, w.y - homeCampfire.y) < campRadius) {
                w.stunned = 30;
                let pushAng = Math.atan2(w.y - homeCampfire.y, w.x - homeCampfire.x);
                w.x += Math.cos(pushAng) * 3;
                w.y += Math.sin(pushAng) * 3;
            }
        }

        for (let tr of sec.torches) {
            if (Math.hypot(w.x - tr.x, w.y - tr.y) < 85) {
                w.stunned = 25;
                let pushAng = Math.atan2(w.y - tr.y, w.x - tr.x);
                w.x += Math.cos(pushAng) * 2.5;
                w.y += Math.sin(pushAng) * 2.5;
            }
        }

        if (w.stunned > 0) {
            w.stunned--;
            continue;
        }

        let target = { x: player.x, y: player.y, isPlayer: true };
        let minDist = distToPlayer;

        if (currentSector.x === 0 && currentSector.y === 0) {
            for (let s of sheep) {
                let d = Math.hypot(w.x - s.x, w.y - s.y);
                if (d < minDist * 1.15) {
                    minDist = d;
                    target = s;
                }
            }
        }

        if (target) {
            let moveAng = Math.atan2(target.y - w.y, target.x - w.x);
            let nextX = w.x + Math.cos(moveAng) * w.speed;
            let nextY = w.y + Math.sin(moveAng) * w.speed;

            if (isPointInLake(sec, nextX, nextY, -4)) {
                nextX = w.x + Math.cos(moveAng) * (w.speed * 0.55);
                nextY = w.y + Math.sin(moveAng) * (w.speed * 0.55);
            }

            let blockedByFence = false;
            for (let fIdx = sec.fences.length - 1; fIdx >= 0; fIdx--) {
                let f = sec.fences[fIdx];
                if (Math.hypot(nextX - f.x, nextY - f.y) < 24) {
                    blockedByFence = true;
                    f.hp -= w.isAlpha ? 1.5 : 0.8;
                    if (frameCount % 25 === 0) spawnParticles(f.x, f.y, f.type === 'stone' ? '#95a5a6' : '#a0522d', 3);
                    if (f.hp <= 0) {
                        sec.fences.splice(fIdx, 1);
                        addFloatingText(f.x, f.y - 10, f.type === 'stone' ? 'חומת האבן נשברה!' : 'גדר נשברה!', '#e74c3c');
                    }
                    break;
                }
            }

            if (!blockedByFence) {
                w.x = nextX;
                w.y = nextY;
            }

            if (w.attackCooldown > 0) w.attackCooldown--;
            if (target.isPlayer) {
                if (Math.hypot(w.x - player.x, w.y - player.y) < 24 && w.attackCooldown <= 0) {
                    const rawDmg = w.isAlpha ? 24 : 14;
                    const dmgReduction = player.armorLevel * 0.25;
                    const finalDmg = Math.max(5, Math.round(rawDmg * (1 - dmgReduction)));
                    player.hp = Math.max(0, player.hp - finalDmg);
                    player.hurtTimer = 18;
                    w.attackCooldown = 55;
                    playSound('playerHurt');
                    triggerShake(7, 14);
                    spawnParticles(player.x, player.y, '#e74c3c', 12);
                    addFloatingText(player.x, player.y - 25, `-${finalDmg} ❤️`, '#ff4d4d');

                    let knockAng = Math.atan2(player.y - w.y, player.x - w.x);
                    player.x += Math.cos(knockAng) * 14;
                    player.y += Math.sin(knockAng) * 14;

                    if (player.hp <= 0) {
                        endGame('נפלת בקרב מול הזאבים!');
                        return;
                    }
                }
            } else {
                if (Math.hypot(w.x - target.x, w.y - target.y) < 22) {
                    let sIdx = sheep.indexOf(target);
                    if (sIdx > -1) {
                        playSound('baa');
                        spawnParticles(target.x, target.y, '#e74c3c', 16);
                        addFloatingText(target.x, target.y - 20, 'כבשה נטרפה!', '#e74c3c');
                        sheep.splice(sIdx, 1);
                    }
                }
            }
        }
    }

    if (sheep.length === 0 && followingSheep.length === 0) {
        endGame('כל הכבשים נטרפו!');
        return;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        let ft = floatingTexts[i];
        ft.y -= 0.75;
        ft.life--;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    updateUI();
}