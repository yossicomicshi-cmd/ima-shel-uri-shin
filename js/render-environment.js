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

    if (campfireFuel > 0