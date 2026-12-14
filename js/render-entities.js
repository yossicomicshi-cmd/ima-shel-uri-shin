function drawSheep(s, isFollowing = false) {
    ctx.save();
    let bob = Math.abs(Math.sin(s.walkPhase)) * 2.5;
    ctx.translate(s.x, s.y - bob);

    drawShadow(0, 10 + bob, 13, 5);

    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(-7, 5, 3, 6);
    ctx.fillRect(4, 5, 3, 6);

    ctx.fillStyle = isFollowing ? '#fff9e6' : '#f5f6fa';
    const puffs = [
        { x: -6, y: -2, r: 7 },
        { x: 5, y: -2, r: 7 },
        { x: 0, y: -5, r: 8 },
        { x: -3, y: 2, r: 6 },
        { x: 4, y: 2, r: 6 }
    ];
    for (let p of puffs) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = '#2f3640';
    ctx.beginPath();
    ctx.arc(9, -2, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(11, -3, 1.4, 0, Math.PI * 2);
    ctx.fill();

    if (s.scared) {
        ctx.fillStyle = '#ff4757';
        ctx.font = 'bold 14px Arial';
        ctx.fillText('!', -2, -16);
    } else if (isFollowing) {
        ctx.fillStyle = '#2ecc71';
        ctx.font = 'bold 13px Arial';
        ctx.fillText('♥', -4, -15);
    }

    ctx.restore();
}

function drawSnake(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);

    ctx.strokeStyle = s.hitFlash > 0 ? '#ffffff' : '#27ae60';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = -18; i <= 10; i += 3) {
        const wave = Math.sin(s.slitherPhase + i * 0.28) * 4.5;
        if (i === -18) ctx.moveTo(i, wave);
        else ctx.lineTo(i, wave);
    }
    ctx.stroke();

    ctx.fillStyle = s.hitFlash > 0 ? '#ffffff' : '#1e8449';
    ctx.beginPath();
    ctx.ellipse(12, 0, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.arc(13, -2, 1.3, 0, Math.PI * 2);
    ctx.arc(13, 2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(23, -2);
    ctx.moveTo(18, 0);
    ctx.lineTo(23, 2);
    ctx.stroke();

    ctx.restore();
}

function drawWolf(w) {
    ctx.save();
    let bob = w.stunned > 0 ? 0 : Math.abs(Math.sin(w.runPhase)) * 3;
    ctx.translate(w.x, w.y - bob);

    if (w.isAlpha) {
        ctx.scale(1.38, 1.38);
    }

    drawShadow(0, 12 + bob, 17, 6);

    ctx.strokeStyle = w.hitFlash > 0 ? '#ffffff' : (w.stunned > 0 ? '#74b9ff' : (w.isAlpha ? '#1a1a1a' : '#2f3542'));
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.lineTo(-23, -8 + Math.sin(w.runPhase) * 3);
    ctx.stroke();

    ctx.fillStyle = w.hitFlash > 0 ? '#ffffff' : (w.stunned > 0 ? '#74b9ff' : (w.isAlpha ? '#1e272e' : '#3d3d3d'));
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(13, -4, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(10, -10); ctx.lineTo(13, -18); ctx.lineTo(16, -10);
    ctx.fill();

    ctx.fillStyle = w.isAlpha ? '#ff9f43' : '#ff3838';
    ctx.beginPath();
    ctx.arc(16, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (w.hp < w.maxHp) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-14, -24, 28, 4);
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-14, -24, 28 * (w.hp / w.maxHp), 4);
    }

    if (w.stunned > 0) {
        ctx.fillStyle = '#74b9ff';
        ctx.font = '12px Arial';
        ctx.fillText('✦', -4, -18);
    }

    ctx.restore();
}

function drawPlayer() {
    ctx.save();
    let bob = player.isMoving ? Math.abs(Math.sin(frameCount * 0.25)) * 3 : 0;
    ctx.translate(player.x, player.y - bob);

    drawShadow(0, 14 + bob, 14, 5.5);

    const legSwing = player.isMoving ? Math.sin(frameCount * 0.25) * 4 : 0;
    ctx.fillStyle = player.bootsLevel > 0 ? '#d35400' : '#2c3e50';
    ctx.fillRect(-6, 6 + legSwing, 4.5, 8);
    ctx.fillRect(1.5, 6 - legSwing, 4.5, 8);

    ctx.fillStyle = player.hurtTimer > 0 && frameCount % 4 < 2 ? '#ff6b6b' : (player.armorLevel > 0 ? '#7f8c8d' : '#2980b9');
    ctx.beginPath();
    ctx.roundRect(-9, -7, 18, 15, 4);
    ctx.fill();

    if (player.armorLevel > 0) {
        ctx.strokeStyle = player.armorLevel === 2 ? '#f1c40f' : '#ecf0f1';
        ctx.lineWidth = 2;
        ctx.strokeRect(-8, -6, 16, 13);
    }

    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -14, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8d5524';
    ctx.beginPath();
    ctx.ellipse(0, -19, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d381a';
    ctx.beginPath();
    ctx.arc(0, -20, 7, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(player.facing * 3, -14, 1.5, 0, Math.PI * 2);
    ctx.fill();

    let aimAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    ctx.save();
    ctx.rotate(aimAngle);
    ctx.fillStyle = '#34495e';
    ctx.fillRect(8, -2.5, 9, 5);
    ctx.fillStyle = player.flashlightLevel === 2 ? '#ff7675' : (player.flashlightLevel === 1 ? '#74b9ff' : '#f1c40f');
    ctx.fillRect(16, -3.5, 3, 7);
    ctx.restore();

    if (player.swordUses > 0) {
        ctx.save();
        if (player.swingTimer > 0) {
            let progress = 1 - (player.swingTimer / 14);
            let currentSwing = player.swingAngle - 1.1 + progress * 2.2;
            ctx.rotate(currentSwing);
        } else {
            ctx.rotate(player.facing === 1 ? -0.4 : Math.PI + 0.4);
        }

        const bladeColor = player.swordLevel === 3 ? '#f1c40f' : (player.swordLevel === 2 ? '#bdc3c7' : '#d2a679');
        const edgeColor = player.swordLevel === 3 ? '#fff200' : (player.swordLevel === 2 ? '#ecf0f1' : '#e6ccb2');

        ctx.fillStyle = '#5d4037';
        ctx.fillRect(8, -2, 7, 4);
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(14, -6, 3, 12);
        ctx.fillStyle = bladeColor;
        ctx.beginPath();
        ctx.moveTo(17, -3.5);
        ctx.lineTo(44, -2.5);
        ctx.lineTo(50, 0);
        ctx.lineTo(44, 2.5);
        ctx.lineTo(17, 3.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = edgeColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(46, 0);
        ctx.stroke();

        ctx.restore();
    }

    if (player.swingTimer > 0) {
        ctx.save();
        ctx.strokeStyle = player.swordLevel === 3 ? 'rgba(241, 196, 15, 0.7)' : 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 56, player.swingAngle - 1.0, player.swingAngle + 1.0);
        ctx.stroke();
        ctx.restore();
    }

    ctx.restore();
}

function drawLighting(sec) {
    lightCtx.clearRect(0, 0, lightCanvas.width, lightCanvas.height);

    let darknessAlpha = isNight ? 0.90 : 0.08;
    if (isNight && nightEvent === 'thick_fog') darknessAlpha = 0.95;

    if (isNight && nightEvent === 'blood_moon') {
        lightCtx.fillStyle = `rgba(38, 6, 12, ${darknessAlpha})`;
    } else if (isNight && nightEvent === 'thick_fog') {
        lightCtx.fillStyle = `rgba(22, 28, 34, ${darknessAlpha})`;
    } else {
        lightCtx.fillStyle = `rgba(8, 12, 22, ${darknessAlpha})`;
    }
    lightCtx.fillRect(0, 0, lightCanvas.width, lightCanvas.height);

    lightCtx.globalCompositeOperation = 'destination-out';

    let playerGlow = lightCtx.createRadialGradient(player.x, player.y, 10, player.x, player.y, isNight ? 75 : 130);
    playerGlow.addColorStop(0, 'rgba(0,0,0,1)');
    playerGlow.addColorStop(1, 'rgba(0,0,0,0)');
    lightCtx.fillStyle = playerGlow;
    lightCtx.beginPath();
    lightCtx.arc(player.x, player.y, isNight ? 75 : 130, 0, Math.PI * 2);
    lightCtx.fill();

    if (isNight) {
        let aimAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        let flashLen = 240 + player.flashlightLevel * 55;
        let flashSpread = 0.50 + player.flashlightLevel * 0.1;
        if (nightEvent === 'thick_fog') {
            flashLen *= 0.65;
            flashSpread *= 0.82;
        }

        let flashGrad = lightCtx.createRadialGradient(player.x, player.y, 15, player.x, player.y, flashLen);
        flashGrad.addColorStop(0, 'rgba(0,0,0,1)');
        flashGrad.addColorStop(0.7, 'rgba(0,0,0,0.85)');
        flashGrad.addColorStop(1, 'rgba(0,0,0,0)');

        lightCtx.fillStyle = flashGrad;
        lightCtx.beginPath();
        lightCtx.moveTo(player.x, player.y);
        lightCtx.arc(player.x, player.y, flashLen, aimAngle - flashSpread, aimAngle + flashSpread);
        lightCtx.closePath();
        lightCtx.fill();
    }

    if (currentSector.x === 0 && currentSector.y === 0 && campfireFuel > 0) {
        let campR = (55 + (campfireFuel / 100) * 145) + Math.sin(frameCount * 0.2) * 5;
        let campGrad = lightCtx.createRadialGradient(homeCampfire.x, homeCampfire.y, 15, homeCampfire.x, homeCampfire.y, campR);
        campGrad.addColorStop(0, 'rgba(0,0,0,1)');
        campGrad.addColorStop(0.65, 'rgba(0,0,0,0.75)');
        campGrad.addColorStop(1, 'rgba(0,0,0,0)');
        lightCtx.fillStyle = campGrad;
        lightCtx.beginPath();
        lightCtx.arc(homeCampfire.x, homeCampfire.y, campR, 0, Math.PI * 2);
        lightCtx.fill();
    }

    for (let tr of sec.torches) {
        let trR = 115 + Math.sin(frameCount * 0.25 + tr.x) * 4;
        let trGrad = lightCtx.createRadialGradient(tr.x, tr.y, 10, tr.x, tr.y, trR);
        trGrad.addColorStop(0, 'rgba(0,0,0,1)');
        trGrad.addColorStop(1, 'rgba(0,0,0,0)');
        lightCtx.fillStyle = trGrad;
        lightCtx.beginPath();
        lightCtx.arc(tr.x, tr.y, trR, 0, Math.PI * 2);
        lightCtx.fill();
    }

    lightCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(lightCanvas, 0, 0);

    if (isNight) {
        for (let f of fireflies) {
            f.phase += 0.04;
            f.x += Math.cos(f.phase) * f.speed;
            f.y += Math.sin(f.phase * 0.8) * f.speed;
            if (f.x < 0) f.x = canvas.width;
            if (f.x > canvas.width) f.x = 0;
            if (f.y < 0) f.y = canvas.height;
            if (f.y > canvas.height) f.y = 0;

            let alpha = 0.3 + Math.sin(f.phase * 2) * 0.4;
            if (alpha > 0) {
                ctx.fillStyle = `rgba(200, 255, 100, ${alpha})`;
                ctx.beginPath();
                ctx.arc(f.x, f.y, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}

function drawMinimap() {
    const mapSize = 96;
    const pad = 16;
    const mx = canvas.width - mapSize - pad;
    const my = pad;
    const cell = mapSize / 7;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 14, 0.82)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx - 4, my - 4, mapSize + 8, mapSize + 8, 8);
    ctx.fill();
    ctx.stroke();

    for (let sy = MIN_SECTOR; sy <= MAX_SECTOR; sy++) {
        for (let sx = MIN_SECTOR; sx <= MAX_SECTOR; sx++) {
            const gx = mx + (sx - MIN_SECTOR) * cell;
            const gy = my + (sy - MIN_SECTOR) * cell;
            const visited = !!worldSectors[sectorKey(sx, sy)];

            if (sx === 0 && sy === 0) {
                ctx.fillStyle = '#e67e22';
            } else if (visited) {
                ctx.fillStyle = '#2e6b34';
            } else {
                ctx.fillStyle = '#1b262c';
            }
            ctx.fillRect(gx + 1, gy + 1, cell - 2, cell - 2);

            if (sx === currentSector.x && sy === currentSector.y) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(gx + 1, gy + 1, cell - 2, cell - 2);
            }
        }
    }

    ctx.restore();
}

function draw() {
    const sec = getCurrentSector();

    ctx.save();
    if (screenShake.timer > 0) {
        const dx = (Math.random() - 0.5) * screenShake.intensity;
        const dy = (Math.random() - 0.5) * screenShake.intensity;
        ctx.translate(dx, dy);
    }

    drawGround(sec);

    if (currentSector.x === 0 && currentSector.y === 0) {
        drawBarn();
        drawMerchant();
        drawCampfire();
    }

    for (let c of sec.chests) drawChest(c);
    for (let tr of sec.traps) drawTrap(tr);
    for (let f of sec.fences) drawFence(f);
    for (let tr of sec.torches) drawTorch(tr);
    for (let r of sec.rocks) drawRock(r);

    for (let ls of sec.lostSheep) drawSheep(ls, false);
    if (currentSector.x === 0 && currentSector.y === 0) {
        for (let s of sheep) drawSheep(s, false);
    }
    for (let fs of followingSheep) drawSheep(fs, true);

    for (let sn of sec.snakes) drawSnake(sn);
    for (let w of sec.wolves) drawWolf(w);
    drawPlayer();

    for (let t of sec.trees) drawTree(t);

    drawLighting(sec);

    for (let p of particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life / 35);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 14px Segoe UI';
    ctx.textAlign = 'center';
    for (let ft of floatingTexts) {
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();

    drawMinimap();

    if (nightBanner.timer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, nightBanner.timer / 30);
        ctx.fillStyle = 'rgba(10, 10, 14, 0.82)';
        ctx.beginPath();
        ctx.roundRect(canvas.width / 2 - 220, 72, 440, 56, 12);
        ctx.fill();
        ctx.strokeStyle = nightBanner.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = nightBanner.color;
        ctx.font = 'bold 20px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText(nightBanner.text, canvas.width / 2, 97);

        ctx.fillStyle = '#ecf0f1';
        ctx.font = '13px Segoe UI';
        ctx.fillText(nightBanner.subtext, canvas.width / 2, 118);
        ctx.restore();
    }
}