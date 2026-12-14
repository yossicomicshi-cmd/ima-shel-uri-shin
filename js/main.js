window.addEventListener('resize', resizeCanvasToFullScreen);

window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === 'escape' && isShopOpen) {
        closeMerchantShop();
        return;
    }

    if (isShopOpen) return;

    if (k === ' ' || e.code === 'Space') { e.preventDefault(); tryHarvest(); }
    if (k === 'c' || e.code === 'KeyC') craftSword();
    if (k === 'x' || e.code === 'KeyX') swingSword();
    if (k === 'f' || e.code === 'KeyF') buildFence('wood');
    if (k === 'g' || e.code === 'KeyG') buildFence('stone');
    if (k === 'v' || e.code === 'KeyV') buildTrap();
    if (k === 't' || e.code === 'KeyT') placeTorch();
    if (k === 'e' || e.code === 'KeyE') interact();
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
    if (isShopOpen) return;
    if (e.button === 0) {
        if (player.swordUses > 0 && isNight) swingSword();
        else tryHarvest();
    }
});

function draw() {
    const sector = getCurrentSectorData();

    ctx.fillStyle = isNight ? '#16241b' : '#2f5939';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    sector.decorations.forEach(d => {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.scale(d.scale, d.scale);
        if (d.type === 'grass') {
            ctx.strokeStyle = isNight ? '#1f3b28' : '#3e784b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-4, 4); ctx.lineTo(-6, -4);
            ctx.moveTo(0, 4); ctx.lineTo(0, -6);
            ctx.moveTo(4, 4); ctx.lineTo(6, -3);
            ctx.stroke();
        } else {
            ctx.fillStyle = d.type === 'flowerY' ? '#f1c40f' : '#ecf0f1';
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    });

    const arrowPulse = Math.sin(frameCount * 0.1) * 4;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = 'bold 14px sans-serif';
    if (currentSector.y > MIN_SECTOR) ctx.fillText('▲ צפון', canvas.width / 2 - 22, 22 + arrowPulse);
    if (currentSector.y < MAX_SECTOR) ctx.fillText('▼ דרום', canvas.width / 2 - 22, canvas.height - 14 - arrowPulse);
    if (currentSector.x > MIN_SECTOR) ctx.fillText('◀ מערב', 14 + arrowPulse, canvas.height / 2);
    if (currentSector.x < MAX_SECTOR) ctx.fillText('מזרח ▶', canvas.width - 68 - arrowPulse, canvas.height / 2);

    if (currentSector.x === 0 && currentSector.y === 0) {
        ctx.strokeStyle = 'rgba(243, 156, 18, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(homeCampfire.x, homeCampfire.y, 130, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.save();
        ctx.translate(homeBarn.x, homeBarn.y);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath(); ctx.ellipse(0, 36, 46, 14, 0, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#a93226';
        ctx.strokeStyle = '#2d1c10';
        ctx.lineWidth = 2.8;
        ctx.fillRect(-38, -10, 76, 44);
        ctx.strokeRect(-38, -10, 76, 44);

        ctx.fillStyle = '#641e16';
        ctx.beginPath();
        ctx.moveTo(-44, -10); ctx.lineTo(0, -40); ctx.lineTo(44, -10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2c1810';
        ctx.fillRect(-15, 6, 30, 28);
        ctx.strokeStyle = '#f8c291';
        ctx.lineWidth = 2;
        ctx.strokeRect(-15, 6, 30, 28);
        ctx.restore();

        drawMerchant();

        ctx.save();
        ctx.translate(homeCampfire.x, homeCampfire.y);
        ctx.fillStyle = '#5d4037';
        ctx.strokeStyle = '#2d1c10';
        ctx.lineWidth = 2;
        ctx.rotate(0.4); ctx.fillRect(-18, -4, 36, 8); ctx.strokeRect(-18, -4, 36, 8);
        ctx.rotate(-0.8); ctx.fillRect(-18, -4, 36, 8); ctx.strokeRect(-18, -4, 36, 8);
        ctx.rotate(0.4);

        if (campfireFuel > 0) {
            const fSize = 10 + (campfireFuel / 100) * 14 + Math.sin(frameCount * 0.3) * 2.5;
            ctx.fillStyle = '#ff6b00';
            ctx.beginPath(); ctx.arc(0, -3, fSize, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffd32a';
            ctx.beginPath(); ctx.arc(0, -1, fSize * 0.55, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    sector.traps.forEach(tr => {
        ctx.save();
        ctx.translate(tr.x, tr.y);
        ctx.fillStyle = '#576574';
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dfe6e9';
        [-6, 0, 6].forEach(ox => {
            [-6, 6].forEach(oy => {
                ctx.beginPath();
                ctx.moveTo(ox - 2, oy); ctx.lineTo(ox, oy - 5); ctx.lineTo(ox + 2, oy);
                ctx.fill();
            });
        });
        ctx.restore();
    });

    sector.fences.forEach(f => {
        ctx.save();
        ctx.translate(f.x, f.y);
        if (f.type === 'stone') {
            ctx.fillStyle = '#7f8c8d';
            ctx.strokeStyle = '#2c3e50';
            ctx.lineWidth = 2.4;
            ctx.fillRect(-14, -14, 28, 28);
            ctx.strokeRect(-14, -14, 28, 28);
            ctx.strokeStyle = '#bdc3c7';
            ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.stroke();
        } else {
            ctx.fillStyle = '#a0522d';
            ctx.strokeStyle = '#2d1c10';
            ctx.lineWidth = 2.3;
            ctx.fillRect(-13, -13, 26, 26);
            ctx.strokeRect(-13, -13, 26, 26);
            ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(13, -4); ctx.moveTo(-13, 5); ctx.lineTo(13, 5); ctx.stroke();
        }
        ctx.restore();
    });

    sector.torches.forEach(t => {
        ctx.fillStyle = '#5d4037';
        ctx.fillRect(t.x - 3, t.y - 12, 6, 18);
        const flicker = Math.sin(frameCount * 0.4) * 2;
        ctx.fillStyle = '#ff9f1a';
        ctx.beginPath(); ctx.arc(t.x, t.y - 14, 7 + flicker, 0, Math.PI * 2); ctx.fill();
    });

    sector.chests.forEach(c => drawChest(c));
    sector.berryBushes.forEach(b => drawBerryBush(b));
    sector.rocks.forEach(r => drawCartoonRock(r));
    sector.trees.forEach(t => drawCartoonTree(t));

    if (currentSector.x === 0 && currentSector.y === 0) {
        sheep.forEach(s => drawCartoonSheep(s, false));
    }
    sector.lostSheep.forEach(ls => drawCartoonSheep(ls, true));
    followingSheep.forEach(fs => drawCartoonSheep(fs, false));

    sector.snakes.forEach(sn => drawCartoonSnake(sn));
    sector.wolves.forEach(w => drawCartoonWolf(w));

    drawPlayer();

    particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
    });

    if (isNight) {
        lightCtx.globalCompositeOperation = 'source-over';
        const darknessAlpha = nightEvent === 'denseFog' ? 0.96 : 0.91;
        lightCtx.fillStyle = `rgba(4, 7, 14, ${darknessAlpha})`;
        lightCtx.fillRect(0, 0, lightCanvas.width, lightCanvas.height);
        lightCtx.globalCompositeOperation = 'destination-out';

        const specs = getFlashlightSpecs();
        const flashMax = nightEvent === 'denseFog' ? specs.maxDist * 0.72 : specs.maxDist;

        const flashAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        const grad = lightCtx.createRadialGradient(player.x, player.y, 12, player.x, player.y, flashMax);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        lightCtx.fillStyle = grad;
        lightCtx.beginPath();
        lightCtx.moveTo(player.x, player.y);
        lightCtx.arc(player.x, player.y, flashMax, flashAngle - specs.cone, flashAngle + specs.cone);
        lightCtx.closePath();
        lightCtx.fill();

        const pGrad = lightCtx.createRadialGradient(player.x, player.y, 8, player.x, player.y, 65);
        pGrad.addColorStop(0, 'rgba(0,0,0,0.85)');
        pGrad.addColorStop(1, 'rgba(0,0,0,0)');
        lightCtx.fillStyle = pGrad;
        lightCtx.beginPath(); lightCtx.arc(player.x, player.y, 65, 0, Math.PI * 2); lightCtx.fill();

        if (currentSector.x === 0 && currentSector.y === 0 && campfireFuel > 0) {
            const fireR = 65 + (campfireFuel / 100) * 140 + Math.sin(frameCount * 0.25) * 6;
            const cGrad = lightCtx.createRadialGradient(homeCampfire.x, homeCampfire.y, 15, homeCampfire.x, homeCampfire.y, fireR);
            cGrad.addColorStop(0, 'rgba(0,0,0,1)');
            cGrad.addColorStop(1, 'rgba(0,0,0,0)');
            lightCtx.fillStyle = cGrad;
            lightCtx.beginPath(); lightCtx.arc(homeCampfire.x, homeCampfire.y, fireR, 0, Math.PI * 2); lightCtx.fill();
        }

        sector.torches.forEach(t => {
            const tGrad = lightCtx.createRadialGradient(t.x, t.y, 10, t.x, t.y, 125);
            tGrad.addColorStop(0, 'rgba(0,0,0,0.95)');
            tGrad.addColorStop(1, 'rgba(0,0,0,0)');
            lightCtx.fillStyle = tGrad;
            lightCtx.beginPath(); lightCtx.arc(t.x, t.y, 125, 0, Math.PI * 2); lightCtx.fill();
        });

        ctx.drawImage(lightCanvas, 0, 0);

        if (nightEvent === 'bloodMoon') {
            ctx.fillStyle = 'rgba(220, 20, 20, 0.14)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (nightEvent === 'denseFog') {
            ctx.fillStyle = 'rgba(180, 195, 190, 0.14)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }

    floatingTexts.forEach(ft => {
        ctx.fillStyle = ft.color;
        ctx.font = 'bold 14px sans-serif';
        ctx.globalAlpha = Math.min(1, ft.life / 20);
        ctx.fillText(ft.text, ft.x - 28, ft.y);
        ctx.globalAlpha = 1;
    });

    if (nightBanner.timer > 0) {
        ctx.save();
        const alpha = Math.min(1, nightBanner.timer / 35);
        ctx.globalAlpha = alpha;
        const bw = 420;
        const bh = 62;
        const bx = canvas.width / 2 - bw / 2;
        const by = 68;

        ctx.fillStyle = 'rgba(10, 12, 16, 0.85)';
        ctx.strokeStyle = nightBanner.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 12);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = nightBanner.color;
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(nightBanner.text, canvas.width / 2, by + 27);

        ctx.fillStyle = '#ecf0f1';
        ctx.font = '13.5px sans-serif';
        ctx.fillText(nightBanner.subtext, canvas.width / 2, by + 49);
        ctx.restore();
    }
}

function updateHUD() {
    document.getElementById('phaseText').innerText = isNight ? `לילה ${day}` : `יום ${day}`;
    document.getElementById('phaseText').style.color = isNight ? '#ff6b6b' : '#ffd700';
    document.getElementById('timerText').innerText = Math.ceil(phaseTimer);

    const hpEl = document.getElementById('hpText');
    const hpBar = document.getElementById('hpBarFill');
    hpEl.innerText = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    hpBar.style.width = `${hpPct}%`;

    if (hpPct > 50) {
        hpEl.style.color = '#2ecc71';
        hpBar.style.background = 'linear-gradient(90deg, #27ae60, #2ecc71)';
    } else if (hpPct > 25) {
        hpEl.style.color = '#f39c12';
        hpBar.style.background = 'linear-gradient(90deg, #d35400, #f39c12)';
    } else {
        hpEl.style.color = '#e74c3c';
        hpBar.style.background = 'linear-gradient(90deg, #c0392b, #e74c3c)';
    }

    document.getElementById('woodText').innerText = wood;
    document.getElementById('stoneText').innerText = stone;
    document.getElementById('woolText').innerText = wool;
    document.getElementById('fireText').innerText = Math.ceil(campfireFuel) + '%';
    document.getElementById('sheepText').innerText = `${sheep.length} (+${followingSheep.length})`;
    document.getElementById('sectorText').innerText = getSectorName(currentSector.x, currentSector.y);

    const swordEl = document.getElementById('swordText');
    if (player.swordUses > 0) {
        swordEl.innerText = `${getSwordTierName()} (${player.swordUses}/${SWORD_MAX_USES})`;
        swordEl.style.color = player.swordLevel === 3 ? '#f1c40f' : (player.swordLevel === 2 ? '#ecf0f1' : '#2ecc71');
    } else {
        swordEl.innerText = 'אין (C)';
        swordEl.style.color = '#95a5a6';
    }

    const armorEl = document.getElementById('armorText');
    if (player.armorLevel > 0) {
        armorEl.innerText = `רמה ${player.armorLevel}`;
        armorEl.style.color = '#3498db';
    } else {
        armorEl.innerText = 'אין';
        armorEl.style.color = '#95a5a6';
    }
}

function endGame(reason) {
    gameRunning = false;
    closeMerchantShop();
    document.getElementById('gameOverTitle').innerText = reason;
    document.getElementById('finalScore').innerText =
        `שרדת ${day - 1} לילות והצלת ${rescuedCount} כבשים אבודות!`;
    document.getElementById('gameOver').style.display = 'block';
}

let lastTime = performance.now();
function loop(now) {
    if (!gameRunning) return;
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    frameCount++;

    updateCycle(dt);
    updatePlayer();
    updateSnakes();
    updateSheep(dt);
    if (isNight) updateWolves();
    updateParticlesAndTexts();
    draw();
    updateHUD();

    requestAnimationFrame(loop);
}

generateSector(0, 0);
initHomeSheep();
requestAnimationFrame(loop);