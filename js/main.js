window.addEventListener('resize', resizeCanvasToFullScreen);

window.addEventListener('keydown', e => {
    initAudio();
    const key = e.key.toLowerCase();
    keys[key] = true;

    if (e.key === 'Escape' && isShopOpen) {
        closeMerchantShop();
        return;
    }

    if (e.code === 'Space') {
        e.preventDefault();
        handleAction();
    }
    if (key === 'f' || key === 'כ') handleBuildFence();
    if (key === 'g' || key === 'ע') handleBuildStoneFence();
    if (key === 'v' || key === 'ה') handleBuildTrap();
    if (key === 't' || key === 'א') handlePlaceTorch();
    if (key === 'c' || key === 'ב') handleCraftSword();
    if (key === 'x' || key === 'ס') handleSwordAttack();
    if (key === 'e' || key === 'ק') handleInteract();
});

window.addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('mousedown', e => {
    initAudio();
    if (e.button === 0 && !isShopOpen) {
        handleSwordAttack();
    }
});

function updateUI() {
    document.getElementById('phaseText').innerText = isNight ? `לילה ${day}` : `יום ${day}`;
    document.getElementById('phaseText').style.color = isNight ? '#ff6b6b' : '#f1c40f';
    document.getElementById('timerText').innerText = phaseTimer;
    document.getElementById('woodText').innerText = wood;
    document.getElementById('stoneText').innerText = stone;
    document.getElementById('woolText').innerText = wool;
    document.getElementById('sheepText').innerText = `${sheep.length} (+${followingSheep.length})`;
    document.getElementById('sectorText').innerText = getSectorName(currentSector.x, currentSector.y);

    const hpEl = document.getElementById('hpText');
    const hpBar = document.getElementById('hpBarFill');
    hpEl.innerText = `${player.hp} / ${player.maxHp}`;
    const hpPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    hpBar.style.width = `${hpPercent}%`;
    if (player.hp <= 30) {
        hpEl.style.color = '#e74c3c';
        hpBar.style.background = 'linear-gradient(90deg, #c0392b, #e74c3c)';
    } else if (player.hp <= 60) {
        hpEl.style.color = '#f39c12';
        hpBar.style.background = 'linear-gradient(90deg, #d35400, #f39c12)';
    } else {
        hpEl.style.color = '#2ecc71';
        hpBar.style.background = 'linear-gradient(90deg, #27ae60, #2ecc71)';
    }

    const armorEl = document.getElementById('armorText');
    if (player.armorLevel === 0) {
        armorEl.innerText = 'אין';
        armorEl.style.color = '#95a5a6';
    } else if (player.armorLevel === 1) {
        armorEl.innerText = 'עור (-25%)';
        armorEl.style.color = '#3498db';
    } else {
        armorEl.innerText = 'פלדה (-50%)';
        armorEl.style.color = '#f1c40f';
    }

    const fireEl = document.getElementById('fireText');
    fireEl.innerText = `${Math.round(campfireFuel)}%`;
    fireEl.style.color = campfireFuel > 35 ? '#f39c12' : '#e74c3c';

    const swordEl = document.getElementById('swordText');
    if (player.swordUses > 0) {
        swordEl.innerText = `${getSwordTierName()} (${player.swordUses}/${SWORD_MAX_USES})`;
        swordEl.style.color = player.swordLevel === 3 ? '#f1c40f' : (player.swordLevel === 2 ? '#ecf0f1' : '#2ecc71');
    } else {
        swordEl.innerText = 'אין (C)';
        swordEl.style.color = '#95a5a6';
    }
}

function endGame(reason) {
    gameRunning = false;
    closeMerchantShop();
    playSound('gameOver');
    document.getElementById('gameOverTitle').innerText = reason;
    document.getElementById('finalScore').innerText = `שרדת ${totalSecondsSurvived} שניות (עד לילה ${day}) | הצלת ${rescuedCount} כבשים`;
    document.getElementById('gameOver').style.display = 'block';
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

// אתחול והפעלת המשחק
getCurrentSector();
initHomeSheep();
updateUI();
loop();