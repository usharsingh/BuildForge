const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Pixel size for blocks (32px instead of 16px)
const blockSize = 32;
const player = { x: 140, y: 368, width: blockSize , height: blockSize, speed: 1 };
let moveLeft = false, moveRight = false;
let frame = 0;
let gameOver = false;

const collected = { bricks: 0, cement: 0, iron: 0, pipes: 0, wires: 0 };
const materials = [];
const materialTypes = [
  { name: "bricks", src: "assets/brick.png" },
  { name: "cement", src: "assets/cement.png" },
  { name: "iron", src: "assets/iron.png" },
  { name: "pipes", src: "assets/pipes.png" },
  { name: "wires", src: "assets/wires.png" }
];

// Load images
const images = {};
const loadImage = (name, src) => {
  const img = new Image();
  img.src = src;
  images[name] = img;
};
materialTypes.forEach(m => loadImage(m.name, m.src));
const playerImg = new Image();
playerImg.src = "assets/player.png";

// Controls (smooth movement with keydown and keyup)
document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") moveLeft = true;
  if (e.key === "ArrowRight") moveRight = true;
});
document.addEventListener("keyup", e => {
  if (e.key === "ArrowLeft") moveLeft = false;
  if (e.key === "ArrowRight") moveRight = false;
});

// Spawn new materials at random intervals
function spawnMaterial() {
  const type = materialTypes[Math.floor(Math.random() * materialTypes.length)];
  materials.push({
    name: type.name,
    x: Math.floor(Math.random() * (canvas.width / blockSize)) * blockSize,
    y: 0,
    speed: 1 + Math.random() * 0.5 // Adjust falling speed for balance
  });
}

// Update game state (player movement, material updates, etc.)
function update() {
  // Player movement
  if (moveLeft) player.x -= player.speed;
  if (moveRight) player.x += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x)); // Prevent going off screen

  // Spawn new materials every 60 frames (~1 second)
  if (frame % 60 === 0) spawnMaterial();

  // Update falling materials
  materials.forEach(m => m.y += m.speed * 0.2); // Slower falling speed

  // Check for material collection (collision detection)
  for (let i = materials.length - 1; i >= 0; i--) {
    const m = materials[i];
    const caught = (
      m.y + blockSize >= player.y && // Check if material has fallen enough to be caught
      m.x + blockSize > player.x &&   // Check horizontal overlap
      m.x < player.x + player.width   // Check horizontal overlap
    );
    if (caught) {
      collected[m.name]++;
      materials.splice(i, 1); // Remove material after collection
    } else if (m.y > canvas.height) {
      materials.splice(i, 1); // Remove missed materials
    }
  }

  // End the game after 20 seconds (1200 frames)
  if (frame > 6000) {
    gameOver = true;
    drawResult();
  }
}

// Draw the game (player, materials, etc.)
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the canvas

  // Draw player character
  ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);

  // Draw falling materials
  materials.forEach(m => {
    ctx.drawImage(images[m.name], m.x, m.y, blockSize, blockSize);
  });
}

// Draw the result (after game over)
function drawResult() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "16px monospace"; // Increased font size for visibility
  ctx.fillText("BUILDING COMPLETE!", 60, 50);

  let y = 80;
  for (let mat in collected) {
    ctx.fillText(`${mat}: ${collected[mat]}`, 100, y);
    y += 25; // Adjusted spacing
  }

  const score = collected.bricks * 1 + collected.cement * 1.2 +
                collected.iron * 2 + collected.pipes * 1.5 +
                collected.wires * 1;

  let msg = "Weak Hut";
  if (score > 50) msg = "Mega Tower!";
  else if (score > 30) msg = "Decent Building";

  ctx.fillText("Result: " + msg, 60, y + 20);
}

// Main game loop
function gameLoop() {
  if (!gameOver) {
    update();
    draw();
    frame++;
    requestAnimationFrame(gameLoop);
  }
}

// Start the game loop
gameLoop();
