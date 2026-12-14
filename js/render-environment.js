function drawCartoonTree(t) {
    const shakeX = t.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    if (t.shake > 0) t.shake--;

    ctx.save();
    ctx.translate(t.x + shakeX, t.y);
    ctx.scale(t.scale, t.scale);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(3, 18, 24, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6e472b';
    ctx.strokeStyle = '#2d1c10';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7, 17);
    ctx.lineTo(-5, -4);
    ctx.lineTo(5, -4);
    ctx.lineTo(7, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#4a2e1b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, 14);
    ctx.lineTo(-1, 2);
    ctx.stroke();

    if (t.variant === 0) {
        const layers = [
            { y: -6, w: 26, h: 24, col: '#1f6e43' },
            { y: -19, w: 21, h: 22, col: '#278552' },
            { y: -31, w: 15, h: 20, col: '#32a365' }
        ];
        layers.forEach(l => {
            ctx.fillStyle = l.col;
            ctx.strokeStyle = '#103822';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(0, l.y - l.h);
            ctx.quadraticCurveTo(l.w * 0.6, l.y - l.h * 0.3, l.w, l.y);
            ctx.quadraticCurveTo(0, l.y + 6, -l.w, l.y);
            ctx.quadraticCurveTo(-l.w * 0.6, l.y - l.h * 0.3, 0, l.y - l.h);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });
    } else if (t.variant === 1) {
        ctx.fillStyle = '#237a4b';
        ctx.strokeStyle = '#103822';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-11, -13, 15, 0, Math.PI * 2);
        ctx.arc(11, -13, 15, 0, Math.PI * 2);
        ctx.arc(0, -25, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#33a366';
        ctx.beginPath();
        ctx.arc(-3, -27, 10, 0, Math.PI * 2);
        ctx.fill();
    } else {
        ctx.fillStyle = '#26734d';
        ctx.strokeStyle = '#113624';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, -22, 16, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#359c69';
        ctx.beginPath();
        ctx.ellipse(-4, -26, 8, 15, -0.15, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

function drawCartoonRock(r) {
    const shakeX = r.shake > 0 ? (Math.random() - 0.5) * 5 : 0;
    if (r.shake > 0) r.shake--;

    ctx.save();
    ctx.translate(r.x + shakeX, r.y);
    ctx.scale(r.scale, r.scale);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(2, 13, 21, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7f8c8d';
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20, 10);
    ctx.lineTo(-17, -6);
    ctx.lineTo(-5, -16);
    ctx.lineTo(10, -14);
    ctx.lineTo(20, -2);
    ctx.lineTo(17, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#bdc3c7';
    ctx.beginPath();
    ctx.moveTo(-13, -5);
    ctx.lineTo(-4, -13);
    ctx.lineTo(7, -11);
    ctx.lineTo(2, -3);
    ctx.lineTo(-9, -2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5d6d7e';
    ctx.beginPath();
    ctx.moveTo(6, -2);
    ctx.lineTo(17, -1);
    ctx.lineTo(15, 9);
    ctx.lineTo(4, 9);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawBerryBush(b) {
    ctx.save();
    ctx.translate(b.x, b.y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(2, 11, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#27ae60';
    ctx.strokeStyle = '#145a32';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-8, 2, 11, 0, Math.PI * 2);
    ctx.arc(8, 2, 11, 0, Math.PI * 2);
    ctx.arc(0, -5, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (b.hasBerries) {
        const berries = [
            { x: -7, y: -3 }, { x: 6, y: -4 }, { x: 0, y: 4 },
            { x: -10, y: 4 }, { x: 9, y: 3 }, { x: 0, y: -9 }
        ];
        berries.forEach(pt => {
            ctx.fillStyle = '#e74c3c';
            ctx.strokeStyle = '#641e16';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ff9ff3';
            ctx.beginPath();
            ctx.arc(pt.x - 1, pt.y - 1, 1, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    ctx.restore();
}