// אתחול סצנה, מצלמה ורינדור תלת-ממדי (Three.js)
const container = document.getElementById('threeContainer');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.FogExp2(0x87ceeb, 0.013);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 180);
camera.rotation.order = 'YXZ';
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// תאורה סביבתית ושמש/ירח
const ambientLight = new THREE.AmbientLight(0xffffff, 0.68);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfff5d6, 0.9);
sunLight.position.set(25, 45, 20);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
scene.add(sunLight);

// פנס ביד של הדמות (מחובר למצלמה)
const flashlight = new THREE.SpotLight(0xfff4cc, 0, 26, Math.PI / 5.5, 0.45, 1.2);
flashlight.position.set(0.35, -0.25, -0.2);
const flashTarget = new THREE.Object3D();
flashTarget.position.set(0, 0, -10);
camera.add(flashlight);
camera.add(flashTarget);
flashlight.target = flashTarget;

// מודל חרב ביד ימין (גוף ראשון)
const handSwordGroup = new THREE.Group();
const handleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 0.25, 8),
    new THREE.MeshStandardMaterial({ color: 0x4a2e1b })
);
const guardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.035, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x7f8c8d })
);
guardMesh.position.y = 0.12;
const bladeMat = new THREE.MeshStandardMaterial({ color: 0xd2b48c, roughness: 0.4 });
const bladeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.72, 0.015),
    bladeMat
);
bladeMesh.position.y = 0.48;
handSwordGroup.add(handleMesh, guardMesh, bladeMesh);
handSwordGroup.position.set(0.48, -0.45, -0.75);
handSwordGroup.rotation.set(0.25, -0.2, 0.15);
handSwordGroup.visible = false;
camera.add(handSwordGroup);

// מודל פנס ביד שמאל
const handFlashMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.04, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: 0x2c3e50 })
);
handFlashMesh.rotation.x = Math.PI / 2;
handFlashMesh.position.set(-0.45, -0.42, -0.62);
camera.add(handFlashMesh);

// קרקע היער
const groundGeo = new THREE.PlaneGeometry(240, 240);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3c, roughness: 0.9 });
const groundMesh = new THREE.Mesh(groundGeo, groundMat);
groundMesh.rotation.x = -Math.PI / 2;
groundMesh.receiveShadow = true;
scene.add(groundMesh);

// קבוצות עצמים בסצנה
const sectorGroup = new THREE.Group();
const homeGroup = new THREE.Group();
const sheepGroup = new THREE.Group();
scene.add(sectorGroup, homeGroup, sheepGroup);

// תאורת מדורה
const campfireLight = new THREE.PointLight(0xff7b00, 2.2, 22);
campfireLight.position.set(homeCampfire.x, 1.8, homeCampfire.z);
homeGroup.add(campfireLight);
let flameMesh = null;
let merchantMeshGroup = null;
let gameStarted = false;

function buildHomeBase3D() {
    const logGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.5, 6);
    const logMat = new THREE.MeshStandardMaterial({ color: 0x5d4037 });
    for (let i = 0; i < 4; i++) {
        const log = new THREE.Mesh(logGeo, logMat);
        log.position.set(homeCampfire.x, 0.15, homeCampfire.z);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = (i * Math.PI) / 4;
        homeGroup.add(log);
    }

    flameMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 1.5, 8),
        new THREE.MeshBasicMaterial({ color: 0xff6b00 })
    );
    flameMesh.position.set(homeCampfire.x, 0.85, homeCampfire.z);
    homeGroup.add(flameMesh);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7f8c8d });
    for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25), stoneMat);
        st.position.set(homeCampfire.x + Math.cos(ang) * 1.15, 0.18, homeCampfire.z + Math.sin(ang) * 1.15);
        homeGroup.add(st);
    }

    const barnBody = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 3.6, 4.5),
        new THREE.MeshStandardMaterial({ color: 0xa93226 })
    );
    barnBody.position.set(homeBarn.x, 1.8, homeBarn.z);
    barnBody.castShadow = true;
    homeGroup.add(barnBody);

    const barnRoof = new THREE.Mesh(
        new THREE.ConeGeometry(4.3, 2.2, 4),
        new THREE.MeshStandardMaterial({ color: 0x4a1510 })
    );
    barnRoof.position.set(homeBarn.x, 4.7, homeBarn.z);
    barnRoof.rotation.y = Math.PI / 4;
    homeGroup.add(barnRoof);

    merchantMeshGroup = new THREE.Group();
    const cartBox = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 1.6, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x784212 })
    );
    cartBox.position.y = 1.1;
    const cartRoof = new THREE.Mesh(
        new THREE.CylinderGeometry(1.25, 1.25, 3.6, 12, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xe67e22, side: THREE.DoubleSide })
    );
    cartRoof.rotation.z = Math.PI / 2;
    cartRoof.rotation.y = Math.PI / 2;
    cartRoof.position.y = 1.9;

    const npcBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.45, 1.4, 8),
        new THREE.MeshStandardMaterial({ color: 0x8e44ad })
    );
    npcBody.position.set(2.3, 0.7, 0);
    const npcHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf5cba7 })
    );
    npcHead.position.set(2.3, 1.65, 0);
    const npcHat = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: 0xf1c40f })
    );
    npcHat.position.set(2.3, 2.05, 0);

    merchantMeshGroup.add(cartBox, cartRoof, npcBody, npcHead, npcHat);
    merchantMeshGroup.position.set(merchantSpot.x, 0, merchantSpot.z);
    homeGroup.add(merchantMeshGroup);
}

function createTreeMesh(scale) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32 * scale, 0.48 * scale, 2.6 * scale, 8),
        new THREE.MeshStandardMaterial({ color: 0x6e472b })
    );
    trunk.position.y = 1.3 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const leavesMat = new THREE.MeshStandardMaterial({ color: 0x1e6b3d });
    for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(
            new THREE.ConeGeometry((2.1 - i * 0.45) * scale, 2.3 * scale, 8),
            leavesMat
        );
        cone.position.y = (2.8 + i * 1.25) * scale;
        cone.castShadow = true;
        g.add(cone);
    }
    return g;
}

function createRockMesh(scale) {
    const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.15 * scale, 0),
        new THREE.MeshStandardMaterial({ color: 0x7f8c8d, roughness: 0.85 })
    );
    mesh.position.y = 0.75 * scale;
    mesh.castShadow = true;
    return mesh;
}

function createBushMesh(hasBerries) {
    const g = new THREE.Group();
    const bush = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x27ae60 })
    );
    bush.position.y = 0.7;
    g.add(bush);

    const berriesGroup = new THREE.Group();
    const berryMat = new THREE.MeshBasicMaterial({ color: 0xe74c3c });
    for (let i = 0; i < 8; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), berryMat);
        const a = (i / 8) * Math.PI * 2;
        b.position.set(Math.cos(a) * 0.85, 0.75 + (i % 2) * 0.25, Math.sin(a) * 0.85);
        berriesGroup.add(b);
    }
    berriesGroup.visible = hasBerries;
    g.add(berriesGroup);
    g.userData.berriesGroup = berriesGroup;
    return g;
}

function createSheepMesh(isLost) {
    const g = new THREE.Group();
    const woolMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 10, 10),
        new THREE.MeshStandardMaterial({ color: isLost ? 0xffeaa7 : 0xffffff })
    );
    woolMesh.scale.set(1, 0.85, 1.25);
    woolMesh.position.y = 0.85;
    woolMesh.castShadow = true;
    g.add(woolMesh);

    const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.45, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x2d3436 })
    );
    head.position.set(0, 1.05, 0.85);
    g.add(head);

    g.userData.woolMesh = woolMesh;
    return g;
}

function createWolfMesh(isAlpha) {
    const g = new THREE.Group();
    const sc = isAlpha ? 1.35 : 1.0;
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.75 * sc, 0.75 * sc, 1.55 * sc),
        new THREE.MeshStandardMaterial({ color: isAlpha ? 0x181c20 : 0x576574 })
    );
    body.position.y = 0.75 * sc;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.62 * sc, 0.6 * sc, 0.7 * sc),
        new THREE.MeshStandardMaterial({ color: isAlpha ? 0x0d1012 : 0x3d4652 })
    );
    head.position.set(0, 1.05 * sc, 0.85 * sc);
    g.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08 * sc), eyeMat);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.08 * sc), eyeMat);
    eyeL.position.set(-0.18 * sc, 1.15 * sc, 1.21 * sc);
    eyeR.position.set(0.18 * sc, 1.15 * sc, 1.21 * sc);
    g.add(eyeL, eyeR);

    return g;
}

function createSnakeMesh() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x27ae60 });
    for (let i = 0; i < 5; i++) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.24 - i * 0.02, 8, 8), mat);
        seg.position.set(0, 0.22, -i * 0.32);
        g.add(seg);
    }
    return g;
}

function createChestMesh(opened, guarded) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.85, 0.95),
        new THREE.MeshStandardMaterial({ color: opened ? 0x4e342e : 0x8d5524 })
    );
    box.position.y = 0.42;
    g.add(box);

    const lock = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.3, 0.1),
        new THREE.MeshBasicMaterial({ color: guarded ? 0xe74c3c : 0xf1c40f })
    );
    lock.position.set(0, 0.5, 0.5);
    g.add(lock);
    return g;
}

function generateSector(sx, sy) {
    const key = getSectorKey(sx, sy);
    if (worldSectors[key]) return worldSectors[key];

    const data = {
        trees: [],
        rocks: [],
        berryBushes: [],
        torches: [],
        fences: [],
        traps: [],
        wolves: [],
        lostSheep: [],
        chests: [],
        snakes: []
    };

    const isSafe = (x, z) => {
        if (sx === 0 && sy === 0) {
            if (Math.hypot(x - homeCampfire.x, z - homeCampfire.z) < 9) return false;
            if (Math.hypot(x - homeBarn.x, z - homeBarn.z) < 8) return false;
            if (Math.hypot(x - merchantSpot.x, z - merchantSpot.z) < 7) return false;
        }
        return true;
    };

    const dist = Math.hypot(sx, sy);
    const numTrees = 26 + Math.floor(Math.random() * 10);
    for (let i = 0; i < numTrees; i++) {
        const tx = (Math.random() - 0.5) * (SECTOR_HALF * 1.85);
        const tz = (Math.random() - 0.5) * (SECTOR_HALF * 1.85);
        if (!isSafe(tx, tz)) continue;
        if (data.trees.some(t => Math.hypot(t.x - tx, t.z - tz) < 4.2)) continue;
        data.trees.push({ x: tx, z: tz, scale: 0.9 + Math.random() * 0.4, radius: 1.1, hp: 4 });
    }

    const numRocks = 10 + Math.floor(Math.random() * 6);
    for (let i = 0; i < numRocks; i++) {
        const rx = (Math.random() - 0.5) * (SECTOR_HALF * 1.85);
        const rz = (Math.random() - 0.5) * (SECTOR_HALF * 1.85);
        if (!isSafe(rx, rz)) continue;
        if (data.trees.some(t => Math.hypot(t.x - rx, t.z - rz) < 4)) continue;
        if (data.rocks.some(r => Math.hypot(r.x - rx, r.z - rz) < 4)) continue;
        data.rocks.push({ x: rx, z: rz, scale: 0.9 + Math.random() * 0.4, radius: 1.1, hp: 5 });
    }

    for (let i = 0; i < 4; i++) {
        const bx = (Math.random() - 0.5) * (SECTOR_HALF * 1.8);
        const bz = (Math.random() - 0.5) * (SECTOR_HALF * 1.8);
        if (!isSafe(bx, bz)) continue;
        data.berryBushes.push({ x: bx, z: bz, hasBerries: true, regrowTimer: 0 });
    }

    if (!(sx === 0 && sy === 0)) {
        if (Math.random() < 0.75 + dist * 0.08) {
            data.lostSheep.push({
                x: (Math.random() - 0.5) * 45,
                z: (Math.random() - 0.5) * 45,
                woolReady: true,
                woolGrowth: 100
            });
        }

        if (Math.random() < 0.78) {
            const cx = (Math.random() - 0.5) * 50;
            const cz = (Math.random() - 0.5) * 50;
            const guarded = Math.random() < 0.65;
            const chestObj = {
                x: cx, z: cz,
                opened: false,
                guarded,
                lootType: Math.random() < 0.35 ? 'armor' : (Math.random() < 0.6 ? 'resources' : 'swordUpgrade')
            };
            data.chests.push(chestObj);

            if (guarded) {
                data.snakes.push({
                    x: cx + 2.2, z: cz + 1.5,
                    homeX: cx, homeZ: cz,
                    hp: 2,
                    speed: 5.5,
                    attackCooldown: 0,
                    phase: 0,
                    chestRef: chestObj
                });
            }
        }
    }

    worldSectors[key] = data;
    return data;
}

function getCurrentSectorData() {
    return generateSector(currentSector.x, currentSector.y);
}

function rebuildSectorVisuals() {
    while (sectorGroup.children.length > 0) {
        sectorGroup.remove(sectorGroup.children[0]);
    }
    const sec = getCurrentSectorData();

    sec.trees.forEach(t => {
        t.mesh = createTreeMesh(t.scale);
        t.mesh.position.set(t.x, 0, t.z);
        sectorGroup.add(t.mesh);
    });

    sec.rocks.forEach(r => {
        r.mesh = createRockMesh(r.scale);
        r.mesh.position.set(r.x, 0, r.z);
        sectorGroup.add(r.mesh);
    });

    sec.berryBushes.forEach(b => {
        b.mesh = createBushMesh(b.hasBerries);
        b.mesh.position.set(b.x, 0, b.z);
        sectorGroup.add(b.mesh);
    });

    sec.chests.forEach(c => {
        c.mesh = createChestMesh(c.opened, c.guarded);
        c.mesh.position.set(c.x, 0, c.z);
        sectorGroup.add(c.mesh);
    });

    sec.snakes.forEach(sn => {
        sn.mesh = createSnakeMesh();
        sn.mesh.position.set(sn.x, 0, sn.z);
        sectorGroup.add(sn.mesh);
    });

    sec.lostSheep.forEach(ls => {
        ls.mesh = createSheepMesh(true);
        ls.mesh.position.set(ls.x, 0, ls.z);
        sectorGroup.add(ls.mesh);
    });

    sec.fences.forEach(f => {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 1.35, 0.45),
            new THREE.MeshStandardMaterial({ color: f.type === 'stone' ? 0x7f8c8d : 0xa0522d })
        );
        mesh.position.set(f.x, 0.67, f.z);
        mesh.rotation.y = f.rotY || 0;
        f.mesh = mesh;
        sectorGroup.add(mesh);
    });

    sec.traps.forEach(tr => {
        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.9, 0.9, 0.15, 10),
            new THREE.MeshStandardMaterial({ color: 0x34495e })
        );
        mesh.position.set(tr.x, 0.08, tr.z);
        tr.mesh = mesh;
        sectorGroup.add(mesh);
    });

    sec.torches.forEach(t => {
        const g = new THREE.Group();
        const stick = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6),
            new THREE.MeshStandardMaterial({ color: 0x5d4037 })
        );
        stick.position.y = 0.8;
        const fire = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xff9f1a })
        );
        fire.position.y = 1.65;
        const light = new THREE.PointLight(0xff9f1a, 1.6, 14);
        light.position.y = 1.8;
        g.add(stick, fire, light);
        g.position.set(t.x, 0, t.z);
        t.mesh = g;
        sectorGroup.add(g);
    });

    sec.wolves.forEach(w => {
        w.mesh = createWolfMesh(w.isAlpha);
        w.mesh.position.set(w.x, 0, w.z);
        sectorGroup.add(w.mesh);
    });

    homeGroup.visible = (currentSector.x === 0 && currentSector.y === 0);
}

function initHomeSheep() {
    for (let i = 0; i < 5; i++) {
        const s = {
            x: (Math.random() - 0.5) * 9,
            z: (Math.random() - 0.5) * 9,
            vx: 0, vz: 0,
            woolReady: true,
            woolGrowth: 100
        };
        s.mesh = createSheepMesh(false);
        s.mesh.position.set(s.x, 0, s.z);
        sheepGroup.add(s.mesh);
        sheep.push(s);
    }
}

let hintTimeout = null;
function showHint(text) {
    const el = document.getElementById('interactHint');
    el.innerText = text;
    el.style.display = 'block';
    clearTimeout(hintTimeout);
    hintTimeout = setTimeout(() => { el.style.display = 'none'; }, 2400);
}

// חנות הסוחר
function openMerchantShop() {
    isShopOpen = true;
    if (document.pointerLockElement) document.exitPointerLock();
    updateMerchantUI();
    document.getElementById('merchantModal').style.display = 'block';
}

function closeMerchantShop() {
    isShopOpen = false;
    document.getElementById('merchantModal').style.display = 'none';
    if (gameRunning && container.requestPointerLock) {
        try { container.requestPointerLock(); } catch (e) {}
    }
}

function updateMerchantUI() {
    document.getElementById('modalWoolText').innerText = wool;
    document.getElementById('modalStoneText').innerText = stone;
    document.getElementById('sellStoneBtn').disabled = stone < 5;

    const swordBtn = document.getElementById('buySwordBtn');
    const swordTitle = document.getElementById('itemSwordTitle');
    if (player.swordLevel === 1) {
        swordTitle.innerText = '⚔️ שדרוג לחרב אבן';
        swordBtn.innerText = '9 🧶';
        swordBtn.disabled = wool < 9;
    } else if (player.swordLevel === 2) {
        swordTitle.innerText = '🗡️ שדרוג לחרב זהב';
        swordBtn.innerText = '16 🧶';
        swordBtn.disabled = wool < 16;
    } else {
        swordTitle.innerText = '🗡️ חרב זהב (מקסימום)';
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
        flashTitle.innerText = '🔦 זרקור ציד (רמה 2)';
        flashBtn.innerText = '14 🧶';
        flashBtn.disabled = wool < 14;
    } else {
        flashTitle.innerText = '🔦 זרקור ציד (מקסימום)';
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
        bootsBtn.innerText = '13 🧶';
        bootsBtn.disabled = wool < 13;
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
        playSound('buy');
        updateMerchantUI();
    }
}

function buyUpgrade(type) {
    if (type === 'sword') {
        if (player.swordLevel === 1 && wool >= 9) {
            wool -= 9; player.swordLevel = 2; player.swordUses = SWORD_MAX_USES; playSound('buy');
        } else if (player.swordLevel === 2 && wool >= 16) {
            wool -= 16; player.swordLevel = 3; player.swordUses = SWORD_MAX_USES; playSound('buy');
        }
    } else if (type === 'flashlight') {
        if (player.flashlightLevel === 0 && wool >= 8) {
            wool -= 8; player.flashlightLevel = 1; playSound('buy');
        } else if (player.flashlightLevel === 1 && wool >= 14) {
            wool -= 14; player.flashlightLevel = 2; playSound('buy');
        }
    } else if (type === 'boots') {
        if (player.bootsLevel === 0 && wool >= 7) {
            wool -= 7; player.bootsLevel = 1; player.speed = 11.2; playSound('buy');
        } else if (player.bootsLevel === 1 && wool >= 13) {
            wool -= 13; player.bootsLevel = 2; player.speed = 13.0; playSound('buy');
        }
    } else if (type === 'potion') {
        if (wool >= 4 && player.hp < player.maxHp) {
            wool -= 4; player.hp = Math.min(player.maxHp, player.hp + 40); playSound('eat');
        }
    }
    updateMerchantUI();
}

function getForwardVector() {
    return new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)).normalize();
}

function craftSword() {
    if (player.swordUses > 0) {
        showHint(`יש לך חרב (${player.swordUses}/${SWORD_MAX_USES})`);
        return;
    }
    if (wood < 10) {
        showHint('צריך 10 🪵 ליצירת חרב!');
        return;
    }
    wood -= 10;
    player.swordUses = SWORD_MAX_USES;
    playSound('build');
    showHint(`⚔️ נוצרה חרב ${getSwordTierName()}! (${SWORD_MAX_USES} שימושים)`);
}

function primaryAction() {
    const sec = getCurrentSectorData();
    const fwd = getForwardVector();

    if (player.swordUses > 0 && player.swingTimer <= 0) {
        let attacked = false;
        player.swingTimer = 0.28;
        playSound('sword');

        for (let i = sec.wolves.length - 1; i >= 0; i--) {
            const w = sec.wolves[i];
            const toW = new THREE.Vector3(w.x - player.x, 0, w.z - player.z);
            const dist = toW.length();
            if (dist < 4.5 && toW.normalize().dot(fwd) > 0.45) {
                attacked = true;
                w.hp -= getSwordDamage();
                w.x += fwd.x * 2.2;
                w.z += fwd.z * 2.2;
                playSound('wolfHit');
                if (w.hp <= 0) {
                    wool += w.isAlpha ? 3 : 1;
                    sectorGroup.remove(w.mesh);
                    sec.wolves.splice(i, 1);
                    showHint(w.isAlpha ? 'אלפא חוסל! +3 🧶' : 'זאב חוסל! +1 🧶');
                }
            }
        }

        for (let i = sec.snakes.length - 1; i >= 0; i--) {
            const sn = sec.snakes[i];
            const toS = new THREE.Vector3(sn.x - player.x, 0, sn.z - player.z);
            const dist = toS.length();
            if (dist < 4.2 && toS.normalize().dot(fwd) > 0.45) {
                attacked = true;
                sn.hp -= getSwordDamage();
                playSound('wolfHit');
                if (sn.hp <= 0) {
                    if (sn.chestRef) {
                        sn.chestRef.guarded = false;
                        sectorGroup.remove(sn.chestRef.mesh);
                        sn.chestRef.mesh = createChestMesh(sn.chestRef.opened, false);
                        sn.chestRef.mesh.position.set(sn.chestRef.x, 0, sn.chestRef.z);
                        sectorGroup.add(sn.chestRef.mesh);
                    }
                    sectorGroup.remove(sn.mesh);
                    sec.snakes.splice(i, 1);
                    showHint('🐍 הנחש חוסל! התיבה פנויה');
                }
            }
        }

        if (attacked) {
            player.swordUses--;
            if (player.swordUses <= 0) {
                playSound('swordBreak');
                showHint('💥 החרב נשברה!');
            }
            return;
        }
    }

    for (let i = sec.trees.length - 1; i >= 0; i--) {
        const t = sec.trees[i];
        const toT = new THREE.Vector3(t.x - player.x, 0, t.z - player.z);
        if (toT.length() < 4.2 && toT.normalize().dot(fwd) > 0.5) {
            t.hp--;
            playSound('chop');
            t.mesh.scale.set(0.92, 1.04, 0.92);
            setTimeout(() => { if (t.mesh) t.mesh.scale.set(1, 1, 1); }, 90);
            if (t.hp <= 0) {
                const gained = 3 + Math.floor(Math.random() * 2);
                wood += gained;
                sectorGroup.remove(t.mesh);
                sec.trees.splice(i, 1);
                showHint(`+${gained} 🪵 עץ`);
            }
            return;
        }
    }

    for (let i = sec.rocks.length - 1; i >= 0; i--) {
        const r = sec.rocks[i];
        const toR = new THREE.Vector3(r.x - player.x, 0, r.z - player.z);
        if (toR.length() < 4.2 && toR.normalize().dot(fwd) > 0.5) {
            r.hp--;
            playSound('mine');
            if (r.hp <= 0) {
                const gained = 2 + Math.floor(Math.random() * 3);
                stone += gained;
                sectorGroup.remove(r.mesh);
                sec.rocks.splice(i, 1);
                showHint(`+${gained} 🪨 אבנים`);
            }
            return;
        }
    }
}

function buildFence(type) {
    const sec = getCurrentSectorData();
    const fwd = getForwardVector();
    const bx = player.x + fwd.x * 2.6;
    const bz = player.z + fwd.z * 2.6;

    if (type === 'wood') {
        if (wood < 3) { showHint('צריך 3 🪵 לגדר עץ'); return; }
        wood -= 3;
        sec.fences.push({ x: bx, z: bz, hp: 5, type: 'wood', rotY: player.yaw });
        playSound('build');
        rebuildSectorVisuals();
        showHint('נבנתה גדר עץ');
    } else {
        if (stone < 3) { showHint('צריך 3 🪨 לגדר אבן'); return; }
        stone -= 3;
        sec.fences.push({ x: bx, z: bz, hp: 14, type: 'stone', rotY: player.yaw });
        playSound('build');
        rebuildSectorVisuals();
        showHint('נבנתה גדר אבן!');
    }
}

function buildTrap() {
    if (stone < 3 || wood < 2) { showHint('צריך 3 🪨 + 2 🪵 למלכודת'); return; }
    stone -= 3; wood -= 2;
    const sec = getCurrentSectorData();
    sec.traps.push({ x: player.x, z: player.z });
    playSound('build');
    rebuildSectorVisuals();
    showHint('הוצבה מלכודת קוצים!');
}

function placeTorch() {
    if (wood < 5) { showHint('צריך 5 🪵 ללפיד'); return; }
    wood -= 5;
    const sec = getCurrentSectorData();
    sec.torches.push({ x: player.x, z: player.z, life: 130 });
    playSound('fire');
    rebuildSectorVisuals();
    showHint('הוצב לפיד 🔥');
}

function interact() {
    const sec = getCurrentSectorData();

    if (currentSector.x === 0 && currentSector.y === 0 && isMerchantHere()) {
        if (Math.hypot(player.x - merchantSpot.x, player.z - merchantSpot.z) < 6.5) {
            openMerchantShop();
            return;
        }
    }

    if (currentSector.x === 0 && currentSector.y === 0) {
        if (Math.hypot(player.x - homeCampfire.x, player.z - homeCampfire.z) < 5.0) {
            if (wood >= 2 && campfireFuel < 100) {
                wood -= 2;
                campfireFuel = Math.min(100, campfireFuel + 38);
                playSound('fire');
                showHint('+38% אש במדורה 🔥');
            } else if (wood < 2) {
                showHint('צריך 2 🪵 להוספת עצים למדורה');
            }
            return;
        }
    }

    for (let b of sec.berryBushes) {
        if (b.hasBerries && Math.hypot(player.x - b.x, player.z - b.z) < 4.0) {
            if (player.hp >= player.maxHp) {
                showHint('החיים שלך מלאים!');
            } else {
                b.hasBerries = false;
                b.regrowTimer = 35;
                b.mesh.userData.berriesGroup.visible = false;
                player.hp = Math.min(player.maxHp, player.hp + 20);
                playSound('eat');
                showHint('+20 ❤️ פירות יער!');
            }
            return;
        }
    }

    for (let c of sec.chests) {
        if (!c.opened && Math.hypot(player.x - c.x, player.z - c.z) < 4.2) {
            if (c.guarded) {
                playSound('snakeHiss');
                showHint('🐍 חסל את הנחש השומר קודם!');
                return;
            }
            c.opened = true;
            playSound('chest');
            rebuildSectorVisuals();

            if (c.lootType === 'armor') {
                player.armorLevel++;
                player.maxHp += 25;
                player.hp = Math.min(player.maxHp, player.hp + 25);
                showHint('🛡️ נמצא שריון עור! (+25 חיים והגנה)');
            } else if (c.lootType === 'swordUpgrade') {
                if (player.swordLevel < 3) {
                    player.swordLevel++;
                    player.swordUses = SWORD_MAX_USES;
                    showHint(`⚔️ נמצא שדרוג חרב (${getSwordTierName()})!`);
                } else {
                    wool += 5;
                    showHint('+5 🧶 צמר משובח!');
                }
            } else {
                wood += 7; stone += 6; wool += 2;
                showHint('+7 🪵 +6 🪨 +2 🧶!');
            }
            return;
        }
    }
}

// הפעלת המשחק בלחיצה על הכפתור הירוק (עובד תמיד, גם בלי Pointer Lock!)
function startGameNow() {
    initAudio();
    gameStarted = true;
    document.getElementById('startOverlay').style.display = 'none';
    if (container.requestPointerLock) {
        try {
            const promise = container.requestPointerLock();
            if (promise && promise.catch) promise.catch(() => {});
        } catch (e) {}
    }
}

const playBtnEl = document.getElementById('playBtn');
if (playBtnEl) {
    playBtnEl.addEventListener('click', startGameNow);
}

document.addEventListener('pointerlockchange', () => {
    isPointerLocked = (document.pointerLockElement === container);
});

// סיבוב מבט עם העכבר (גם ב-Pointer Lock וגם בגרירת עכבר רגילה כגיבוי)
let isMouseDragging = false;
let lastMouseX = 0, lastMouseY = 0;

document.addEventListener('mousedown', e => {
    if (!gameStarted || isShopOpen || !gameRunning) return;
    if (e.target.closest('#merchantModal') || e.target.closest('#muteBtn')) return;

    if (!isPointerLocked && container.requestPointerLock) {
        try {
            const p = container.requestPointerLock();
            if (p && p.catch) p.catch(() => {});
        } catch (err) {}
    }
    isMouseDragging = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    if (e.button === 0) primaryAction();
});

document.addEventListener('mouseup', () => {
    isMouseDragging = false;
});

document.addEventListener('mousemove', e => {
    if (!gameStarted || isShopOpen || !gameRunning) return;
    if (isPointerLocked) {
        player.yaw -= e.movementX * 0.0023;
        player.pitch -= e.movementY * 0.0021;
    } else if (isMouseDragging) {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        player.yaw -= dx * 0.004;
        player.pitch -= dy * 0.0035;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
    }
    player.pitch = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, player.pitch));
});

window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === 'escape' && isShopOpen) {
        closeMerchantShop();
        return;
    }
    if (!gameStarted || isShopOpen || !gameRunning) return;

    if (k === ' ' || e.code === 'Space') { e.preventDefault(); primaryAction(); }
    if (k === 'c' || e.code === 'KeyC') craftSword();
    if (k === 'f' || e.code === 'KeyF') buildFence('wood');
    if (k === 'g' || e.code === 'KeyG') buildFence('stone');
    if (k === 'v' || e.code === 'KeyV') buildTrap();
    if (k === 't' || e.code === 'KeyT') placeTorch();
    if (k === 'e' || e.code === 'KeyE') interact();
});

window.addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function checkSectorTransition() {
    let moved = false;
    if (player.x < -SECTOR_HALF && currentSector.x > MIN_SECTOR) {
        currentSector.x--; player.x = SECTOR_HALF - 2; moved = true;
    } else if (player.x > SECTOR_HALF && currentSector.x < MAX_SECTOR) {
        currentSector.x++; player.x = -SECTOR_HALF + 2; moved = true;
    } else if (player.z < -SECTOR_HALF && currentSector.y > MIN_SECTOR) {
        currentSector.y--; player.z = SECTOR_HALF - 2; moved = true;
    } else if (player.z > SECTOR_HALF && currentSector.y < MAX_SECTOR) {
        currentSector.y++; player.z = -SECTOR_HALF + 2; moved = true;
    }

    if (moved) {
        generateSector(currentSector.x, currentSector.y);
        rebuildSectorVisuals();
        followingSheep.forEach((s, idx) => {
            s.x = player.x + (Math.random() - 0.5) * 3;
            s.z = player.z + (Math.random() - 0.5) * 3 + idx;
        });

        if (currentSector.x === 0 && currentSector.y === 0 && followingSheep.length > 0) {
            const count = followingSheep.length;
            while (followingSheep.length > 0) {
                const rescued = followingSheep.pop();
                rescued.x = (Math.random() - 0.5) * 8;
                rescued.z = (Math.random() - 0.5) * 8;
                rescued.vx = 0; rescued.vz = 0;
                sheep.push(rescued);
                rescuedCount++;
            }
            playSound('baa');
            showHint(`הצלת ${count} כבשים והחזרת לדיר! 🐑`);
        }
    }
}

function startNightEvent() {
    const bannerBox = document.getElementById('nightBannerBox');
    const bTitle = document.getElementById('nightBannerTitle');
    const bSub = document.getElementById('nightBannerSub');

    if (day === 1 || lastNightWasSpecial) {
        nightEvent = 'normal';
        lastNightWasSpecial = false;
        bTitle.innerText = `🌙 לילה ${day} יורד על היער`;
        bTitle.style.color = '#f1c40f';
        bSub.innerText = 'הזאבים יוצאים לצוד – הדלק את הפנס והגן על העדר!';
    } else {
        const events = ['bloodMoon', 'denseFog', 'packHunt'];
        nightEvent = events[Math.floor(Math.random() * events.length)];
        lastNightWasSpecial = true;

        if (nightEvent === 'bloodMoon') {
            playSound('alarm');
            bTitle.innerText = '🩸 ליל ירח דם!';
            bTitle.style.color = '#ff4d4d';
            bSub.innerText = 'הזאבים מהירים ואגרסיביים מתמיד!';
        } else if (nightEvent === 'denseFog') {
            playSound('howl');
            bTitle.innerText = '🌫️ ערפל כבד ביער!';
            bTitle.style.color = '#a3cb38';
            bSub.innerText = 'הראות מוגבלת – הישאר קרוב לאור!';
        } else {
            playSound('alarm');
            bTitle.innerText = '🐺 מתקפת להקה!';
            bTitle.style.color = '#ff9f1a';
            bSub.innerText = 'זאבים רבים תוקפים יחד!';
        }
    }
    bannerBox.style.display = 'block';
    nightBannerTimer = 4.5;
}

function spawnNightWolves() {
    playSound('howl');
    const sec = getCurrentSectorData();
    const dist = Math.hypot(currentSector.x, currentSector.y);
    let count = 2 + Math.floor(day * 0.8) + Math.floor(dist);
    if (nightEvent === 'packHunt') count += 2;
    if (day === 1) count = 2;

    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const wx = Math.cos(ang) * (SECTOR_HALF - 3);
        const wz = Math.sin(ang) * (SECTOR_HALF - 3);
        const isAlpha = (day >= 2 || dist >= 1) && Math.random() < 0.25;
        let spd = isAlpha ? 5.6 : (4.8 + Math.min(1.4, day * 0.15));
        if (nightEvent === 'bloodMoon') spd *= 1.18;

        const w = {
            x: wx, z: wz,
            speed: spd,
            hp: isAlpha ? 3 : 1,
            isAlpha,
            stunTimer: 0,
            mesh: createWolfMesh(isAlpha)
        };
        w.mesh.position.set(wx, 0, wz);
        sectorGroup.add(w.mesh);
        sec.wolves.push(w);
    }
}

function updateGame(dt) {
    if (!gameRunning || isShopOpen) return;

    // גם לפני לחיצה על התחל, נעדכן מצלמה כדי שיראו את היער ברקע
    if (!gameStarted) {
        camera.position.set(player.x, player.y, player.z);
        camera.lookAt(0, 1.5, 0);
        return;
    }

    phaseTimer -= dt;
    if (nightBannerTimer > 0) {
        nightBannerTimer -= dt;
        if (nightBannerTimer <= 0) document.getElementById('nightBannerBox').style.display = 'none';
    }

    campfireFuel = Math.max(0, campfireFuel - (isNight ? 1.5 : 0.6) * dt);
    const sec = getCurrentSectorData();

    if (phaseTimer <= 0) {
        if (!isNight) {
            isNight = true;
            phaseTimer = 35 + Math.min(20, day * 2);
            startNightEvent();
            spawnNightWolves();
        } else {
            isNight = false;
            day++;
            phaseTimer = 32;
            nightEvent = 'normal';
            sec.wolves.forEach(w => sectorGroup.remove(w.mesh));
            sec.wolves = [];
            if (isMerchantHere()) showHint('🛒 הסוחר הנודד הגיע לדיר (0,0)!');
        }
    }

    const targetSky = isNight ? (nightEvent === 'bloodMoon' ? 0x1a0808 : 0x060a12) : 0x87ceeb;
    scene.background.lerp(new THREE.Color(targetSky), 0.05);
    scene.fog.color.copy(scene.background);
    scene.fog.density = isNight ? (nightEvent === 'denseFog' ? 0.055 : 0.036) : 0.013;
    ambientLight.intensity = isNight ? 0.14 : 0.68;
    sunLight.intensity = isNight ? 0.08 : 0.9;

    if (isNight) {
        flashlight.intensity = 2.6 + player.flashlightLevel * 0.8;
        flashlight.distance = 24 + player.flashlightLevel * 8;
        flashlight.angle = Math.PI / (5.5 - player.flashlightLevel * 0.7);
    } else {
        flashlight.intensity = 0;
    }

    if (flameMesh) {
        flameMesh.visible = campfireFuel > 0;
        const sc = 0.4 + (campfireFuel / 100) * 0.9 + Math.sin(frameCount * 0.25) * 0.08;
        flameMesh.scale.set(sc, sc, sc);
        campfireLight.intensity = campfireFuel > 0 ? (0.8 + (campfireFuel / 100) * 2.2) : 0;
    }
    if (merchantMeshGroup) merchantMeshGroup.visible = isMerchantHere();

    handSwordGroup.visible = player.swordUses > 0;
    if (player.swordLevel === 1) bladeMat.color.setHex(0xd2b48c);
    else if (player.swordLevel === 2) bladeMat.color.setHex(0xbdc3c7);
    else bladeMat.color.setHex(0xf1c40f);

    if (player.swingTimer > 0) {
        player.swingTimer -= dt;
        handSwordGroup.rotation.x = 0.25 + Math.sin((0.28 - player.swingTimer) * 14) * 1.1;
    } else {
        handSwordGroup.rotation.x = 0.25;
    }

    // תנועה + סיבוב מצלמה גם עם מקשי Q / Z כגיבוי לעכבר
    if (keys['q']) player.yaw += 2.2 * dt;
    if (keys['z']) player.yaw -= 2.2 * dt;

    if (player.hurtTimer > 0) player.hurtTimer -= dt;
    let moveF = 0, moveR = 0;
    if (keys['w'] || keys['arrowup']) moveF += 1;
    if (keys['s'] || keys['arrowdown']) moveF -= 1;
    if (keys['d'] || keys['arrowright']) moveR += 1;
    if (keys['a'] || keys['arrowleft']) moveR -= 1;

    if (moveF !== 0 || moveR !== 0) {
        const fwd = getForwardVector();
        const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
        const dir = new THREE.Vector3()
            .addScaledVector(fwd, moveF)
            .addScaledVector(right, moveR)
            .normalize();

        player.x += dir.x * player.speed * dt;
        player.z += dir.z * player.speed * dt;
        camera.position.y = player.y + Math.sin(frameCount * 0.22) * 0.06;
    } else {
        camera.position.y = player.y;
    }

    checkSectorTransition();
    if (currentSector.x === MIN_SECTOR) player.x = Math.max(-SECTOR_HALF + 1, player.x);
    if (currentSector.x === MAX_SECTOR) player.x = Math.min(SECTOR_HALF - 1, player.x);
    if (currentSector.y === MIN_SECTOR) player.z = Math.max(-SECTOR_HALF + 1, player.z);
    if (currentSector.y === MAX_SECTOR) player.z = Math.min(SECTOR_HALF - 1, player.z);

    [...sec.trees, ...sec.rocks].forEach(obj => {
        const d = Math.hypot(player.x - obj.x, player.z - obj.z);
        const minD = player.radius + obj.radius;
        if (d < minD && d > 0) {
            const ang = Math.atan2(player.z - obj.z, player.x - obj.x);
            player.x = obj.x + Math.cos(ang) * minD;
            player.z = obj.z + Math.sin(ang) * minD;
        }
    });

    camera.position.x = player.x;
    camera.position.z = player.z;
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

    for (let i = sec.lostSheep.length - 1; i >= 0; i--) {
        const ls = sec.lostSheep[i];
        if (Math.hypot(player.x - ls.x, player.z - ls.z) < 2.8) {
            sec.lostSheep.splice(i, 1);
            sectorGroup.remove(ls.mesh);
            ls.mesh = createSheepMesh(false);
            sheepGroup.add(ls.mesh);
            followingSheep.push(ls);
            playSound('baa');
            showHint('כבשה מצטרפת! הובל לדיר (0,0)');
        }
    }

    sec.berryBushes.forEach(b => {
        if (!b.hasBerries) {
            b.regrowTimer -= dt;
            if (b.regrowTimer <= 0) {
                b.hasBerries = true;
                if (b.mesh) b.mesh.userData.berriesGroup.visible = true;
            }
        }
    });

    sheepGroup.visible = (currentSector.x === 0 && currentSector.y === 0) || followingSheep.length > 0;
    if (currentSector.x === 0 && currentSector.y === 0) {
        sheep.forEach(s => {
            s.mesh.visible = true;
            if (!s.woolReady) {
                s.woolGrowth += dt * 4.5;
                if (s.woolGrowth >= 100) {
                    s.woolGrowth = 100;
                    s.woolReady = true;
                    s.mesh.userData.woolMesh.scale.set(1, 0.85, 1.25);
                }
            }
            if (s.woolReady && Math.hypot(player.x - s.x, player.z - s.z) < 2.3) {
                s.woolReady = false;
                s.woolGrowth = 0;
                s.mesh.userData.woolMesh.scale.set(0.72, 0.65, 0.95);
                wool++;
                playSound('shear');
                showHint('+1 🧶 צמר!');
            }
            if (Math.random() < 0.02) {
                s.vx += (Math.random() - 0.5) * 1.4;
                s.vz += (Math.random() - 0.5) * 1.4;
            }
            if (Math.hypot(s.x, s.z) > 12) {
                const a = Math.atan2(-s.z, -s.x);
                s.vx += Math.cos(a) * 0.3;
                s.vz += Math.sin(a) * 0.3;
            }
            s.vx *= 0.92; s.vz *= 0.92;
            s.x += s.vx * dt; s.z += s.vz * dt;
            s.mesh.position.set(s.x, 0, s.z);
        });
    } else {
        sheep.forEach(s => { s.mesh.visible = false; });
    }

    followingSheep.forEach((fs, idx) => {
        fs.mesh.visible = true;
        const target = idx === 0 ? player : followingSheep[idx - 1];
        const d = Math.hypot(target.x - fs.x, target.z - fs.z);
        if (d > 2.8) {
            const a = Math.atan2(target.z - fs.z, target.x - fs.x);
            fs.x += Math.cos(a) * 8.5 * dt;
            fs.z += Math.sin(a) * 8.5 * dt;
            fs.mesh.rotation.y = -a + Math.PI / 2;
        }
        fs.mesh.position.set(fs.x, 0, fs.z);
    });

    sec.snakes.forEach(sn => {
        sn.phase += dt * 7;
        if (sn.attackCooldown > 0) sn.attackCooldown -= dt;
        const dPlayer = Math.hypot(player.x - sn.x, player.z - sn.z);
        const dChest = Math.hypot(player.x - sn.homeX, player.z - sn.homeZ);

        let tx = sn.homeX + Math.cos(sn.phase * 0.3) * 2.2;
        let tz = sn.homeZ + Math.sin(sn.phase * 0.3) * 2.2;
        if (dChest < 11) { tx = player.x; tz = player.z; }

        const a = Math.atan2(tz - sn.z, tx - sn.x);
        sn.x += Math.cos(a) * (dChest < 11 ? sn.speed : 2.2) * dt;
        sn.z += Math.sin(a) * (dChest < 11 ? sn.speed : 2.2) * dt;
        sn.mesh.position.set(sn.x, 0, sn.z);
        sn.mesh.rotation.y = -a + Math.PI / 2;

        if (dPlayer < 1.6 && sn.attackCooldown <= 0) {
            const dmg = Math.max(8, 14 - player.armorLevel * 3);
            player.hp = Math.max(0, player.hp - dmg);
            sn.attackCooldown = 1.1;
            playSound('snakeHiss');
            showHint(`🐍 הכשת נחש! -${dmg} ❤️`);
            if (player.hp <= 0) endGame('הוכשת למוות על ידי נחש שומר תיבה!');
        }
    });

    if (isNight) {
        const fwd = getForwardVector();
        const stunRange = 16 + player.flashlightLevel * 5;

        for (let i = sec.wolves.length - 1; i >= 0; i--) {
            const w = sec.wolves[i];
            const toW = new THREE.Vector3(w.x - player.x, 0, w.z - player.z);
            const distP = toW.length();
            const dirToW = toW.clone().normalize();

            if (distP < stunRange && dirToW.dot(fwd) > 0.78) {
                w.x += dirToW.x * (w.isAlpha ? 3.2 : 6.0) * dt;
                w.z += dirToW.z * (w.isAlpha ? 3.2 : 6.0) * dt;
                w.mesh.position.set(w.x, 0, w.z);
                continue;
            }

            let tx = player.x, tz = player.z, targetSheepIdx = -1;
            if (currentSector.x === 0 && currentSector.y === 0 && sheep.length > 0) {
                let bestD = Infinity;
                sheep.forEach((s, idx) => {
                    const sd = Math.hypot(s.x - w.x, s.z - w.z);
                    if (sd < bestD) { bestD = sd; tx = s.x; tz = s.z; targetSheepIdx = idx; }
                });
            }

            if (currentSector.x === 0 && currentSector.y === 0 && campfireFuel > 10) {
                const safeR = 4.5 + (campfireFuel / 100) * 6.5;
                if (Math.hypot(w.x, w.z) < safeR) {
                    const outA = Math.atan2(w.z, w.x);
                    w.x += Math.cos(outA) * 6 * dt;
                    w.z += Math.sin(outA) * 6 * dt;
                    w.mesh.position.set(w.x, 0, w.z);
                    continue;
                }
            }

            const moveA = Math.atan2(tz - w.z, tx - w.x);
            w.x += Math.cos(moveA) * w.speed * dt;
            w.z += Math.sin(moveA) * w.speed * dt;
            w.mesh.position.set(w.x, 0, w.z);
            w.mesh.rotation.y = -moveA + Math.PI / 2;

            if (distP < 1.6 && player.hurtTimer <= 0) {
                const dmg = Math.max(6, (w.isAlpha ? 24 : 15) - player.armorLevel * 4);
                player.hp = Math.max(0, player.hp - dmg);
                player.hurtTimer = 0.9;
                playSound('hurt');
                showHint(`🐺 נשיכת זאב! -${dmg} ❤️`);
                if (player.hp <= 0) { endGame('נטרפת על ידי הזאבים ביער!'); return; }
            }

            if (targetSheepIdx !== -1 && Math.hypot(tx - w.x, tz - w.z) < 1.6) {
                playSound('baa');
                const eaten = sheep.splice(targetSheepIdx, 1)[0];
                sheepGroup.remove(eaten.mesh);
                sectorGroup.remove(w.mesh);
                sec.wolves.splice(i, 1);
                if (sheep.length + followingSheep.length === 0) {
                    endGame('כל הכבשים בעדר נטרפו!');
                }
            }
        }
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

    document.getElementById('woodText').innerText = wood;
    document.getElementById('stoneText').innerText = stone;
    document.getElementById('woolText').innerText = wool;
    document.getElementById('fireText').innerText = Math.ceil(campfireFuel) + '%';
    document.getElementById('sheepText').innerText = `${sheep.length} (+${followingSheep.length})`;
    document.getElementById('sectorText').innerText = getSectorName(currentSector.x, currentSector.y);

    const swordEl = document.getElementById('swordText');
    swordEl.innerText = player.swordUses > 0 ? `${getSwordTierName()} (${player.swordUses}/${SWORD_MAX_USES})` : 'אין (C)';

    const armorEl = document.getElementById('armorText');
    armorEl.innerText = player.armorLevel > 0 ? `רמה ${player.armorLevel}` : 'אין';
}

function endGame(reason) {
    gameRunning = false;
    if (document.pointerLockElement) document.exitPointerLock();
    document.getElementById('gameOverTitle').innerText = reason;
    document.getElementById('finalScore').innerText =
        `שרדת ${day - 1} לילות והצלת ${rescuedCount} כבשים אבודות!`;
    document.getElementById('gameOver').style.display = 'block';
}

let lastTime = performance.now();
function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.08, (now - lastTime) / 1000);
    lastTime = now;
    frameCount++;

    updateGame(dt);
    updateHUD();
    renderer.render(scene, camera);
}

buildHomeBase3D();
generateSector(0, 0);
rebuildSectorVisuals();
initHomeSheep();
requestAnimationFrame(animate);