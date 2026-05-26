const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

const keys = {};

window.addEventListener("keydown", (e)=>{
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e)=>{
    keys[e.key.toLowerCase()] = false;
});

let score = 0;
let gameSpeed = 6;
let gameOver = false;

const scoreElement = document.getElementById("score");

/* ======================================================
   APPLICATION STAGE
   ======================================================
   Game logic, object updates, collision detection,
   spawning systems and input handling occur here.
====================================================== */

const player = {
    x:150,
    y:300,
    width:80,
    height:40,
    speed:7
};

const obstacles = [];
const particles = [];
const energyOrbs = [];

function spawnObstacle(){

    const height = Math.random()*200 + 80;

    obstacles.push({
        x:canvas.width + 100,
        y:Math.random()*(canvas.height-height),
        width:60,
        height:height
    });
}

function spawnOrb(){

    energyOrbs.push({
        x:canvas.width + 100,
        y:Math.random()*canvas.height,
        radius:15
    });
}

setInterval(spawnObstacle, 1400);
setInterval(spawnOrb, 2000);

function createParticle(){

    particles.push({
        x:player.x - 20,
        y:player.y,
        radius:Math.random()*4 + 2,
        alpha:1,
        velocityX:Math.random()*-4,
        velocityY:(Math.random()-0.5)*2
    });
}

function updatePlayer(){

    if(keys["w"] || keys["arrowup"]){
        player.y -= player.speed;
    }

    if(keys["s"] || keys["arrowdown"]){
        player.y += player.speed;
    }

    if(keys["a"] || keys["arrowleft"]){
        player.x -= player.speed;
    }

    if(keys["d"] || keys["arrowright"]){
        player.x += player.speed;
    }

    player.x = Math.max(0, Math.min(canvas.width-player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height-player.height, player.y));
}

function updateObstacles(){

    obstacles.forEach((obs, index)=>{

        obs.x -= gameSpeed;

        if(obs.x + obs.width < 0){
            obstacles.splice(index,1);
            score++;
        }

        // COLLISION DETECTION

        if(
            player.x < obs.x + obs.width &&
            player.x + player.width > obs.x &&
            player.y < obs.y + obs.height &&
            player.y + player.height > obs.y
        ){
            gameOver = true;
        }
    });
}

function updateOrbs(){

    energyOrbs.forEach((orb, index)=>{

        orb.x -= gameSpeed;

        const dx = player.x - orb.x;
        const dy = player.y - orb.y;

        const distance = Math.sqrt(dx*dx + dy*dy);

        if(distance < 60){
            energyOrbs.splice(index,1);
            score += 5;
        }
    });
}

function updateParticles(){

    particles.forEach((p,index)=>{

        p.x += p.velocityX;
        p.y += p.velocityY;
        p.alpha -= 0.03;

        if(p.alpha <= 0){
            particles.splice(index,1);
        }
    });
}

/* ======================================================
   GEOMETRY STAGE
   ======================================================
   Coordinate transformations, movement calculations,
   translation and positioning occur here.
====================================================== */

function rotatePoint(x,y,angle){

    return{
        x:x*Math.cos(angle)-y*Math.sin(angle),
        y:x*Math.sin(angle)+y*Math.cos(angle)
    };
}

/* ======================================================
   RASTERIZATION STAGE
   ======================================================
   Canvas drawing operations convert geometry into pixels.
====================================================== */

function drawBackground(){

    const gradient = ctx.createLinearGradient(0,0,0,canvas.height);

    gradient.addColorStop(0,"#020617");
    gradient.addColorStop(1,"#0f172a");

    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    // GRID

    ctx.strokeStyle = "rgba(0,255,255,0.08)";

    for(let x=0; x<canvas.width; x+=50){

        ctx.beginPath();
        ctx.moveTo(x,0);
        ctx.lineTo(x,canvas.height);
        ctx.stroke();
    }

    for(let y=0; y<canvas.height; y+=50){

        ctx.beginPath();
        ctx.moveTo(0,y);
        ctx.lineTo(canvas.width,y);
        ctx.stroke();
    }
}

function drawPlayer(){

    ctx.save();

    ctx.translate(player.x + player.width/2, player.y + player.height/2);

    const angle = Math.sin(Date.now()*0.01)*0.1;

    ctx.rotate(angle);

    // BODY

    ctx.fillStyle = "#00ffff";

    ctx.beginPath();

    ctx.roundRect(
        -player.width/2,
        -player.height/2,
        player.width,
        player.height,
        10
    );

    ctx.fill();

    // WINGS

    ctx.fillStyle = "#38bdf8";

    ctx.fillRect(-60,-6,30,12);
    ctx.fillRect(30,-6,30,12);

    // GLOW

    ctx.beginPath();
    ctx.arc(0,0,10,0,Math.PI*2);

    ctx.fillStyle = "white";
    ctx.shadowColor = "cyan";
    ctx.shadowBlur = 20;
    ctx.fill();

    ctx.restore();
}

function drawObstacles(){

    obstacles.forEach((obs)=>{

        const gradient = ctx.createLinearGradient(
            obs.x,
            obs.y,
            obs.x + obs.width,
            obs.y + obs.height
        );

        gradient.addColorStop(0,"#7c3aed");
        gradient.addColorStop(1,"#ec4899");

        ctx.fillStyle = gradient;

        ctx.fillRect(
            obs.x,
            obs.y,
            obs.width,
            obs.height
        );
    });
}

function drawOrbs(){

    energyOrbs.forEach((orb)=>{

        ctx.beginPath();

        ctx.arc(
            orb.x,
            orb.y,
            orb.radius,
            0,
            Math.PI*2
        );

        ctx.fillStyle = "#22c55e";

        ctx.shadowColor = "#22c55e";
        ctx.shadowBlur = 20;

        ctx.fill();
    });
}

function drawParticles(){

    particles.forEach((p)=>{

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.radius,
            0,
            Math.PI*2
        );

        ctx.fillStyle = `rgba(0,255,255,${p.alpha})`;

        ctx.fill();
    });
}

function drawGameOver(){

    ctx.fillStyle = "white";
    ctx.font = "60px Arial";
    ctx.fillText(
        "GAME OVER",
        canvas.width/2 - 180,
        canvas.height/2
    );

    ctx.font = "30px Arial";
    ctx.fillText(
        "Refresh To Restart",
        canvas.width/2 - 140,
        canvas.height/2 + 50
    );
}

function animate(){

    if(gameOver){

        drawGameOver();
        return;
    }

    requestAnimationFrame(animate);

    drawBackground();

    updatePlayer();
    updateObstacles();
    updateOrbs();
    updateParticles();

    createParticle();

    drawParticles();
    drawOrbs();
    drawObstacles();
    drawPlayer();

    scoreElement.textContent = `Score: ${score}`;

    gameSpeed += 0.0008;
}

animate();