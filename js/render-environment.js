function drawShadow(x, y, rx, ry) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawGround(sec) {
    ctx.fillStyle = '#254229';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#203a24';
    for (let x = 0; x < canvas.width; x += 64) {
        for (let y = 0; y < canvas.height; y += 64) {
            if ((x + y) % 128 === 0) {
                ctx.fillRect(x, y, 64, 64);
            }
        }
    }

    if (currentSector.x === 0 && currentSector.y === 0) {
        ctx.fillStyle = 'rgba(139, 105, 65, 0.28)';
        ctx.beginPath();
        ctx.arc(homeCampfire.x, homeCampfire.y, 135, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(139, 105, 65, 0.35)';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(homeCampfire.x, homeCampfire.y);
        ctx.lineTo(homeBarn.x, homeBarn.y + 15);
        ctx.moveTo(homeCampfire.x, homeCampfire.y);
        ctx.lineTo(merchantSpot.x, merchantSpot.y + 10);
        ctx.stroke();
    }

    for (let l of sec.lakes) {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.angle);

        ctx.fillStyle = '#8e735b';
        ctx.beginPath();
        ctx.ellipse(0, 0, l.rx + 7, l.ry + 7, 0, 0, Math.PI * 2);
        ctx.fill();

        const waterGrad = ctx.createRadialGradient(-10, -10, 5, 0, 0, l.rx);
        waterGrad.addColorStop(0, '#3498db');
        waterGrad.addColorStop(0.7, '#2980b9');
        waterGrad.addColorStop(1, '#1b4f72');
        ctx.fillStyle = waterGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, l.rx, l.ry, 0, 0, Math.PI * 2);
        ctx.fill();

        const waveOffset = Math.sin(frameCount * 0.04 + l.x) * 4;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-12 + waveOffset, -6, l.rx * 0.35, 0.2, 1.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(14 - waveOffset, 8, l.rx * 0.28, 3.3, 4.4);
        ctx.stroke();

        ctx.restore();
    }

    for (let d of sec.decor) {
        if (d.type === 'grass') {
            ctx.strokeStyle = '#335c38';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x - 3, d.y - 7);
            ctx.moveTo(d.x + 3, d.y);
            ctx.lineTo(d.x + 5, d.y - 6);
            ctx.stroke();
        } else {
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.arc(d.x, d.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function drawTree(t) {
    ctx.save();
    let shakeX = t.hitShake > 0 ? Math.sin(t.hitShake * 2) * 3 : 0;
    ctx.translate(t.x + shakeX, t.y);
    ctx.scale(t.scale, t.scale);

    drawShadow(0, 14, 22, 9);

    ctx.fillStyle = '#4e342e';
    ctx.fillRect(-6, -12, 12, 26);
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, -12, 6, 26);

    const layers = [
        { y: -14, r: 26, c: t.shade },
        { y: -28, r: 21, c: '#2e6b34' },
        { y: -40, r: 15, c: '#3b8242' }
    ];
    for (let l of layers) {
        ctx.fillStyle = l.c;
        ctx.beginPath();
        ctx.arc(0, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(-6, -43, 8, 0, Math.PI * 2);
    ctx.fill();

    if (t.hp < t.maxHp) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-16, -62, 32, 5);
        ctx.fillStyle = '#e67e22';
        ctx.fillRect(-16, -62, 32 * (t.hp / t.maxHp), 5);
    }

    ctx.restore();
}

function drawRock(r) {
    ctx.save();
    let shakeX = r.hitShake > 0 ? Math.sin(r.hitShake * 2) * 3 : 0;
    ctx.translate(r.x + shakeX, r.y);
    ctx.scale(r.scale, r.scale);

    drawShadow(0, 10, 20, 8);

    ctx.fillStyle = '#7f8c8d';
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(-14, -10);
    ctx.lineTo(0, -16);
    ctx.lineTo(15, -8);
    ctx.lineTo(18, 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#95a5a6';
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(0, -16);
    ctx.lineTo(5, -2);
    ctx.lineTo(-10, 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5d6d7e';
    ctx.beginPath();
    ctx.moveTo(5, -2);
    ctx.lineTo(15, -8);
    ctx.lineTo(18, 8);
    ctx.lineTo(2, 8);
    ctx.closePath();
    ctx.fill();

    if (r.hp < r.maxHp) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-16, -26, 32, 5);
        ctx.fillStyle = '#bdc3c7';
        ctx.fillRect(-16, -26, 32 * (r.hp / r.maxHp), 5);
    }

    ctx.restore();
}

function drawChest(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    drawShadow(0, 10, 18, 7);

    const bodyColor = c.isRare ? '#8e44ad' : '#8d5524';
    const trimColor = c.isRare ? '#f1c40f' : '#bdc3c7';

    ctx.fillStyle = bodyColor;
    ctx.fillRect(-15, -10, 30, 20);
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-15, -10, 30, 20);

    if (!c.opened) {
        ctx.fillStyle = trimColor;
        ctx.fillRect(-3, -3, 6, 7);
        if (Math.hypot(player.x - c.x, player.y - c.y) < 55) {
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px Segoe UI';
            ctx.textAlign = 'center';
            ctx.fillText('לחץ E לפתיחה', 0, -18);
        }
    } else {
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(-13, -8, 26, 7);
    }

    ctx.restore();
}

function drawCampfire() {
    ctx.save();
    ctx.translate(homeCampfire.x, homeCampfire.y);

    const stoneCount = 8;
    for (let i = 0; i < stoneCount; i++) {
        let a = (i / stoneCount) * Math.PI * 2;
        ctx.fillStyle = '#7f8c8d';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 19, Math.sin(a) * 14, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.strokeStyle = '#4e342e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -6); ctx.lineTo(12, 6);
    ctx.moveTo(12, -6); ctx.lineTo(-12, 6);
    ctx.stroke();

    if (campfireFuel > 0) {
        const scale = 0.4 + (campfireFuel / 100) * 0.85;
        const flicker = Math.sin(frameCount * 0.25) * 3;
        const flicker2 = Math.cos(frameCount * 0.3) * 2.5;

        ctx.save();
        ctx.scale(scale, scale);

        ctx.fillStyle = 'rgba(255, 87, 34, 0.88)';
        ctx.beginPath();
        ctx.moveTo(-13, 3);
        ctx.quadraticCurveTo(-15, -16, flicker, -30);
        ctx.quadraticCurveTo(15, -16, 13, 3);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 193, 7, 0.92)';
        ctx.beginPath();
        ctx.moveTo(-8, 3);
        ctx.quadraticCurveTo(-9, -10, flicker2, -21);
        ctx.quadraticCurveTo(9, -10, 8, 3);
        ctx.fill();

        ctx.fillStyle = '#fff9c4';
        ctx.beginPath();
        ctx.arc(0, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    } else {
        ctx.fillStyle = '#95a5a6';
        ctx.font = '12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('האש כבתה (לחץ E עם 2 עצים)', 0, -18);
    }

    ctx.restore();
}

function drawFence(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    drawShadow(0, 8, 16, 5);

    if (f.type === 'stone') {
        ctx.fillStyle = '#7f8c8d';
        ctx.fillRect(-16, -12, 32, 18);
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-16, -12, 32, 18);
        ctx.beginPath();
        ctx.moveTo(-16, -3); ctx.lineTo(16, -3);
        ctx.moveTo(0, -12); ctx.lineTo(0, -3);
        ctx.moveTo(-8, -3); ctx.lineTo(-8, 6);
        ctx.moveTo(8, -3); ctx.lineTo(8, 6);
        ctx.stroke();
    } else {
        ctx.fillStyle = '#a0522d';
        ctx.fillRect(-15, -7, 30, 5);
        ctx.fillRect(-15, 0, 30, 5);

        ctx.fillStyle = '#6d381a';
        ctx.fillRect(-13, -13, 6, 22);
        ctx.fillRect(7, -13, 6, 22);
    }

    if (f.hp < f.maxHp) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-14, -20, 28, 4);
        ctx.fillStyle = f.type === 'stone' ? '#ecf0f1' : '#f1c40f';
        ctx.fillRect(-14, -20, 28 * (f.hp / f.maxHp), 4);
    }

    ctx.restore();
}

function drawTrap(tr) {
    ctx.save();
    ctx.translate(tr.x, tr.y);

    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = tr.triggeredAnim > 0 ? '#e74c3c' : '#bdc3c7';
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
        ctx.lineTo(Math.cos(a + 0.2) * 5, Math.sin(a + 0.2) * 5);
        ctx.lineTo(Math.cos(a - 0.2) * 5, Math.sin(a - 0.2) * 5);
        ctx.closePath();
        ctx.fill();
    }

    ctx.restore();
}

function drawTorch(tr) {
    ctx.save();
    ctx.translate(tr.x, tr.y);
    drawShadow(0, 6, 8, 4);

    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-2.5, -14, 5, 20);

    const flicker = Math.sin(frameCount * 0.3 + tr.x) * 1.8;
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    ctx.arc(flicker * 0.4, -17, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(flicker * 0.2, -16, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawBarn() {
    ctx.save();
    ctx.translate(homeBarn.x, homeBarn.y);
    drawShadow(0, 32, 52, 16);

    ctx.fillStyle = '#922b21';
    ctx.fillRect(-40, -15, 80, 46);

    ctx.fillStyle = '#641e16';
    ctx.beginPath();
    ctx.moveTo(-46, -15);
    ctx.lineTo(0, -45);
    ctx.lineTo(46, -15);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#f5eef8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-46, -15);
    ctx.lineTo(0, -45);
    ctx.lineTo(46, -15);
    ctx.stroke();

    ctx.fillStyle = '#4a2311';
    ctx.fillRect(-16, 3, 32, 28);
    ctx.strokeStyle = '#f5eef8';
    ctx.lineWidth = 2;
    ctx.strokeRect(-16, 3, 32, 28);
    ctx.beginPath();
    ctx.moveTo(-16, 3); ctx.lineTo(16, 31);
    ctx.moveTo(16, 3); ctx.lineTo(-16, 31);
    ctx.stroke();

    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(-8, -28, 16, 12);
    ctx.strokeRect(-8, -28, 16, 12);

    ctx.restore();
}

function drawMerchant() {
    if (isNight) return;
    ctx.save();
    ctx.translate(merchantSpot.x, merchantSpot.y);
    drawShadow(0, 26, 44, 13);

    ctx.fillStyle = '#6e472b';
    ctx.fillRect(-34, -8, 68, 28);
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 2;
    ctx.strokeRect(-34, -8, 68, 28);

    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(-20, 22, 9, 0, Math.PI * 2);
    ctx.arc(20, 22, 9, 0, Math.PI * 2);
    ctx.fill();

    const stripes = ['#c0392b', '#f1c40f', '#c0392b', '#f1c40f', '#c0392b'];
    const stripeW = 76 / stripes.length;
    for (let i = 0; i < stripes.length; i++) {
        ctx.fillStyle = stripes[i];
        ctx.fillRect(-38 + i * stripeW, -32, stripeW, 14);
    }
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-32, -8); ctx.lineTo(-32, -32);
    ctx.moveTo(32, -8); ctx.lineTo(32, -32);
    ctx.stroke();

    ctx.fillStyle = '#8e44ad';
    ctx.beginPath();
    ctx.arc(0, -14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -23, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(-9, -26);
    ctx.lineTo(9, -26);
    ctx.lineTo(0, -35);
    ctx.closePath();
    ctx.fill();

    if (Math.hypot(player.x - merchantSpot.x, player.y - merchantSpot.y) < 75) {
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(-52, -56, 104, 18);
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('לחץ E למסחר', 0, -43);
    }

    ctx.restore();
}