// Configuración básica de la escena 3D
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.015);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 30, 80);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// Controles de órbita para EXPLORAR el universo arrastrando
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxDistance = 150;
controls.minDistance = 20;

// Lista de palabras que orbitarán en el fondo
const keywords = [
    "Mi juanito", "Mi cuchurrumin", "te amo", "solo tu", "Mi bebitofiufiu", "mi mas grande sueño", 
    " mi felicidad", "Mi destino", "Brillas", "perfecto", "Mi bebesaurio", 
    "Mi calma", "xoxolatito", "mi rabanito", "Te extraño", "Rey"
];

const elements = []; // Aquí guardaremos todo lo que se mueve


// --- 1. FONDO DE ESTRELLAS (Para que no se vea vacío) ---
const starsGeometry = new THREE.BufferGeometry();
const starsCount = 1500; // Cantidad de estrellas en el cielo
const starPositions = new Float32Array(starsCount * 3);

for (let i = 0; i < starsCount * 3; i += 3) {
    // Distribuir las estrellas de forma esférica y aleatoria en el fondo
    const radius = Math.random() * 150 + 80;
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    
    starPositions[i] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starPositions[i + 2] = radius * Math.cos(phi);
}

starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.6,
    transparent: true,
    opacity: 0.9
});
const starField = new THREE.Points(starsGeometry, starsMaterial);
scene.add(starField);


// --- 2. CREACIÓN DEL CENTRO (ANILLO TIPO SATURNO) ---
const centerGroup = new THREE.Group();
scene.add(centerGroup);

const coreGeo = new THREE.SphereGeometry(4, 32, 32);
const coreMat = new THREE.MeshBasicMaterial({ color: 0x110000 });
const core = new THREE.Mesh(coreGeo, coreMat);
centerGroup.add(core);

const ringGeo = new THREE.RingGeometry(12, 16, 64);
ringGeo.rotateX(Math.PI / 2); 
const ringMat = new THREE.MeshBasicMaterial({ color: 0xff1100, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
const ring = new THREE.Mesh(ringGeo, ringMat);
centerGroup.add(ring);


// --- 3. CREACIÓN DE PLANETAS Y SUS ÓRBITAS ---
const planetColors = [0x3366ff, 0xff9900, 0x33cc33, 0xcc33ff, 0xffff33];
for (let i = 0; i < 8; i++) {
    const radius = Math.random() * 30 + 20; // Distancia desde el centro

    // --- Dibujar la línea de la Órbita ---
    const orbitGeometry = new THREE.RingGeometry(radius - 0.1, radius + 0.1, 64);
    orbitGeometry.rotateX(Math.PI / 2);
    const orbitMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x555555, 
        side: THREE.DoubleSide, 
        transparent: true, 
        opacity: 0.3 // Línea sutil para que se vea elegante
    });
    const orbitLine = new THREE.Mesh(orbitGeometry, orbitMaterial);
    scene.add(orbitLine);

    // --- Crear el Planeta ---
    const planetGeo = new THREE.SphereGeometry(Math.random() * 1.2 + 0.6, 16, 16);
    const planetMat = new THREE.MeshBasicMaterial({ color: planetColors[i % planetColors.length] });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 0.01 + 0.005);
    
    planet.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    scene.add(planet);
    
    elements.push({ mesh: planet, type: 'planet', radius, angle, speed });
}


// --- 4. CREACIÓN DE TEXTOS EN 3D (Corazón "I Love You") ---
function createTextTexture(text, colorStr) {
    const canvasText = document.createElement('canvas');
    const ctxText = canvasText.getContext('2d');
    canvasText.width = 256;
    canvasText.height = 64;
    
    ctxText.fillStyle = colorStr;
    ctxText.font = 'Bold 28px Arial';
    ctxText.textAlign = 'center';
    ctxText.textBaseline = 'middle';
    ctxText.fillText(text, 128, 32);
    
    const texture = new THREE.CanvasTexture(canvasText);
    return texture;
}

const totalHeartParticles = 90;
for (let i = 0; i < totalHeartParticles; i++) {
    const texture = createTextTexture("I LOVE YOU", "#ff003c");
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(6, 1.5, 1);
    
    const t = (i / totalHeartParticles) * Math.PI * 2;
    const heartX = 16 * Math.pow(Math.sin(t), 3);
    const heartY = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    
    const scaleFactor = 1.3;
    sprite.position.set(heartX * scaleFactor, heartY * scaleFactor, (Math.random() - 0.5) * 3);
    
    centerGroup.add(sprite);
}

// Generar las palabras del espacio exterior
keywords.forEach((word) => {
    const colors = ["#ffffff", "#ff99bb", "#99ccff", "#ffff99", "#ffcc99"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    const texture = createTextTexture(word, randomColor);
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(7, 1.7, 1);
    
    const radius = Math.random() * 45 + 25;
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 0.006 + 0.002);
    const yPos = (Math.random() - 0.5) * 30;
    
    sprite.position.set(Math.cos(angle) * radius, yPos, Math.sin(angle) * radius);
    scene.add(sprite);
    
    elements.push({ mesh: sprite, type: 'word', radius, angle, speed, yPos });
});


// --- ANIMACIÓN CONTINUA ---
function animate() {
    requestAnimationFrame(animate);
    
    // Hacer girar el corazón central y el anillo
    centerGroup.rotation.y += 0.005;
    centerGroup.rotation.x = Math.sin(Date.now() * 0.0005) * 0.1;

    // Pequeño centelleo sutil en las estrellas de fondo
    starField.rotation.y += 0.0002;

    // Mover planetas y palabras flotantes en sus órbitas
    elements.forEach(el => {
        el.angle += el.speed;
        
        if (el.type === 'planet') {
            el.mesh.position.x = Math.cos(el.angle) * el.radius;
            el.mesh.position.z = Math.sin(el.angle) * el.radius;
            el.mesh.rotation.y += 0.02;
        } else if (el.type === 'word') {
            el.mesh.position.x = Math.cos(el.angle) * el.radius;
            el.mesh.position.z = Math.sin(el.angle) * el.radius;
            el.mesh.position.y = el.yPos + Math.sin(Date.now() * 0.001 + el.radius) * 0.5;
        }
    });
    
    controls.update();
    renderer.render(scene, camera);
}

// Ajuste si se cambia el tamaño de la ventana
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();