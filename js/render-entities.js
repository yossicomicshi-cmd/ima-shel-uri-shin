function drawCartoonSheep(s, isLost) {
    ctx.save();
    ctx.translate(s.x, s.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 11, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    [[-6, 7], [6, 7], [-3, 9], [3, 9]].forEach(([lx, ly]) => {
        ctx.beginPath();
        ctx.moveTo(lx, ly - 3);
        ctx.lineTo(lx, ly + 4);
        ctx.stroke();
    });

    if (s.woolReady) {
        ctx.fillStyle = isLost ? '#ffeaa7' : '#ffffff';
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2.2;
        const puffs = [
            { x: 0, y: 0, r: 12 },
            { x: -8, y: -2, r: 8 },
            { x: 8, y: -2, r: 8 },
            { x: -5, y: 5, r: 8 },
            { x: 5, y: 5, r: 8 },
            { x: 0, y: -6, r: 8 }
        ];
        ctx.beginPath();
        puffs.forEach(p => {
            ctx.moveTo(p.x + p.r, p.y);
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        });
        ctx.fill();
        ctx.stroke();
    } else {
        ctx.fillStyle = '#f8c291';
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 1, 11, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    ctx.fillStyle = '#2d3436';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-10, -2, 6, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-7, -6, 4, 2, -0.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-11.5, -3, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-12, -3, 0.9, 0, Math.PI * 2);
    ctx.fill();

    if (isLost) {
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('❗', -4, -18);
    }

    ctx.restore();
}

function drawCartoonWolf(w) {
    ctx.save();
    ctx.translate(w.x, w.y);
    if (w.isAlpha) ctx.scale(1.28, 1.28);

    const flash = w.hurtTimer > 0 && Math.floor(w.hurtTimer / 2) % 2 === 0;
    const furMain = flash ? '#ffffff' : (w.isAlpha ? '#1e272e' : '#576574');
    const furDark = flash ? '#ffffff' : (w.isAlpha ? '#0a0d10' : '#2f3542');

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = furDark;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, 2);
    ctx.quadraticCurveTo(22, -4, 24, 5);
    ctx.stroke();

    ctx.fillStyle = furMain;
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-11, -3, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = furDark;
    ctx.beginPath();
    ctx.moveTo(-14, -9); ctx.lineTo(-12, -19); ctx.lineTo(-7, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-9, -9); ctx.lineTo(-6, -19); ctx.lineTo(-3, -9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#3d3d3d';
    ctx.beginPath();
    ctx.ellipse(-18, -1, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = w.stunTimer > 0 ? '#f1c40f' : (w.isAlpha ? '#ff3838' : '#ff4d4d');
    ctx.beginPath();
    ctx.arc(-13, -5, 2.3, 0, Math.PI * 2);
    ctx.fill();

    if (w.isAlpha && w.hp > 0) {
        for (let h = 0; h < w.hp; h++) {
            ctx.fillStyle = '#ff3838';
            ctx.fillRect(-10 + h * 7, -25, 5, 4);
        }
    }

    ctx.restore();
}

function drawCartoonSnake(sn) {
    ctx.save();
    ctx.translate(sn.x, sn.y);

    const flash = sn.hurtTimer > 0 && Math.floor(sn.hurtTimer / 2) % 2 === 0;
    const bodyCol = flash ? '#ffffff' : '#27ae60';
    const stripeCol = flash ? '#ffffff' : '#f1c40f';

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#145a32';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
        const sx = i * 6 - 10;
        const sy = Math.sin(sn.slitherPhase + i * 1.1) * 5;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = stripeCol;
    for (let i = 1; i <= 3; i++) {
        const sx = i * 6 - 10;
        const sy = Math.sin(sn.slitherPhase + i * 1.1) * 5;
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    const headY = Math.sin(sn.slitherPhase) * 5;
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#145a32';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-13, headY, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, headY);
    ctx.lineTo(-26, headY - 2);
    ctx.moveTo(-20, headY);
    ctx.lineTo(-26, headY + 2);
    ctx.stroke();

    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.arc(-14, headY - 2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawChest(c) {
    ctx.save();
    ctx.translate(c.x, c.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = c.opened ? '#5d4037' : '#8d5524';
    ctx.strokeStyle = '#2d1c10';
    ctx.lineWidth = 2.4;
    ctx.fillRect(-15, -10, 30, 20);
    ctx.strokeRect(-15, -10, 30, 20);

    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-13, -8, 26, 16);

    if (!c.opened) {
        ctx.fillStyle = c.guarded ? '#e74c3c' : '#f1c40f';
        ctx.fillRect(-4, -3, 8, 7);
    }

    ctx.restore();
}

function drawMerchant() {
    if (currentSector.x !== 0 || currentSector.y !== 0 || !isMerchantHere()) return;

    ctx.save();
    ctx.translate(merchantSpot.x, merchantSpot.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#784212';
    ctx.strokeStyle = '#2d1c10';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-28, -12, 56, 26);
    ctx.strokeRect(-28, -12, 56, 26);

    ctx.fillStyle = '#d35400';
    ctx.beginPath();
    ctx.moveTo(-32, -12);
    ctx.lineTo(0, -32);
    ctx.lineTo(32, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.lineTo(0, -32);
    ctx.lineTo(12, -12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(-16, 16, 9, 0, Math.PI * 2);
    ctx.arc(16, 16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8e44ad';
    ctx.beginPath();
    ctx.arc(38, 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(38, -10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(28, -14);
    ctx.lineTo(38, -26);
    ctx.lineTo(48, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🛒 סוחר (E)', 0, -40);
    ctx.textAlign = 'start';

    ctx.restore();
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);

    const flashHurt = player.hurtTimer > 0 && Math.floor(player.hurtTimer / 3) % 2 === 0;
    const walkBob = player.isMoving ? Math.sin(frameCount * 0.35) * 2.5 : 0;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = player.bootsLevel > 0 ? '#d35400' : '#2c3e50';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const legSwing = player.isMoving ? Math.sin(frameCount * 0.35) * 4 : 0;
    ctx.beginPath();
    ctx.moveTo(-4, 8); ctx.lineTo(-4 - legSwing, 15);
    ctx.moveTo(4, 8); ctx.lineTo(4 + legSwing, 15);
    ctx.stroke();

    ctx.fillStyle = flashHurt ? '#ff7675' : (player.armorLevel > 0 ? '#a0522d' : '#2980b9');
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, walkBob, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = flashHurt ? '#ff7675' : '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -10 + walkBob, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6e472b';
    ctx.beginPath();
    ctx.ellipse(0, -15 + walkBob, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -17 + walkBob, 7.5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#111';
    const eyeOff = player.facing * 2.5;
    ctx.beginPath();
    ctx.arc(-2.5 + eyeOff, -10 + walkBob, 1.5, 0, Math.PI * 2);
    ctx.arc(2.5 + eyeOff, -10 + walkBob, 1.5, 0, Math.PI * 2);
    ctx.fill();

    if (player.swordUses > 0) {
        ctx.save();
        let bladeColor = '#d2b48c';
        if (player.swordLevel === 2) bladeColor = '#bdc3c7';
        if (player.swordLevel === 3) bladeColor = '#f1c40f';

        if (player.swingTimer > 0) {
            const progress = (14 - player.swingTimer) / 14;
            const currentAng = player.swingAngle - 1.1 + progress * 2.2;
            ctx.rotate(currentAng);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(0, 0, 44, -0.5, 0.5);
            ctx.stroke();

            ctx.fillStyle = bladeColor;
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(14, -3);
            ctx.lineTo(48, -2);
            ctx.lineTo(54, 0);
            ctx.lineTo(48, 2);
            ctx.lineTo(14, 3);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            ctx.rotate(player.facing > 0 ? -0.4 : Math.PI + 0.4);
            ctx.fillStyle = bladeColor;
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 1.8;
            ctx.fillRect(10, -2.5, 24, 5);
            ctx.strokeRect(10, -2.5, 24, 5);
        }
        ctx.restore();
    }

    ctx.restore();
}