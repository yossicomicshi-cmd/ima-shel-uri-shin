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
        swordTitle.innerText = '⚔️ שדרוג לחרב זהב';
        swordDesc.innerText = 'להב מלכותי קטלני (מחסל כל זאב במכה אחת · 3 שימושים)';
        swordBtn.innerText = '15 🧶';
        swordBtn.disabled = wool < 15;
    } else {
        swordTitle.innerText = '⚔️ חרב זהב (מקסימום)';
        swordDesc.innerText = 'השגת את החרב החזקה ביותר במשחק!';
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
        flashTitle.innerText = '🔦 זרקור עוצמתי (רמה 2)';
        flashBtn.innerText = '13 🧶';
        flashBtn.disabled = wool < 13;
    } else {
        flashTitle.innerText = '🔦 זרקור עוצמתי (מקסימום)';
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
        bootsBtn.innerText = '12 🧶';
        bootsBtn.disabled = wool < 12;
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
        playSound('trade');
        spawnParticles(merchantSpot.x, merchantSpot.y, '#3498db', 12);
        addFloatingText(merchantSpot.x, merchantSpot.y - 35, '+2 🧶 צמר!', '#f8c291');
        updateMerchantUI();
    }
}

function buyUpgrade(type) {
    if (type === 'sword') {
        if (player.swordLevel === 1 && wool >= 9) {
            wool -= 9;
            player.swordLevel = 2;
            player.swordUses = SWORD_MAX_USES;
            playSound('trade');
            spawnParticles(player.x, player.y, '#bdc3c7', 16);
            addFloatingText(player.x, player.y - 30, '⚔️ שודרג לחרב אבן!', '#ecf0f1');
        } else if (player.swordLevel === 2 && wool >= 15) {
            wool -= 15;
            player.swordLevel = 3;
            player.swordUses = SWORD_MAX_USES;
            playSound('trade');
            spawnParticles(player.x, player.y, '#f1c40f', 20);
            addFloatingText(player.x, player.y - 30, '⚔️ שודרג לחרב זהב!', '#f1c40f');
        }
    } else if (type === 'flashlight') {
        if (player.flashlightLevel === 0 && wool >= 8) {
            wool -= 8;
            player.flashlightLevel = 1;
            playSound('trade');
            addFloatingText(player.x, player.y - 30, '🔦 פנס שודרג!', '#ffeaa7');
        } else if (player.flashlightLevel === 1 && wool >= 13) {
            wool -= 13;
            player.flashlightLevel = 2;
            playSound('trade');
            addFloatingText(player.x, player.y - 30, '🔦 זרקור מקסימלי!', '#ffeaa7');
        }
    } else if (type === 'boots') {
        if (player.bootsLevel === 0 && wool >= 7) {
            wool -= 7;
            player.bootsLevel = 1;
            player.speed = 4.15;
            playSound('trade');
            addFloatingText(player.x, player.y - 30, '👢 מהירות +15%!', '#74b9ff');
        } else if (player.bootsLevel === 1 && wool >= 12) {
            wool -= 12;
            player.bootsLevel = 2;
            player.speed = 4.7;
            playSound('trade');
            addFloatingText(player.x, player.y - 30, '👢 מהירות +30%!', '#74b9ff');
        }
    } else if (type === 'potion') {
        if (wool >= 4 && player.hp < player.maxHp) {
            wool -= 4;
            player.hp = Math.min(player.maxHp, player.hp + 40);
            playSound('heal');
            spawnParticles(player.x, player.y, '#2ecc71', 15);
            addFloatingText(player.x, player.y - 30, '+40 ❤️ חיים!', '#2ecc71');
        }
    }
    updateMerchantUI();
}

function handleAction() {
    if (!gameRunning || isShopOpen) return;
    const sec = getCurrentSector();
    let hitSomething = false;

    for (let i = sec.trees.length - 1; i >= 0; i--) {
        let t = sec.trees[i];
        let dist = Math.hypot(player.x - t.x, player.y - t.y);
        if (dist < 52) {
            t.hp--;
            t.hitShake = 8;
            hitSomething = true;
            spawnParticles(t.x, t.y - 10, '#8d5524', 6);
            if (t.hp <= 0) {
                wood += 5;
                playSound('treeFall');
                spawnParticles(t.x, t.y - 15, '#27ae60', 14);
                addFloatingText(t.x, t.y - 25, '+5 🪵', '#2ecc71');
                sec.trees.splice(i, 1);
            } else {
                playSound('chop');
                addFloatingText(t.x, t.y - 20, 'קראק!', '#e67e22');
            }
            break;
        }
    }

    if (!hitSomething) {
        for (let i = sec.rocks.length - 1; i >= 0; i--) {
            let r = sec.rocks[i];
            let dist = Math.hypot(player.x - r.x, player.y - r.y);
            if (dist < 48) {
                r.hp--;
                r.hitShake = 8;
                hitSomething = true;
                spawnParticles(r.x, r.y - 5, '#95a5a6', 6);
                if (r.hp <= 0) {
                    stone += 4;
                    playSound('mine');
                    spawnParticles(r.x, r.y - 10, '#bdc3c7', 14);
                    addFloatingText(r.x, r.y - 25, '+4 🪨', '#ecf0f1');
                    sec.rocks.splice(i, 1);
                } else {
                    playSound('mine');
                    addFloatingText(r.x, r.y - 20, 'קלינג!', '#bdc3c7');
                }
                break;
            }
        }
    }

    if (!hitSomething) {
        for (let i = sec.fences.length - 1; i >= 0; i--) {
            let f = sec.fences[i];
            if (Math.hypot(player.x - f.x, player.y - f.y) < 38) {
                if (f.type === 'stone') {
                    stone += 2;
                    addFloatingText(f.x, f.y - 15, '+2 🪨 פורק', '#bdc3c7');
                } else {
                    wood += 2;
                    addFloatingText(f.x, f.y - 15, '+2 🪵 פורק', '#f39c12');
                }
                playSound('chop');
                sec.fences.splice(i, 1);
                break;
            }
        }
    }
}

function handleInteract() {
    if (!gameRunning) return;
    if (isShopOpen) {
        closeMerchantShop();
        return;
    }

    const sec = getCurrentSector();

    if (currentSector.x === 0 && currentSector.y === 0) {
        if (!isNight && Math.hypot(player.x - merchantSpot.x, player.y - merchantSpot.y) < 68) {
            openMerchantShop();
            return;
        }
        if (Math.hypot(player.x - homeCampfire.x, player.y - homeCampfire.y) < 65) {
            if (wood >= 2 && campfireFuel < 100) {
                wood -= 2;
                campfireFuel = Math.min(100, campfireFuel + 35);
                playSound('fire');
                spawnParticles(homeCampfire.x, homeCampfire.y - 10, '#ff9f43', 12);
                addFloatingText(homeCampfire.x, homeCampfire.y - 30, '🔥 המדורה התעצמה!', '#ff9f43');
            } else if (campfireFuel >= 100) {
                addFloatingText(homeCampfire.x, homeCampfire.y - 30, 'המדורה בוערת בשיא!', '#f1c40f');
            } else {
                addFloatingText(player.x, player.y - 25, 'צריך 2 עצים למדורה!', '#e74c3c');
            }
            return;
        }
    }

    for (let c of sec.chests) {
        if (!c.opened && Math.hypot(player.x - c.x, player.y - c.y) < 48) {
            c.opened = true;
            playSound('chest');
            if (c.isRare) {
                player.armorLevel = Math.min(2, player.armorLevel + 1);
                player.hp = Math.min(player.maxHp, player.hp + 30);
                wool += 4;
                stone += 4;
                spawnParticles(c.x, c.y, '#f1c40f', 22);
                addFloatingText(c.x, c.y - 30, '✨ תיבה נדירה! שריון +4 🧶 +4 🪨', '#f1c40f');
            } else {
                const bonusWood = 6 + Math.floor(Math.random() * 5);
                const bonusStone = 3 + Math.floor(Math.random() * 4);
                const bonusWool = 2 + Math.floor(Math.random() * 3);
                wood += bonusWood;
                stone += bonusStone;
                wool += bonusWool;
                spawnParticles(c.x, c.y, '#e67e22', 16);
                addFloatingText(c.x, c.y - 30, `📦 +${bonusWood} 🪵 +${bonusStone} 🪨 +${bonusWool} 🧶`, '#2ecc71');
            }
            return;
        }
    }

    addFloatingText(player.x, player.y - 25, 'אין כאן תיבה או מדורה', '#aaa');
}

function handleBuildFence() {
    if (!gameRunning || isShopOpen) return;
    if (wood >= 3) {
        const sec = getCurrentSector();
        const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        const fx = player.x + Math.cos(angle) * 34;
        const fy = player.y + Math.sin(angle) * 34;
        if (isPointInLake(sec, fx, fy, 10)) {
            addFloatingText(player.x, player.y - 25, 'אי אפשר לבנות במים!', '#3498db');
            return;
        }
        wood -= 3;
        sec.fences.push({ x: fx, y: fy, hp: 100, maxHp: 100, type: 'wood' });
        playSound('build');
        spawnParticles(fx, fy, '#d35400', 8);
        addFloatingText(fx, fy - 15, 'גדר עץ נבנתה!', '#f1c40f');
    } else {
        addFloatingText(player.x, player.y - 25, 'אין מספיק עצים (צריך 3)!', '#e74c3c');
    }
}

function handleBuildStoneFence() {
    if (!gameRunning || isShopOpen) return;
    if (stone >= 3) {
        const sec = getCurrentSector();
        const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        const fx = player.x + Math.cos(angle) * 34;
        const fy = player.y + Math.sin(angle) * 34;
        if (isPointInLake(sec, fx, fy, 10)) {
            addFloatingText(player.x, player.y - 25, 'אי אפשר לבנות במים!', '#3498db');
            return;
        }
        stone -= 3;
        sec.fences.push({ x: fx, y: fy, hp: 280, maxHp: 280, type: 'stone' });
        playSound('build');
        spawnParticles(fx, fy, '#95a5a6', 10);
        addFloatingText(fx, fy - 15, '🧱 חומת אבן נבנתה!', '#ecf0f1');
    } else {
        addFloatingText(player.x, player.y - 25, 'אין מספיק אבנים (צריך 3 🪨)!', '#e74c3c');
    }
}

function handleBuildTrap() {
    if (!gameRunning || isShopOpen) return;
    if (stone >= 3 && wood >= 2) {
        const sec = getCurrentSector();
        const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        const tx = player.x + Math.cos(angle) * 34;
        const ty = player.y + Math.sin(angle) * 34;
        if (isPointInLake(sec, tx, ty, 10)) {
            addFloatingText(player.x, player.y - 25, 'אי אפשר להניח מלכודת במים!', '#3498db');
            return;
        }
        stone -= 3;
        wood -= 2;
        sec.traps.push({ x: tx, y: ty, charges: 2, triggeredAnim: 0 });
        playSound('build');
        spawnParticles(tx, ty, '#bdc3c7', 10);
        addFloatingText(tx, ty - 15, '🪤 מלכודת הוצבה!', '#e67e22');
    } else {
        addFloatingText(player.x, player.y - 25, 'צריך 3 🪨 + 2 🪵 למלכודת!', '#e74c3c');
    }
}

function handlePlaceTorch() {
    if (!gameRunning || isShopOpen) return;
    if (wood >= 5) {
        const sec = getCurrentSector();
        if (isPointInLake(sec, player.x, player.y, 8)) {
            addFloatingText(player.x, player.y - 25, 'אי אפשר להדליק לפיד במים!', '#3498db');
            return;
        }
        wood -= 5;
        sec.torches.push({ x: player.x, y: player.y, life: 2 });
        playSound('fire');
        spawnParticles(player.x, player.y - 10, '#f1c40f', 12);
        addFloatingText(player.x, player.y - 25, 'לפיד הוצב!', '#f1c40f');
    } else {
        addFloatingText(player.x, player.y - 25, 'אין מספיק עצים ללפיד (צריך 5)!', '#e74c3c');
    }
}

function handleCraftSword() {
    if (!gameRunning || isShopOpen) return;
    if (player.swordUses > 0) {
        addFloatingText(player.x, player.y - 25, `יש לך חרב ${getSwordTierName()} (${player.swordUses}/${SWORD_MAX_USES})!`, '#f1c40f');
        return;
    }
    if (wood >= 10) {
        wood -= 10;
        player.swordUses = SWORD_MAX_USES;
        playSound('build');
        spawnParticles(player.x, player.y, '#f1c40f', 14);
        addFloatingText(player.x, player.y - 25, `⚔️ יצרת חרב ${getSwordTierName()} (${SWORD_MAX_USES} שימושים)!`, '#f1c40f');
    } else {
        addFloatingText(player.x, player.y - 25, 'צריך 10 עצים ליצירת חרב!', '#e74c3c');
    }
}

function handleSwordAttack() {
    if (!gameRunning || isShopOpen) return;
    if (player.swordUses <= 0) {
        addFloatingText(player.x, player.y - 25, 'אין לך חרב! לחץ C ליצירה (10 עצים)', '#e74c3c');
        return;
    }
    if (player.swingTimer > 0) return;

    const sec = getCurrentSector();
    player.swingTimer = 14;
    player.swingAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    playSound('swing');

    const dmg = getSwordDamage();
    const reach = player.swordLevel === 3 ? 85 : (player.swordLevel === 2 ? 78 : 72);
    let hitAny = false;

    for (let i = sec.wolves.length - 1; i >= 0; i--) {
        let w = sec.wolves[i];
        let dist = Math.hypot(w.x - player.x, w.y - player.y);
        if (dist <= reach) {
            let angleToWolf = Math.atan2(w.y - player.y, w.x - player.x);
            let angleDiff = Math.abs(Math.atan2(Math.sin(angleToWolf - player.swingAngle), Math.cos(angleToWolf - player.swingAngle)));
            if (angleDiff < 1.35 || dist < 38) {
                w.hp -= dmg;
                w.hitFlash = 10;
                hitAny = true;
                let pushAngle = Math.atan2(w.y - player.y, w.x - player.x);
                w.x += Math.cos(pushAngle) * 28;
                w.y += Math.sin(pushAngle) * 28;

                if (w.hp <= 0) {
                    playSound('wolfHit');
                    triggerShake(6, 12);
                    spawnParticles(w.x, w.y, '#c0392b', 18);
                    addFloatingText(w.x, w.y - 20, w.isAlpha ? '💥 אלפא הובס!' : '💥 הזאב הובס!', '#ff6b6b');
                    sec.wolves.splice(i, 1);
                } else {
                    playSound('wolfHit');
                    triggerShake(4, 8);
                    spawnParticles(w.x, w.y, '#e74c3c', 10);
                    addFloatingText(w.x, w.y - 20, 'פגיעה באלפא!', '#f39c12');
                }
            }
        }
    }

    for (let i = sec.snakes.length - 1; i >= 0; i--) {
        let s = sec.snakes[i];
        let dist = Math.hypot(s.x - player.x, s.y - player.y);
        if (dist <= reach) {
            s.hp -= dmg;
            s.hitFlash = 10;
            hitAny = true;
            if (s.hp <= 0) {
                playSound('wolfHit');
                triggerShake(4, 8);
                spawnParticles(s.x, s.y, '#2ecc71', 14);
                addFloatingText(s.x, s.y - 20, '🐍 הנחש חוסל!', '#2ecc71');
                sec.snakes.splice(i, 1);
            } else {
                playSound('wolfHit');
                spawnParticles(s.x, s.y, '#a3cb38', 8);
                addFloatingText(s.x, s.y - 20, 'פגיעה בנחש!', '#f1c40f');
            }
        }
    }

    if (hitAny) {
        player.swordUses--;
        if (player.swordUses <= 0) {
            addFloatingText(player.x, player.y - 38, '💥 החרב נשברה! לחץ C לחדשה', '#e67e22');
        } else {
            addFloatingText(player.x, player.y - 38, `נותרו ${player.swordUses} שימושים לחרב`, '#f1c40f');
        }
    }
}