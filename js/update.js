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
            player.x