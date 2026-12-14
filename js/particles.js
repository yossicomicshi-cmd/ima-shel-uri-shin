const particles = [];
const floatingTexts = [];
const screenShake = { timer: 0, intensity: 0 };

function triggerShake(intensity = 5, duration = 10) {
    screenShake.intensity = intensity;
    screenShake.timer = duration;
}

const fireflies = [];
for (let i = 0; i < 38; i++) {
    fireflies.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        phase: Math.random() * Math.PI * 2,
        speed: 0.25 + Math.random() * 0.45
    });
}

function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 55 });
}

function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 4.5,
            vy: (Math.random() - 0.5) * 4.5 - 1,
            color,
            size: 2.5 + Math.random() * 3,
            life: 25 + Math.random() * 15
        });
    }
}