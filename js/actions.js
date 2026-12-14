function openMerchantShop() {
    isShopOpen = true;
    updateMerchantUI();
    document.getElementById('merchantModal').style.display = 'block';
}

function closeMerchantShop() {
    isShopOpen = false;
    document.getElementById('merchantModal').style.display = 'none';
}

function updateMerchantUI() {
    document.getElementById('modalWoolText').innerText = wool;
    document.getElementById('modalStoneText').innerText = stone;

    const sellStoneBtn = document.getElementById('sellStoneBtn');
    sellStoneBtn.disabled = stone < 5;

    const swordBtn = document.getElementById('buySwordBtn');
    const swordTitle = document.getElementById('itemSwordTitle');
    const swordDesc = document.getElementById('itemSwordDesc');
    if (player.swordLevel === 1) {
        swordTitle.innerText = '⚔️ שדרוג לחרב אבן';
        swordDesc.innerText = 'מחזק את הלהב (אלפא נופל ב-2 מכות · 3 שימושים לחרב)';
        swordBtn.innerText = '9 🧶';
        swordBtn.disabled = wool < 9;
    } else if (player.swordLevel === 2) {
        swordTitle.innerText = '🗡️ שדרוג לחרב זהב';
        swordDesc.innerText = 'החרב החזקה ביותר (אלפא נופל במכה 1 · 3 שימושים לחרב)';
        swordBtn.innerText = '16 🧶';
        swordBtn.disabled = wool < 16;
    } else {
        swordTitle.innerText = '🗡️ חרב זהב (מקסימום)';
        swordDesc.innerText = 'הלהב המשודרג ביותר במשחק!';
        swordBtn.innerText = 'נרכש';
        swordBtn.disabled = true;
    }

    const flashBtn = document.getElementById('buyFlashBtn');
    const flashTitle = document.getElementById('itemFlashTitle');
    if (player.flashlightLevel === 0) {
        flashTitle.innerText = '🔦 פנס משודרג (רמה 1)';
        flashBtn.innerText = '8 🧶';
        flashBtn.disabled = wool < 8;
    } else if (player.flashlightLevel === 1) {
        flashTitle.innerText = '🔦 זרקור ציד (רמה 2)';
        flashBtn.innerText = '14 🧶';
        flashBtn.disabled = wool < 14;
    } else {
        flashTitle.innerText = '🔦 זרקור ציד (מקסימום)';
        flashBtn.innerText = 'נרכש';
        flashBtn.disabled = true;
    }

    const bootsBtn = document.getElementById('buyBootsBtn');
    const bootsTitle = document.getElementById('itemBootsTitle');
    if (player.bootsLevel === 0) {
        bootsTitle.innerText = '👢 מגפי סייר (רמה 1)';
        bootsBtn.innerText = '7 🧶';
        bootsBtn.disabled = wool < 7;
    } else if (player.bootsLevel === 1) {
        bootsTitle.innerText = '👢 מגפי רוח (רמה 2)';
        bootsBtn.innerText = '13 🧶';
        bootsBtn.disabled = wool < 13;
    } else {
        bootsTitle.innerText = '👢 מגפי רוח (מקסימום)';
        bootsBtn.innerText = 'נרכש';
        bootsBtn.disabled = true;
    }

    const potionBtn = document.getElementById('buyPotionBtn');
    potionBtn.disabled = wool < 4 || player.hp >= player.maxHp;
}

function sellStones() {
    if (stone >= 5) {
        stone -= 5;
        wool += 2;
        playSound('buy');
        spawnFloatingText(merchantSpot.x, merchantSpot.y - 40, '+2 🧶 צמר!', '#f8c291');
        updateMerchantUI();
    }
}

function buyUpgrade(type) {
    if (type === 'sword') {
        if (player.swordLevel === 1 && wool >= 9) {
            wool -= 9;
            player.swordLevel = 2;
            player.swordUses = SWORD_MAX_USES;
            playSound('buy');
            spawnFloatingText(player.x, player.y - 30, '⚔️ חרב אבן מוכנה!', '#bdc3c7');
        } else if (player.swordLevel === 2 && wool >= 16) {
            wool -= 16;
            player.swordLevel = 3;
            player.swordUses = SWORD_MAX_USES;
            playSound('buy');
            spawnFloatingText(player.x, player.y - 30, '🗡️ חרב זהב מוכנה!', '#f1c40f');
        }
    } else if (type === 'flashlight') {
        if (player.flashlightLevel === 0 && wool >= 8) {
            wool -= 8;
            player.flashlightLevel = 1;
            playSound('buy');
            spawnFloatingText(player.x, player.y - 30, '🔦 פנס שודרג!', '#f1c40f');
        } else if (player.flashlightLevel === 1 && wool >= 14) {
            wool -= 14;
            player.flashlightLevel = 2;
            playSound('buy');
            spawnFloatingText(player.x, player.y - 30, '🔦 זרקור ציד!', '#f1c40f');
        }
    } else if (type === 'boots') {
        if (player.bootsLevel === 0 && wool >= 7) {
            wool -= 7;
            player.bootsLevel = 1;
            player.speed = 4.15;
            playSound('buy');
            spawnFloatingText(player.x, player.y - 30, '👢 מהירות עלתה!', '#2ecc71');
        } else if (player.bootsLevel === 1 && wool >= 13) {
            wool -= 13;
            player.bootsLevel = 2;
            player.speed = 4.7;
            playSound('buy');
            spawnFloatingText(player.x, player.y - 30, '👢 מהירות שיא!', '#2ecc71');
        }
    } else if (type === 'potion') {
        if (wool >= 4 && player.hp < player.maxHp) {
            wool -= 4;
            player.hp = Math.min(player.maxHp, player.hp + 40);
            playSound('eat');
            spawnFloatingText(player.x, player.y - 30, '+40 ❤️ חיים!', '#2ecc71');
        }
    }
    updateMerchantUI();
}

function craftSword() {
    if (player.swordUses > 0) {
        spawnFloatingText(player.x, player.y - 25, `יש לך חרב (${player.swordUses}/${SWORD_MAX_USES})`, '#f39c12');
        return;
    }
    if (wood < 10) {
        spawnFloatingText(player.x, player.y - 25, 'צריך 10 🪵 ליצירת חרב!', '#e74c3c');
        return;
    }
    wood -= 10;
    player.swordUses = SWORD_MAX_USES;
    playSound('build');
    spawnParticles(player.x, player.y, '#d2b48c', 12);
    spawnFloatingText(player.x, player.y - 30, `⚔️ נוצרה חרב ${getSwordTierName()}! (${SWORD_MAX_USES} שימושים)`, '#f1c40f');
}

function swingSword() {
    if (player.swordUses <= 0) {
        spawnFloatingText(player.x, player.y - 25, 'אין חרב! לחץ C ליצירה (10 🪵)', '#e74c3c');
        return;
    }
    if (player.swingTimer > 0) return;

    player.swingTimer = 14;
    player.swingAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    playSound('sword');

    const sector = getCurrentSectorData();
    const reach = 64;
    let hitSomething = false;

    for (let i = sector.wolves.length - 1; i >= 0; i--) {
        const w = sector.wolves[i];
        const dx = w.x - player.x;
        const dy = w.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= reach + w.radius) {
            const angleToWolf = Math.atan2(dy, dx);
            let angleDiff = angleToWolf - player.swingAngle;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            if (Math.abs(angleDiff) < 1.25) {
                hitSomething = true;
                w.hp -= getSwordDamage();
                w.hurtTimer = 12;
                w.x += Math.cos(angleToWolf) * 28;
                w.y += Math.sin(angleToWolf) * 28;
                playSound('wolfHit');
                spawnParticles(w.x, w.y, '#e74c3c', 14);

                if (w.hp <= 0) {
                    const dropWool = w.isAlpha ? 3 : 1;
                    wool += dropWool;
                    spawnFloatingText(w.x, w.y - 20, w.isAlpha ? `אלפא חוסל! +${dropWool} 🧶` : '+1 🧶', '#f1c40f');
                    sector.wolves.splice(i, 1);
                } else {
                    spawnFloatingText(w.x, w.y - 20, 'פגיעה באלפא!', '#e67e22');
                }
            }
        }
    }

    for (let i = sector.snakes.length - 1; i >= 0; i--) {
        const sn = sector.snakes[i];
        const dx = sn.x - player.x;
        const dy = sn.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= reach + sn.radius) {
            const angleToSnake = Math.atan2(dy, dx);
            let angleDiff = angleToSnake - player.swingAngle;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            if (Math.abs(angleDiff) < 1.25) {
                hitSomething = true;
                sn.hp -= getSwordDamage();
                sn.hurtTimer = 12;
                sn.x += Math.cos(angleToSnake) * 24;
                sn.y += Math.sin(angleToSnake) * 24;
                playSound('wolfHit');
                spawnParticles(sn.x, sn.y, '#2ecc71', 12);

                if (sn.hp <= 0) {
                    if (sn.chestRef) sn.chestRef.guarded = false;
                    spawnFloatingText(sn.x, sn.y - 20, '🐍 הנחש חוסל! התיבה פנויה', '#2ecc71');
                    sector.snakes.splice(i, 1);
                } else {
                    spawnFloatingText(sn.x, sn.y - 20, 'פגיעה בנחש!', '#f1c40f');
                }
            }
        }
    }

    if (hitSomething) {
        player.swordUses--;
        if (player.swordUses <= 0) {
            playSound('swordBreak');
            spawnParticles(player.x, player.y, '#95a5a6', 14);
            spawnFloatingText(player.x, player.y - 35, '💥 החרב נשברה!', '#e74c3c');
        } else {
            spawnFloatingText(player.x, player.y - 35, `⚔️ נותרו ${player.swordUses} שימושים`, '#ecf0f1');
        }
    }
}

function tryHarvest() {
    const sector = getCurrentSectorData();

    for (let i = sector.trees.length - 1; i >= 0; i--) {
        const t = sector.trees[i];
        if (Math.hypot(player.x - t.x, player.y - t.y) < player.radius + t.radius + 24) {
            t.hp--;
            t.shake = 10;
            playSound('chop');
            spawnParticles(t.x, t.y, '#8B4513', 6);
            if (t.hp <= 0) {
                const gained = 3 + Math.floor(Math.random() * 2);
                wood += gained;
                spawnParticles(t.x, t.y, '#2ecc71', 15);
                spawnFloatingText(t.x, t.y - 20, `+${gained} 🪵`, '#f1c40f');
                sector.trees.splice(i, 1);
            }
            return;
        }
    }

    for (let i = sector.rocks.length - 1; i >= 0; i--) {
        const r = sector.rocks[i];
        if (Math.hypot(player.x - r.x, player.y - r.y) < player.radius + r.radius + 24) {
            r.hp--;
            r.shake = 10;
            playSound('mine');
            spawnParticles(r.x, r.y, '#95a5a6', 7);
            if (r.hp <= 0) {
                const gained = 2 + Math.floor(Math.random() * 3);
                stone += gained;
                spawnParticles(r.x, r.y, '#bdc3c7', 16);
                spawnFloatingText(r.x, r.y - 20, `+${gained} 🪨`, '#ecf0f1');
                sector.rocks.splice(i, 1);
            }
            return;
        }
    }
}

function buildFence(type) {
    const sector = getCurrentSectorData();
    const buildX = player.x + Math.cos(Math.atan2(mouse.y - player.y, mouse.x - player.x)) * 34;
    const buildY = player.y + Math.sin(Math.atan2(mouse.y - player.y, mouse.x - player.x)) * 34;

    if (sector.fences.some(f => Math.hypot(f.x - buildX, f.y - buildY) < 26)) {
        spawnFloatingText(player.x, player.y - 25, 'כבר יש גדר כאן', '#e74c3c');
        return;
    }

    if (type === 'wood') {
        if (wood < 3) {
            spawnFloatingText(player.x, player.y - 25, 'צריך 3 🪵 לגדר עץ', '#e74c3c');
            return;
        }
        wood -= 3;
        sector.fences.push({ x: buildX, y: buildY, radius: 17, hp: 5, maxHp: 5, type: 'wood' });
        playSound('build');
        spawnParticles(buildX, buildY, '#cd853f', 8);
        spawnFloatingText(buildX, buildY - 15, 'גדר עץ', '#d2b48c');
    } else if (type === 'stone') {
        if (stone < 3) {
            spawnFloatingText(player.x, player.y - 25, 'צריך 3 🪨 לגדר אבן', '#e74c3c');
            return;
        }
        stone -= 3;
        sector.fences.push({ x: buildX, y: buildY, radius: 18, hp: 14, maxHp: 14, type: 'stone' });
        playSound('build');
        spawnParticles(buildX, buildY, '#95a5a6', 10);
        spawnFloatingText(buildX, buildY - 15, 'גדר אבן!', '#ecf0f1');
    }
}

function buildTrap() {
    if (stone < 3 || wood < 2) {
        spawnFloatingText(player.x, player.y - 25, 'צריך 3 🪨 + 2 🪵 למלכודת', '#e74c3c');
        return;
    }
    const sector = getCurrentSectorData();
    if (sector.traps.some(tr => Math.hypot(tr.x - player.x, tr.y - player.y) < 30)) {
        spawnFloatingText(player.x, player.y - 25, 'כבר יש מלכודת כאן', '#e74c3c');
        return;
    }
    stone -= 3;
    wood -= 2;
    sector.traps.push({ x: player.x, y: player.y, radius: 18, triggered: false });
    playSound('build');
    spawnParticles(player.x, player.y, '#7f8c8d', 8);
    spawnFloatingText(player.x, player.y - 18, 'מלכודת קוצים!', '#e67e22');
}

function placeTorch() {
    if (wood < 5) {
        spawnFloatingText(player.x, player.y - 25, 'צריך 5 🪵 ללפיד', '#e74c3c');
        return;
    }
    const sector = getCurrentSectorData();
    wood -= 5;
    sector.torches.push({ x: player.x, y: player.y, life: 130 });
    playSound('fire');
    spawnParticles(player.x, player.y, '#f39c12', 10);
    spawnFloatingText(player.x, player.y - 18, 'הוצב לפיד 🔥', '#f1c40f');
}

function interact() {
    const sector = getCurrentSectorData();

    if (currentSector.x === 0 && currentSector.y === 0 && isMerchantHere()) {
        if (Math.hypot(player.x - merchantSpot.x, player.y - merchantSpot.y) < 85) {
            openMerchantShop();
            return;
        }
    }

    if (currentSector.x === 0 && currentSector.y === 0) {
        if (Math.hypot(player.x - homeCampfire.x, player.y - homeCampfire.y) < 75) {
            if (wood >= 2 && campfireFuel < 100) {
                wood -= 2;
                campfireFuel = Math.min(100, campfireFuel + 38);
                playSound('fire');
                spawnParticles(homeCampfire.x, homeCampfire.y, '#ff6b00', 14);
                spawnFloatingText(homeCampfire.x, homeCampfire.y - 25, '+38% אש 🔥', '#ff9f1a');
            } else if (wood < 2) {
                spawnFloatingText(player.x, player.y - 25, 'צריך 2 🪵 למדורה', '#e74c3c');
            }
            return;
        }
    }

    for (let bush of sector.berryBushes) {
        if (bush.hasBerries && Math.hypot(player.x - bush.x, player.y - bush.y) < 55) {
            if (player.hp >= player.maxHp) {
                spawnFloatingText(bush.x, bush.y - 22, 'החיים שלך מלאים!', '#2ecc71');
            } else {
                bush.hasBerries = false;
                bush.regrowTimer = 35;
                player.hp = Math.min(player.maxHp, player.hp + 20);
                playSound('eat');
                spawnParticles(bush.x, bush.y, '#e74c3c', 10);
                spawnFloatingText(player.x, player.y - 28, '+20 ❤️ פירות יער!', '#2ecc71');
            }
            return;
        }
    }

    for (let chest of sector.chests) {
        if (!chest.opened && Math.hypot(player.x - chest.x, player.y - chest.y) < 58) {
            if (chest.guarded) {
                playSound('snakeHiss');
                spawnFloatingText(chest.x, chest.y - 28, '🐍 חסל את הנחש השומר קודם!', '#e74c3c');
                return;
            }
            chest.opened = true;
            playSound('chest');
            spawnParticles(chest.x, chest.y, '#f1c40f', 18);

            if (chest.lootType === 'armor') {
                player.armorLevel++;
                player.maxHp += 25;
                player.hp = Math.min(player.maxHp, player.hp + 25);
                spawnFloatingText(chest.x, chest.y - 25, '🛡️ נמצא שריון עור! (+25 חיים והגנה)', '#3498db');
            } else if (chest.lootType === 'swordUpgrade') {
                if (player.swordLevel < 3) {
                    player.swordLevel++;
                    player.swordUses = SWORD_MAX_USES;
                    spawnFloatingText(chest.x, chest.y - 25, `⚔️ נמצא שדרוג חרב (${getSwordTierName()})!`, '#f1c40f');
                } else {
                    wool += 5;
                    spawnFloatingText(chest.x, chest.y - 25, '+5 🧶 צמר משובח!', '#f1c40f');
                }
            } else {
                wood += 7;
                stone += 6;
                wool += 2;
                spawnFloatingText(chest.x, chest.y - 25, '+7 🪵 +6 🪨 +2 🧶!', '#2ecc71');
            }
            return;
        }
    }
}