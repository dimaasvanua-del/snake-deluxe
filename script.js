/* ==========================================
   SNAKE DELUXE 2.0 — ULTIMATE EDITION
   Полная замена script.js
   Сохранены: магазин, карты, бонусы, задания,
   достижения, рекорды, ежедневная награда,
   звук, музыка, пауза, мобильное управление.
   Добавлены: босс, 2 игрока, новые бонусы,
   редкие скины, серия ежедневных наград.
========================================== */
"use strict";

const $ = id => document.getElementById(id);
const canvas = $("board");
if (!canvas) throw new Error("Не найден canvas #board");
const ctx = canvas.getContext("2d", { alpha: false });

const CELL = 20, TOTAL = 20, BOARD_SIZE = CELL * TOTAL;
const SAVE_KEY = "snakeDeluxeSave";
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const randomInt = max => Math.floor(Math.random() * max);
const todayString = () => new Date().toDateString();

const skins = [
  { id:"classic", name:"Классика", color:"#55ff88", price:0 },
  { id:"ice", name:"Лёд", color:"#55ddff", price:50 },
  { id:"fire", name:"Огонь", color:"#ff6738", price:100 },
  { id:"neon", name:"Неон", color:"#df55ff", price:150 },
  { id:"gold", name:"Золото", color:"#ffd447", price:200 },
  { id:"pink", name:"Розовый", color:"#ff72bd", price:250 },
  { id:"shadow", name:"Тень", color:"#9999bb", price:300 },
  { id:"rainbow", name:"Радуга", color:"#55ff88", price:400 },
  { id:"toxic", name:"Токсик", color:"#b6ff27", price:500 },
  { id:"ocean", name:"Океан", color:"#258cff", price:600 },
  { id:"crystal", name:"Кристалл", color:"#c5baff", price:750 },
  { id:"lava", name:"Лава", color:"#ff3b21", price:900 },
  { id:"galaxy", name:"🌌 Галактика", color:"#9b65ff", price:1200 },
  { id:"ghost", name:"👻 Призрак", color:"#d8eaff", price:1400 },
  { id:"dragon", name:"🐉 Дракон", color:"#ff3434", price:1700 },
  { id:"glitch", name:"⚡ Глитч", color:"#00fff0", price:2000 },
  { id:"legend", name:"👑 Легенда", color:"#ffd700", price:2500 }
];

const maps = [
  { id:"forest", name:"Лес", color:"#142d25", price:0 },
  { id:"desert", name:"Пустыня", color:"#594329", price:100 },
  { id:"space", name:"Космос", color:"#11152f", price:150 },
  { id:"neon", name:"Неон", color:"#19132c", price:200 },
  { id:"ocean", name:"Океан", color:"#102b43", price:300 },
  { id:"lava", name:"Лава", color:"#351716", price:400 },
  { id:"ice", name:"Ледяной мир", color:"#19364b", price:500 },
  { id:"night", name:"Ночь", color:"#101522", price:600 }
];

const missions = [
  { text:"Съешь 5 яблок", target:5, key:"food" },
  { text:"Набери 50 очков за игру", target:50, key:"score" },
  { text:"Сыграй 3 игры", target:3, key:"games" }
];

const achievements = [
  { id:"first", name:"Первая игра", check:() => data.gamesPlayed >= 1 },
  { id:"score100", name:"100 очков", check:() => data.record >= 100 },
  { id:"food20", name:"Любитель еды", check:() => data.foodCount >= 20 },
  { id:"games10", name:"Опытный игрок", check:() => data.gamesPlayed >= 10 },
  { id:"coins500", name:"Богач", check:() => data.coins >= 500 },
  { id:"diamond", name:"Охотник за алмазами", check:() => data.diamonds >= 5 },
  { id:"level5", name:"Мастер уровней", check:() => data.level >= 5 },
  { id:"boss", name:"Победитель босса", check:() => data.bossWins >= 1 },
  { id:"versus", name:"Победа над ИИ", check:() => data.versusWins >= 1 },
  { id:"streak7", name:"Неделя в игре", check:() => data.dailyStreak >= 7 }
];

const rainbowColors = ["#ff4c70","#ffae42","#faff55","#54ff83","#55cfff","#c66bff"];

function getDefaultData() {
  return {
    coins:0, record:0, totalScore:0, foodCount:0, gamesPlayed:0,
    ownedSkins:["classic"], ownedMaps:["forest"],
    selectedSkin:"classic", selectedMap:"forest",
    leaderboard:[], dailyDate:"", dailyStreak:0,
    missionsDone:[], achievements:[], xp:0, level:1,
    diamonds:0, survivalBest:0, versusWins:0, bossWins:0
  };
}

function loadData() {
  const defaults = getDefaultData();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return defaults;
    const result = { ...defaults, ...saved };
    ["coins","record","totalScore","foodCount","gamesPlayed","xp","level",
     "diamonds","survivalBest","versusWins","bossWins","dailyStreak"].forEach(k => {
      const n = Number(result[k]);
      result[k] = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : defaults[k];
    });
    ["ownedSkins","ownedMaps","leaderboard","missionsDone","achievements"].forEach(k => {
      if (!Array.isArray(result[k])) result[k] = defaults[k].slice();
    });
    result.ownedSkins = [...new Set(result.ownedSkins.filter(id => skins.some(s => s.id === id)))];
    result.ownedMaps = [...new Set(result.ownedMaps.filter(id => maps.some(m => m.id === id)))];
    result.ownedSkins.push("classic");
    result.ownedMaps.push("forest");
    result.leaderboard = result.leaderboard.map(Number).filter(Number.isFinite)
      .map(n => Math.max(0, Math.floor(n))).sort((a,b) => b-a).slice(0,10);
    result.missionsDone = result.missionsDone.filter(Number.isInteger);
    result.achievements = result.achievements.filter(id => achievements.some(a => a.id === id));
    if (!skins.some(s => s.id === result.selectedSkin) || !result.ownedSkins.includes(result.selectedSkin)) result.selectedSkin = "classic";
    if (!maps.some(m => m.id === result.selectedMap) || !result.ownedMaps.includes(result.selectedMap)) result.selectedMap = "forest";
    return result;
  } catch (e) {
    console.warn("Ошибка загрузки сохранения:", e);
    return defaults;
  }
}

let data = loadData();
function saveData() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); }
  catch (e) { console.warn("Не удалось сохранить игру:", e); }
  updateStats();
}
function updateStats() {
  const values = {
    record:data.record, coins:data.coins, gameRecord:data.record,
    gameCoins:data.coins, totalScore:data.totalScore,
    foodCount:data.foodCount, gamesPlayed:data.gamesPlayed,
    bestScore:data.record
  };
  Object.keys(values).forEach(id => { if ($(id)) $(id).textContent = values[id]; });
  if ($("profileLevel")) $("profileLevel").textContent = data.level;
  if ($("profileXP")) $("profileXP").textContent = data.xp;
  if ($("profileDiamonds")) $("profileDiamonds").textContent = data.diamonds;
}

/* Интерфейс дополнительных режимов и профиля */
const extraStyle = document.createElement("style");
extraStyle.textContent = `
.snake-extra{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}
.snake-extra button{border:1px solid #ffffff35;border-radius:12px;padding:10px 13px;background:#202b35;color:white;font-weight:bold}
.snake-extra button.active{background:#237b50;border-color:#55ff88}
.snake-info{color:white;text-align:center;font-size:13px;margin:7px 0}
.snake-profile{padding:12px;margin:10px 0;border-radius:12px;background:#172b26;color:white;text-align:center}
#player2Controls{display:none;max-width:300px;margin:10px auto}
#player2Controls button{min-width:52px;min-height:42px;touch-action:none}
`;
document.head.appendChild(extraStyle);

const modeBox = document.createElement("div");
modeBox.className = "snake-extra";
modeBox.id = "snakeModes";
const modes = [
  ["classic","🐍 Классика"],["levels","⭐ Уровни"],
  ["survival","⏱ Выживание"],["versus","🤖 Против ИИ"],
  ["boss","👹 Босс"],["twoPlayer","👥 2 игрока"]
];
let gameMode = "classic";
modes.forEach(([id,label]) => {
  const b = document.createElement("button");
  b.textContent = label;
  b.dataset.mode = id;
  b.addEventListener("click", () => {
    gameMode = id;
    modeBox.querySelectorAll("button").forEach(x => x.classList.toggle("active", x.dataset.mode === id));
  });
  modeBox.appendChild(b);
});
modeBox.firstChild.classList.add("active");
$("mainMenu").appendChild(modeBox);

const profile = document.createElement("div");
profile.className = "snake-profile";
profile.innerHTML = `🏅 Уровень профиля: <b id="profileLevel">1</b><br>⭐ Опыт: <b id="profileXP">0</b>　💎 Алмазы: <b id="profileDiamonds">0</b>`;
$("mainMenu").appendChild(profile);

const gameInfo = document.createElement("div");
gameInfo.className = "snake-info";
gameInfo.id = "extraGameInfo";
$("gameScreen").appendChild(gameInfo);

const player2Controls = document.createElement("div");
player2Controls.id = "player2Controls";
player2Controls.className = "snake-extra";
player2Controls.innerHTML = `<div style="width:100%;text-align:center;color:#55ddff">УПРАВЛЕНИЕ ИГРОКА 2</div>
<button data-p2="up">⬆️</button><button data-p2="left">⬅️</button>
<button data-p2="down">⬇️</button><button data-p2="right">➡️</button>`;
$("gameScreen").appendChild(player2Controls);

/* Графический кэш */
const backgroundCanvas = document.createElement("canvas");
backgroundCanvas.width = BOARD_SIZE;
backgroundCanvas.height = BOARD_SIZE;
const backgroundCtx = backgroundCanvas.getContext("2d", { alpha:false });
let cachedMap = null, cachedSkin = null, cachedSkinColors = [];
function updateSkinCache() {
  if (cachedSkin === data.selectedSkin) return;
  cachedSkin = data.selectedSkin;
  const s = skins.find(x => x.id === cachedSkin);
  cachedSkinColors = cachedSkin === "rainbow" ? rainbowColors : [s ? s.color : "#55ff88"];
}
function getSkinColor(i) { return cachedSkinColors[i % cachedSkinColors.length] || "#55ff88"; }
function buildBackground() {
  if (cachedMap === data.selectedMap) return;
  cachedMap = data.selectedMap;
  const m = maps.find(x => x.id === cachedMap);
  backgroundCtx.fillStyle = m ? m.color : "#142d25";
  backgroundCtx.fillRect(0,0,BOARD_SIZE,BOARD_SIZE);
  if (cachedMap === "space" || cachedMap === "night") {
    backgroundCtx.fillStyle = "#ffffff80";
    for (let i=0;i<55;i++) {
      backgroundCtx.beginPath();
      backgroundCtx.arc((i*73)%BOARD_SIZE,(i*137)%BOARD_SIZE,i%4===0?1.7:1,0,Math.PI*2);
      backgroundCtx.fill();
    }
  }
  if (cachedMap === "desert" || cachedMap === "lava") {
    backgroundCtx.fillStyle = "#ffffff0b";
    for (let i=0;i<25;i++) {
      backgroundCtx.beginPath();
      backgroundCtx.arc((i*61)%BOARD_SIZE,(i*97)%BOARD_SIZE,3+i%8,0,Math.PI*2);
      backgroundCtx.fill();
    }
  }
  if (cachedMap === "ocean") {
    backgroundCtx.strokeStyle = "#68cfff18";
    for (let i=0;i<10;i++) {
      backgroundCtx.beginPath();
      backgroundCtx.arc((i*91)%BOARD_SIZE,(i*57)%BOARD_SIZE,20+i*3,0,Math.PI*2);
      backgroundCtx.stroke();
    }
  }
  backgroundCtx.strokeStyle = "#ffffff0b";
  backgroundCtx.lineWidth = 1;
  backgroundCtx.beginPath();
  for (let i=0;i<=TOTAL;i++) {
    const p=i*CELL;
    backgroundCtx.moveTo(p,0); backgroundCtx.lineTo(p,BOARD_SIZE);
    backgroundCtx.moveTo(0,p); backgroundCtx.lineTo(BOARD_SIZE,p);
  }
  backgroundCtx.stroke();
}

/* Эффекты */
let particles=[], floatingTexts=[], screenShake=0, animationTime=0;
let previousSnake=[];
function addParticles(x,y,color,amount=12) {
  for(let i=0;i<amount;i++) {
    const a=Math.random()*Math.PI*2, v=35+Math.random()*100;
    particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45+Math.random()*.4,maxLife:.85,size:2+Math.random()*4,color});
  }
  if(particles.length>180) particles.splice(0,particles.length-180);
}
function addFloatingText(x,y,text,color="#fff") {
  floatingTexts.push({x,y,text,color,life:.9});
  if(floatingTexts.length>20) floatingTexts.shift();
}
function updateEffects(delta) {
  const s=Math.min(delta/1000,.05);
  particles.forEach(p=>{p.x+=p.vx*s;p.y+=p.vy*s;p.vx*=.97;p.vy*=.97;p.life-=s;});
  particles=particles.filter(p=>p.life>0);
  floatingTexts.forEach(t=>{t.y-=25*s;t.life-=s;});
  floatingTexts=floatingTexts.filter(t=>t.life>0);
  screenShake=Math.max(0,screenShake-s*22);
}
function effectAtCell(p,color,amount=12) {
  if(p) addParticles(p.x*CELL+10,p.y*CELL+10,color,amount);
}

/* Экраны */
const panels=["shop","maps","bonuses","missions","achievements","leaderboard","dailyReward","settings"];
let returnToGame=false,panelWasRunning=false;
function hideAllScreens() {
  $("mainMenu").classList.add("hidden");
  $("gameScreen").classList.add("hidden");
  panels.forEach(id=>{if($(id)) $(id).classList.add("hidden");});
}
function showMenu() {
  stopGame(); stopMusic(); hideAllScreens();
  $("mainMenu").classList.remove("hidden");
  $("message").classList.add("hidden");
  $("pauseScreen").classList.add("hidden");
  player2Controls.style.display="none";
  updateStats();
}
function showGame() { hideAllScreens(); $("gameScreen").classList.remove("hidden"); updateStats(); }
function openPanel(id) {
  if(!$(id)) return;
  returnToGame=!$("gameScreen").classList.contains("hidden");
  panelWasRunning=returnToGame&&running&&!paused;
  if(panelWasRunning) paused=true;
  hideAllScreens(); $(id).classList.remove("hidden");
  if(id==="shop") renderShop();
  if(id==="maps") renderMaps();
  if(id==="missions") renderMissions();
  if(id==="achievements") renderAchievements();
  if(id==="leaderboard") renderLeaderboard();
  if(id==="dailyReward") updateDaily();
}
function closePanel(id) {
  if($(id)) $(id).classList.add("hidden");
  if(returnToGame) {
    $("gameScreen").classList.remove("hidden");
    if(panelWasRunning) {
      paused=false; lastTime=0; accumulator=0;
      if(animationId===null) animationId=requestAnimationFrame(gameLoop);
    }
  } else $("mainMenu").classList.remove("hidden");
  panelWasRunning=false;
}
[
  ["shopButton","shop"],["mapButton","maps"],["bonusMenuButton","bonuses"],
  ["missionMenuButton","missions"],["achievementMenuButton","achievements"],
  ["leaderboardMenuButton","leaderboard"],["dailyMenuButton","dailyReward"],
  ["settingsMenuButton","settings"],["gameShopButton","shop"]
].forEach(([button,panel])=>{if($(button)) $(button).onclick=()=>openPanel(panel);});
["gameMenuButton","pauseMenuButton","backToMenuButton"].forEach(id=>{if($(id)) $(id).onclick=showMenu;});
[
  ["closeShop","shop"],["closeMaps","maps"],["closeBonuses","bonuses"],
  ["closeMissions","missions"],["closeAchievements","achievements"],
  ["closeLeaderboard","leaderboard"],["closeDaily","dailyReward"],["closeSettings","settings"]
].forEach(([button,panel])=>{if($(button)) $(button).onclick=()=>closePanel(panel);});

/* Магазин */
function renderShop() {
  const c=$("skins"); if(!c) return; c.innerHTML="";
  skins.forEach(s=>{
    const owned=data.ownedSkins.includes(s.id), selected=data.selectedSkin===s.id;
    const card=document.createElement("div"); card.className="skin"+(selected?" selected":"");
    const preview=document.createElement("div"); preview.className="skin-preview";
    preview.style.background=s.id==="rainbow"?"linear-gradient(45deg,red,orange,yellow,green,blue,violet)":s.color;
    const name=document.createElement("div"); name.className="skin-name"; name.textContent=s.name;
    const b=document.createElement("button");
    if(selected){b.textContent="Выбрано";b.disabled=true;}
    else if(owned){b.textContent="Выбрать";b.onclick=()=>{data.selectedSkin=s.id;cachedSkin=null;saveData();renderShop();draw();};}
    else {b.textContent="🪙 "+s.price;b.onclick=()=>{
      if(data.coins<s.price){alert("Недостаточно монет!");return;}
      data.coins-=s.price;data.ownedSkins.push(s.id);data.selectedSkin=s.id;
      cachedSkin=null;saveData();renderShop();draw();
    };}
    card.append(preview,name,b);c.appendChild(card);
  });
}
function renderMaps() {
  const c=$("mapList"); if(!c)return;c.innerHTML="";
  maps.forEach(m=>{
    const owned=data.ownedMaps.includes(m.id),selected=data.selectedMap===m.id;
    const card=document.createElement("div");card.className="map-card"+(selected?" selected":"");
    const preview=document.createElement("div");preview.className="skin-preview";preview.style.background=m.color;
    const name=document.createElement("div");name.className="skin-name";name.textContent=m.name;
    const b=document.createElement("button");
    if(selected){b.textContent="Выбрана";b.disabled=true;}
    else if(owned){b.textContent="Выбрать";b.onclick=()=>{data.selectedMap=m.id;cachedMap=null;saveData();renderMaps();draw();};}
    else {b.textContent="🪙 "+m.price;b.onclick=()=>{
      if(data.coins<m.price){alert("Недостаточно монет!");return;}
      data.coins-=m.price;data.ownedMaps.push(m.id);data.selectedMap=m.id;
      cachedMap=null;saveData();renderMaps();draw();
    };}
    card.append(preview,name,b);c.appendChild(card);
  });
}

/* Игровое состояние */
let snake=[],direction={x:1,y:0},nextDirection={x:1,y:0};
let snake2=[],direction2={x:-1,y:0},nextDirection2={x:-1,y:0};
let food=null,food2=null,obstacles=[],trail=[],enemy=[],enemyDirection={x:-1,y:0};
let score=0,score2=0,running=false,paused=false,gameOver=false;
let animationId=null,lastTime=0,accumulator=0,speed=140;
let bonus=null,bonusUntil=0,bonusTicks=0,shieldActive=false,doubleActive=false;
let survivalStart=0,survivalTime=0,levelFood=0,currentLevel=1;
let boss=null,bossHealth=10,bossMaxHealth=10,bossFrozenUntil=0;
function getSpeed() {
  const select=$("difficultySelect");
  const d=select?select.value:"normal";
  if(d==="easy")return 175;if(d==="hard")return 95;return 140;
}
function updateSpeed() {
  speed=Math.max(65,getSpeed()-Math.floor(score/100)*5);
  if(bonus==="slow")speed=220;
  if(bonus==="speed")speed=65;
}
function createObstacles() {
  const amount=gameMode==="levels"?Math.min(4+currentLevel*2,24):8;
  for(let i=0;i<amount;i++) {
    let p,valid=false,tries=0;
    while(!valid&&tries<100) {
      p={x:randomInt(TOTAL),y:randomInt(TOTAL)};
      valid=!snake.some(s=>s.x===p.x&&s.y===p.y)&&
        !(p.x>=7&&p.x<=10&&p.y>=8&&p.y<=12)&&
        !obstacles.some(o=>o.x===p.x&&o.y===p.y)&&
        !enemy.some(e=>e.x===p.x&&e.y===p.y);
      tries++;
    }
    if(valid)obstacles.push(p);
  }
}
function createFood() {
  const occupied=new Set();
  snake.forEach(p=>occupied.add(p.x+","+p.y));
  snake2.forEach(p=>occupied.add(p.x+","+p.y));
  obstacles.forEach(p=>occupied.add(p.x+","+p.y));
  enemy.forEach(p=>occupied.add(p.x+","+p.y));
  if(boss) for(let y=boss.y;y<boss.y+3;y++)for(let x=boss.x;x<boss.x+3;x++)occupied.add(x+","+y);
  const free=[];
  for(let y=0;y<TOTAL;y++)for(let x=0;x<TOTAL;x++)if(!occupied.has(x+","+y))free.push({x,y});
  if(!free.length){food=null;return false;}
  const p=free[randomInt(free.length)],r=Math.random();
  food={...p,type:r<.12?"gold":r<.2?"diamond":"normal"};
  return true;
}
function createPlayer2Food() {
  const free=[];
  for(let y=0;y<TOTAL;y++)for(let x=0;x<TOTAL;x++) {
    if(!snake.some(p=>p.x===x&&p.y===y)&&!snake2.some(p=>p.x===x&&p.y===y)&&
       !obstacles.some(p=>p.x===x&&p.y===y))free.push({x,y});
  }
  food2=free.length?free[randomInt(free.length)]:null;
}
function createBoss() {
  boss={x:14,y:5,moveTimer:0};
  bossHealth=10;bossMaxHealth=10;
}
function startGame() {
  stopGame();
  snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10}];
  previousSnake=snake.map(p=>({...p}));
  direction={x:1,y:0};nextDirection={x:1,y:0};
  snake2=[];food2=null;score2=0;
  score=0;speed=getSpeed();bonus=null;bonusUntil=0;bonusTicks=0;
  shieldActive=false;doubleActive=false;
  obstacles=[];trail=[];enemy=[];particles=[];floatingTexts=[];screenShake=0;
  enemyDirection={x:-1,y:0};survivalStart=Date.now();survivalTime=0;
  levelFood=0;currentLevel=1;boss=null;
  if(gameMode==="versus")enemy=[{x:15,y:10},{x:16,y:10},{x:17,y:10}];
  if(gameMode==="twoPlayer") {
    snake2=[{x:15,y:10},{x:16,y:10},{x:17,y:10}];
    direction2={x:-1,y:0};nextDirection2={x:-1,y:0};
  }
  if(gameMode==="levels")currentLevel=Math.max(1,Math.min(10,data.level));
  createObstacles();
  if(gameMode==="boss")createBoss();
  if(!createFood()){alert("Не удалось подготовить игровое поле.");return;}
  if(gameMode==="twoPlayer")createPlayer2Food();
  $("score").textContent="0";
  $("message").classList.add("hidden");$("pauseScreen").classList.add("hidden");
  gameOver=false;paused=false;running=true;
  data.gamesPlayed++;checkMissions();checkAchievements();saveData();
  showGame();
  player2Controls.style.display=gameMode==="twoPlayer"?"flex":"none";
  updateSkinCache();buildBackground();draw();updateExtraInfo();
  lastTime=0;accumulator=0;
  animationId=requestAnimationFrame(gameLoop);
  if($("musicToggle")&&$("musicToggle").checked)startMusic();
}
if($("start"))$("start").onclick=startGame;
if($("restartButton"))$("restartButton").onclick=startGame;
function stopGame() {
  running=false;
  if(animationId!==null){cancelAnimationFrame(animationId);animationId=null;}
}
function pauseGame() {
  if(!running||gameOver||paused)return;
  paused=true;$("pauseScreen").classList.remove("hidden");
}
function resumeGame() {
  if(!running||gameOver||!paused)return;
  paused=false;$("pauseScreen").classList.add("hidden");lastTime=0;accumulator=0;
  if(animationId===null)animationId=requestAnimationFrame(gameLoop);
}
if($("pauseButton"))$("pauseButton").onclick=()=>paused?resumeGame():pauseGame();
if($("resume"))$("resume").onclick=resumeGame;

/* Игровой цикл */
function gameLoop(time) {
  animationId=null;
  if(!running||paused||gameOver)return;
  if(!lastTime)lastTime=time;
  const delta=Math.min(time-lastTime,50);lastTime=time;accumulator+=delta;animationTime=time;
  updateEffects(delta);
  while(accumulator>=speed) {
    updateGame(delta);accumulator-=speed;
    if(!running||paused||gameOver)return;
  }
  draw();updateExtraInfo();
  animationId=requestAnimationFrame(gameLoop);
}
function updateExtraInfo() {
  if(!gameInfo)return;
  if(gameMode==="survival")gameInfo.textContent="⏱ Выживание: "+Math.floor((Date.now()-survivalStart)/1000)+" сек.";
  else if(gameMode==="levels")gameInfo.textContent="⭐ Уровень "+currentLevel+" · Еда: "+levelFood+"/5";
  else if(gameMode==="versus")gameInfo.textContent="🤖 Соревнование с компьютером";
  else if(gameMode==="boss")gameInfo.textContent="👹 Босс: "+bossHealth+"/"+bossMaxHealth+" здоровья";
  else if(gameMode==="twoPlayer")gameInfo.textContent="👥 Игрок 1: "+score+" · Игрок 2: "+score2;
  else gameInfo.textContent="🐍 Классический режим";
}

/* Движение и столкновения */
function updateGame(delta) {
  previousSnake=snake.map(p=>({...p}));
  direction={...nextDirection};
  const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
  const eating=food&&head.x===food.x&&head.y===food.y;
  const bodyLength=eating?snake.length:snake.length-1;
  const hitBody=snake.slice(0,bodyLength).some(p=>p.x===head.x&&p.y===head.y);
  const hitWall=head.x<0||head.y<0||head.x>=TOTAL||head.y>=TOTAL;
  const hitObstacle=obstacles.some(p=>p.x===head.x&&p.y===head.y);
  const hitEnemy=gameMode==="versus"&&enemy.some(p=>p.x===head.x&&p.y===head.y);
  if(hitWall||hitBody||hitObstacle||hitEnemy) {
    effectAtCell(head,"#ff5555",24);screenShake=8;endGame();return;
  }
  if(gameMode==="boss"&&boss&&head.x>=boss.x&&head.x<boss.x+3&&head.y>=boss.y&&head.y<boss.y+3) {
    effectAtCell(head,"#ff5555",24);screenShake=8;endGame();return;
  }
  trail.push({x:snake[0].x,y:snake[0].y,life:8});
  if(trail.length>35)trail.shift();
  trail.forEach(p=>p.life--);trail=trail.filter(p=>p.life>0);
  snake.unshift(head);
  if(eating)collectFood();else snake.pop();
  if(!running||gameOver)return;
  if(gameMode==="versus")updateEnemy();
  if(gameMode==="twoPlayer")movePlayer2();
  if(gameMode==="boss")updateBoss(delta);
  if(bonus&&Date.now()>=bonusUntil) {
    bonus=null;doubleActive=false;updateSpeed();
    addFloatingText(200,185,"БОНУС ЗАВЕРШЁН","#fff");
  }
  if(bonus==="magnet"&&food&&++bonusTicks%2===0)moveFoodTowardSnake();
  $("level").textContent=Math.floor(score/100)+1;
  $("gameRecord").textContent=data.record;
  $("gameCoins").textContent=data.coins;
}
function collectFood() {
  if(!food)return;
  const got={...food};
  const color=got.type==="gold"?"#ffd447":got.type==="diamond"?"#55ddff":"#ff514f";
  effectAtCell(got,color,18);
  let points=got.type==="gold"?30:got.type==="diamond"?50:10;
  if(doubleActive)points*=2;
  if(got.type==="gold"){data.coins+=10;addFloatingText(got.x*CELL+10,got.y*CELL,"+30 очков +10 монет","#ffd447");}
  else if(got.type==="diamond"){data.diamonds++;data.coins+=15;addFloatingText(got.x*CELL+10,got.y*CELL,"+50 очков 💎","#55ddff");}
  else {data.coins+=2;addFloatingText(got.x*CELL+10,got.y*CELL,"+"+points,"#a1ffb8");}
  score+=points;data.foodCount++;data.totalScore+=points;data.xp+=points;
  $("score").textContent=score;
  if(score>data.record)data.record=score;
  if(gameMode==="levels") {
    levelFood++;
    if(levelFood>=5) {
      levelFood=0;currentLevel++;data.coins+=30;data.xp+=50;
      obstacles=[];createObstacles();
      addFloatingText(200,180,"УРОВЕНЬ ПРОЙДЕН! +30 🪙","#ffd447");playSound(850);
    }
  }
  if(gameMode==="survival")survivalTime=Math.floor((Date.now()-survivalStart)/1000);
  updateProfileLevel();updateSpeed();
  const hasFood=createFood();
  if(gameMode==="twoPlayer")createPlayer2Food();
  checkMissions();checkAchievements();saveData();
  playSound(got.type==="diamond"?950:600);
  if(!hasFood)endGame();
}
function updateProfileLevel() {
  const newLevel=Math.floor(data.xp/100)+1;
  if(newLevel>data.level) {
    data.level=newLevel;data.coins+=25;
    addFloatingText(200,150,"НОВЫЙ УРОВЕНЬ! +25 🪙","#ffd447");playSound(1050);
  }
  updateStats();
}
function moveFoodTowardSnake() {
  if(!food||!snake.length)return;
  const h=snake[0],dx=Math.sign(h.x-food.x),dy=Math.sign(h.y-food.y);
  const candidates=[];
  if(dx)candidates.push({x:food.x+dx,y:food.y});
  if(dy)candidates.push({x:food.x,y:food.y+dy});
  const p=candidates.find(q=>q.x>=0&&q.y>=0&&q.x<TOTAL&&q.y<TOTAL&&
    !snake.some(s=>s.x===q.x&&s.y===q.y)&&!obstacles.some(o=>o.x===q.x&&o.y===q.y));
  if(p){food.x=p.x;food.y=p.y;}
}

/* ИИ */
function updateEnemy() {
  if(!enemy.length||!food)return;
  const h=enemy[0],options=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
  options.sort((a,b)=>(Math.abs(h.x+a.x-food.x)+Math.abs(h.y+a.y-food.y))-
    (Math.abs(h.x+b.x-food.x)+Math.abs(h.y+b.y-food.y)));
  const chosen=options.find(d=>{
    const x=h.x+d.x,y=h.y+d.y;
    if(d.x===-enemyDirection.x&&d.y===-enemyDirection.y)return false;
    return x>=0&&y>=0&&x<TOTAL&&y<TOTAL&&
      !enemy.slice(0,-1).some(p=>p.x===x&&p.y===y)&&
      !snake.some(p=>p.x===x&&p.y===y)&&
      !obstacles.some(p=>p.x===x&&p.y===y);
  });
  if(!chosen){data.versusWins++;data.coins+=20;addFloatingText(200,170,"ПОБЕДА! +20 🪙","#ffd447");endGame();return;}
  enemyDirection=chosen;
  const next={x:h.x+chosen.x,y:h.y+chosen.y},eat=next.x===food.x&&next.y===food.y;
  enemy.unshift(next);
  if(eat){data.coins+=2;if(!createFood())endGame();}else enemy.pop();
  if(snake.some(p=>p.x===next.x&&p.y===next.y)){data.versusWins++;data.coins+=20;endGame();}
}

/* Босс */
function updateBoss(delta) {
  if(!boss||Date.now()<bossFrozenUntil)return;
  boss.moveTimer+=delta;
  if(boss.moveTimer<900)return;
  boss.moveTimer=0;
  const dx=Math.sign(snake[0].x-boss.x),dy=Math.sign(snake[0].y-boss.y);
  if(Math.random()<.5)boss.x=clamp(boss.x+dx,1,TOTAL-4);
  else boss.y=clamp(boss.y+dy,1,TOTAL-4);
}
function damageBoss() {
  if(!boss||gameOver)return;
  bossHealth--;
  addFloatingText(200,130,"БОСС ПОЛУЧИЛ УРОН!","#ff7777");
  effectAtCell({x:boss.x+1,y:boss.y+1},"#ff5555",18);playSound(350);
  if(bossHealth<=0) {
    boss=null;data.coins+=150;data.diamonds+=2;data.xp+=100;data.bossWins++;
    addFloatingText(200,170,"БОСС ПОБЕЖДЁН! +150 🪙","#ffd447");
    updateProfileLevel();checkAchievements();saveData();
    setTimeout(()=>{if(running&&!gameOver)endGame();},700);
  }
}

/* Второй игрок: P1 — стрелки, P2 — экранные кнопки или I/J/K/L */
function movePlayer2() {
  if(!snake2.length)return;
  direction2={...nextDirection2};
  const h={x:snake2[0].x+direction2.x,y:snake2[0].y+direction2.y};
  const wall=h.x<0||h.y<0||h.x>=TOTAL||h.y>=TOTAL;
  const body=snake2.slice(0,-1).some(p=>p.x===h.x&&p.y===h.y);
  const obstacle=obstacles.some(p=>p.x===h.x&&p.y===h.y);
  const playerHit=snake.some(p=>p.x===h.x&&p.y===h.y);
  if(wall||body||obstacle||playerHit){snake2=[];addFloatingText(200,170,"ИГРОК 2 ПРОИГРАЛ","#ff7777");return;}
  snake2.unshift(h);
  if(food2&&h.x===food2.x&&h.y===food2.y) {
    score2+=10;data.coins+=2;data.xp+=5;effectAtCell(food2,"#55ddff",12);createPlayer2Food();playSound(650);
  } else snake2.pop();
}
function setPlayer2Direction(dir) {
  const ds={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const n=ds[dir];if(!n)return;
  if(n.x===-direction2.x&&n.y===-direction2.y)return;
  nextDirection2=n;
}
player2Controls.querySelectorAll("[data-p2]").forEach(b=>b.addEventListener("pointerdown",e=>{
  e.preventDefault();setPlayer2Direction(b.dataset.p2);
}));

/* Конец игры */
function endGame() {
  if(gameOver)return;
  running=false;gameOver=true;paused=false;
  if(animationId!==null){cancelAnimationFrame(animationId);animationId=null;}
  if(gameMode==="survival")data.survivalBest=Math.max(data.survivalBest,Math.floor((Date.now()-survivalStart)/1000));
  $("finalScore").textContent=score;
  $("message").classList.remove("hidden");$("pauseScreen").classList.add("hidden");
  data.leaderboard.push(score);data.leaderboard.sort((a,b)=>b-a);data.leaderboard=data.leaderboard.slice(0,10);
  checkAchievements();saveData();playSound(180);draw();
}

/* Рендер */
function drawRoundedRect(x,y,w,h,r) {
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
  ctx.fill();
}
function drawSnakePart(p,i,alpha) {
  const old=previousSnake[i]||p;
  const x=old.x+(p.x-old.x)*alpha,y=old.y+(p.y-old.y)*alpha;
  const px=x*CELL,py=y*CELL,color=getSkinColor(i),head=i===0;
  ctx.save();ctx.fillStyle=color;
  if(head){ctx.shadowColor=color;ctx.shadowBlur=11;}
  drawRoundedRect(px+(head?1:2),py+(head?1:2),CELL-(head?2:4),CELL-(head?2:4),head?7:6);
  ctx.shadowBlur=0;
  if(head) {
    ctx.fillStyle="#062313";
    const eyes=direction.x!==0?
      [{x:direction.x>0?14:5,y:5},{x:direction.x>0?14:5,y:13}]:
      [{x:5,y:direction.y>0?14:5},{x:13,y:direction.y>0?14:5}];
    eyes.forEach(e=>{ctx.beginPath();ctx.arc(px+e.x,py+e.y,2,0,Math.PI*2);ctx.fill();});
  } else {ctx.fillStyle="rgba(255,255,255,.10)";drawRoundedRect(px+5,py+4,6,3,2);}
  ctx.restore();
}
function drawFood(time) {
  if(!food)return;
  const colors={normal:"#ff514f",gold:"#ffd447",diamond:"#55ddff"};
  const color=colors[food.type]||colors.normal,pulse=1+Math.sin(time/170)*.12;
  const r=(food.type==="normal"?6.5:7.5)*pulse,x=food.x*CELL+10,y=food.y*CELL+10;
  ctx.save();ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle="#ffffffa0";ctx.beginPath();ctx.arc(x-2,y-2,r*.28,0,Math.PI*2);ctx.fill();
  if(food.type==="diamond"){ctx.strokeStyle="#fff";ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+4,y);ctx.lineTo(x,y+5);ctx.lineTo(x-4,y);ctx.closePath();ctx.stroke();}
  if(food.type==="gold"){ctx.fillStyle="#fff6b0";ctx.font="bold 9px Arial";ctx.textAlign="center";ctx.fillText("★",x,y+3);}
  ctx.restore();
}
function drawEffects() {
  ctx.save();
  particles.forEach(p=>{ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();});
  floatingTexts.forEach(t=>{ctx.globalAlpha=clamp(t.life,0,1);ctx.fillStyle=t.color;ctx.font="bold 13px Arial";ctx.textAlign="center";ctx.shadowColor=t.color;ctx.shadowBlur=7;ctx.fillText(t.text,t.x,t.y);});
  ctx.restore();
}
function draw() {
  updateSkinCache();buildBackground();
  const alpha=running&&!paused&&speed>0?clamp(accumulator/speed,0,1):1;
  ctx.save();
  if(screenShake>0)ctx.translate((Math.random()-.5)*screenShake,(Math.random()-.5)*screenShake);
  ctx.drawImage(backgroundCanvas,0,0);
  trail.forEach(p=>{ctx.fillStyle="rgba(85,255,136,"+(p.life/18)+")";ctx.fillRect(p.x*CELL+5,p.y*CELL+5,10,10);});
  obstacles.forEach(p=>{ctx.fillStyle="#777";drawRoundedRect(p.x*CELL+2,p.y*CELL+2,16,16,4);ctx.fillStyle="#ddd";drawRoundedRect(p.x*CELL+5,p.y*CELL+5,5,5,2);});
  enemy.forEach((p,i)=>{ctx.fillStyle=i===0?"#ff5555":"#bd4545";ctx.shadowColor="#ff4444";ctx.shadowBlur=i===0?8:0;drawRoundedRect(p.x*CELL+2,p.y*CELL+2,16,16,5);ctx.shadowBlur=0;});
  if(snake2.length)snake2.forEach((p,i)=>{ctx.fillStyle=i===0?"#55ddff":"#258cff";ctx.shadowColor="#55ddff";ctx.shadowBlur=i===0?8:0;drawRoundedRect(p.x*CELL+2,p.y*CELL+2,16,16,5);ctx.shadowBlur=0;});
  if(food2){ctx.fillStyle="#55ddff";ctx.beginPath();ctx.arc(food2.x*CELL+10,food2.y*CELL+10,6,0,Math.PI*2);ctx.fill();}
  if(boss) {
    ctx.save();ctx.fillStyle="#9b2525";ctx.shadowColor="#ff2222";ctx.shadowBlur=15;
    drawRoundedRect(boss.x*CELL,boss.y*CELL,60,60,12);ctx.shadowBlur=0;
    ctx.fillStyle="#fff";ctx.font="bold 28px Arial";ctx.textAlign="center";ctx.fillText("BOSS",boss.x*CELL+30,boss.y*CELL+37);
    ctx.fillStyle="#333";ctx.fillRect(110,24,180,10);ctx.fillStyle="#ff4444";ctx.fillRect(110,24,180*(bossHealth/bossMaxHealth),10);
    ctx.fillStyle="#fff";ctx.font="bold 10px Arial";ctx.fillText("БОСС "+bossHealth+"/"+bossMaxHealth,200,45);ctx.restore();
  }
  for(let i=snake.length-1;i>=0;i--)drawSnakePart(snake[i],i,alpha);
  drawFood(animationTime);drawEffects();
  if(bonus&&running){ctx.fillStyle="#fff";ctx.font="bold 12px Arial";ctx.textAlign="left";ctx.fillText("⚡ "+bonus.toUpperCase()+" "+Math.ceil(Math.max(0,bonusUntil-Date.now())/1000)+"с",8,17);}
  if(shieldActive){ctx.strokeStyle="#55ddff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(snake[0].x*CELL+10,snake[0].y*CELL+10,14,0,Math.PI*2);ctx.stroke();}
  ctx.restore();
}

/* Управление */
function changeDirection(dir) {
  if(!running||paused||gameOver)return;
  const ds={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const n=ds[dir];if(!n)return;
  if(n.x===-direction.x&&n.y===-direction.y)return;
  if(n.x===-nextDirection.x&&n.y===-nextDirection.y)return;
  nextDirection=n;
}
document.querySelectorAll("[data-dir]").forEach(b=>b.addEventListener("pointerdown",e=>{
  e.preventDefault();changeDirection(b.dataset.dir);
}));
document.addEventListener("keydown",e=>{
  const k=e.key;
  if(gameMode==="twoPlayer") {
    const p1={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};
    const p2={i:"up",k:"down",j:"left",l:"right"};
    if(p1[k]){e.preventDefault();changeDirection(p1[k]);}
    if(p2[k.toLowerCase()]){e.preventDefault();setPlayer2Direction(p2[k.toLowerCase()]);}
  } else {
    const keys={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right"};
    if(keys[k]){e.preventDefault();changeDirection(keys[k]);}
  }
  if(k==="Escape"&&running){if(paused)resumeGame();else pauseGame();}
});

/* Бонусы */
function activateBonus(type,price) {
  if(!running||paused||gameOver){alert("Сначала начни игру!");return;}
  if(data.coins<price){alert("Недостаточно монет!");return;}
  data.coins-=price;bonus=type;bonusUntil=Date.now()+8000;bonusTicks=0;
  if(type==="magnet")moveFoodTowardSnake();
  updateSpeed();saveData();addFloatingText(200,190,"БОНУС АКТИВИРОВАН!","#55ff91");
  if(animationId===null)animationId=requestAnimationFrame(gameLoop);
}
if($("magnetButton"))$("magnetButton").onclick=()=>activateBonus("magnet",10);
if($("slowButton"))$("slowButton").onclick=()=>activateBonus("slow",10);
if($("speedButton"))$("speedButton").onclick=()=>activateBonus("speed",10);

[
  ["shield","🛡 Щит",25],["freeze","❄️ Заморозка",20],
  ["double","💰 Двойные очки",30],["teleport","🌀 Телепорт",35]
].forEach(([type,label,price])=>{
  const b=document.createElement("button");b.textContent=label+" — "+price+" 🪙";
  b.onclick=()=>{
    if(!running||paused||gameOver){alert("Сначала начни игру!");return;}
    if(data.coins<price){alert("Недостаточно монет!");return;}
    if(type==="teleport") {
      const free=[];
      for(let y=1;y<TOTAL-1;y++)for(let x=1;x<TOTAL-1;x++)
        if(!snake.some(p=>p.x===x&&p.y===y)&&!obstacles.some(p=>p.x===x&&p.y===y))free.push({x,y});
      if(free.length){snake[0]=free[randomInt(free.length)];previousSnake=snake.map(p=>({...p}));}
    }
    if(type==="shield")shieldActive=true;
    if(type==="freeze")bossFrozenUntil=Date.now()+8000;
    if(type==="double"){doubleActive=true;bonus="double";bonusUntil=Date.now()+8000;}
    data.coins-=price;saveData();draw();
    addFloatingText(200,180,label+" АКТИВИРОВАН!","#55ddff");
  };
  $("bonuses").insertBefore(b,$("closeBonuses"));
});
const originalEndGame= endGame;
function endGameWithShield() {
  if(shieldActive&&!gameOver) {
    shieldActive=false;
    const free=[];
    for(let y=1;y<TOTAL-1;y++)for(let x=1;x<TOTAL-1;x++)
      if(!snake.some(p=>p.x===x&&p.y===y)&&!obstacles.some(p=>p.x===x&&p.y===y))free.push({x,y});
    if(free.length) {
      snake[0]=free[randomInt(free.length)];previousSnake=snake.map(p=>({...p}));
      direction={x:1,y:0};nextDirection={x:1,y:0};screenShake=0;
      addFloatingText(200,160,"ЩИТ СПАС ТЕБЯ!","#55ddff");playSound(850);return;
    }
  }
  originalEndGame();
}
endGame=endGameWithShield;

/* Повреждение босса при каждом съеденном яблоке */
const collectFoodBase=collectFood;
collectFood=function() {
  const hitBoss=gameMode==="boss"&&!!boss;
  collectFoodBase();
  if(hitBoss&&running&&!gameOver)damageBoss();
};

/* Задания, достижения, таблица */
function checkMissions() {
  const values={food:data.foodCount,score,games:data.gamesPlayed};
  missions.forEach((m,i)=>{
    if(values[m.key]>=m.target&&!data.missionsDone.includes(i)) {
      data.missionsDone.push(i);data.coins+=20;
      addFloatingText(200,160,"ЗАДАНИЕ ВЫПОЛНЕНО! +20 🪙","#ffd447");
    }
  });
}
function renderMissions() {
  const c=$("missionList");if(!c)return;c.innerHTML="";
  missions.forEach((m,i)=>{
    const done=data.missionsDone.includes(i),d=document.createElement("div");
    d.className="mission-item"+(done?" completed":"");
    d.textContent=(done?"✅ ":"🎯 ")+m.text+(done?" — выполнено":" — награда 20 монет");
    c.appendChild(d);
  });
}
function checkAchievements() {
  achievements.forEach(a=>{
    if(a.check()&&!data.achievements.includes(a.id)) {
      data.achievements.push(a.id);data.coins+=15;
      addFloatingText(200,145,"ДОСТИЖЕНИЕ! +15 🪙","#ffd447");
    }
  });
}
function renderAchievements() {
  const c=$("achievementList");if(!c)return;c.innerHTML="";
  achievements.forEach(a=>{
    const done=data.achievements.includes(a.id),d=document.createElement("div");
    d.className="achievement-item"+(done?" unlocked":"");
    d.textContent=(done?"🏆 ":"🔒 ")+a.name;c.appendChild(d);
  });
}
function renderLeaderboard() {
  const c=$("leaderboardList");if(!c)return;c.innerHTML="";
  if(!data.leaderboard.length){c.textContent="Пока нет результатов. Сыграй первую игру!";return;}
  data.leaderboard.forEach((v,i)=>{
    const d=document.createElement("div");d.className="record-item";
    d.textContent=(i+1)+". Место — "+v+" очков";c.appendChild(d);
  });
}

/* Ежедневная награда и серия */
function updateDaily() {
  const claimed=data.dailyDate===todayString();
  $("dailyText").textContent=(claimed?"Ты уже получил награду сегодня. Возвращайся завтра!":"Забери ежедневную награду!")+
    "\n🔥 Серия входов: "+data.dailyStreak+" дней";
  $("dailyButton").disabled=claimed;
  $("dailyButton").textContent=claimed?"УЖЕ ПОЛУЧЕНО":"ПОЛУЧИТЬ НАГРАДУ";
}
if($("dailyButton"))$("dailyButton").onclick=()=>{
  const today=todayString();if(data.dailyDate===today)return;
  const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
  data.dailyStreak=data.dailyDate===yesterday.toDateString()?data.dailyStreak+1:1;
  const reward=25+Math.min(data.dailyStreak*5,50);
  data.dailyDate=today;data.coins+=reward;
  saveData();updateDaily();alert("Ты получил "+reward+" монет! Серия: "+data.dailyStreak+" дней.");
};

/* Звук и музыка */
let audioContext=null;
function getAudioContext() {
  if(!audioContext) {
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;audioContext=new AC();
  }
  if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});
  return audioContext;
}
function playSound(freq) {
  if(!$("soundToggle")||!$("soundToggle").checked)return;
  try {
    const a=getAudioContext();if(!a)return;
    const o=a.createOscillator(),g=a.createGain();
    o.frequency.value=freq;o.type="sine";
    g.gain.setValueAtTime(.08,a.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.15);
    o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.15);
  } catch(e){console.warn("Звук недоступен:",e);}
}
let musicTimer=null,musicNote=0;
function stopMusic(){if(musicTimer!==null){clearInterval(musicTimer);musicTimer=null;}}
function playMusicNote(freq) {
  try {
    const a=getAudioContext();if(!a)return;
    const o=a.createOscillator(),g=a.createGain();
    o.frequency.value=freq;o.type="triangle";
    g.gain.setValueAtTime(.025,a.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.2);
    o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.2);
  } catch(e){}
}
function startMusic() {
  stopMusic();if(!$("musicToggle")||!$("musicToggle").checked)return;
  const notes=[261,329,392,329,293,349,440,349];
  musicTimer=setInterval(()=>{
    if(!$("musicToggle").checked){stopMusic();return;}
    playMusicNote(notes[musicNote++%notes.length]);
  },450);
}
if($("musicToggle"))$("musicToggle").addEventListener("change",()=>{$("musicToggle").checked?startMusic():stopMusic();});
if($("soundToggle"))$("soundToggle").addEventListener("change",()=>{if($("soundToggle").checked)playSound(500);});
if($("difficultySelect"))$("difficultySelect").addEventListener("change",()=>{
  const names={easy:"Легко",normal:"Нормально",hard:"Сложно"};
  $("difficulty").textContent=names[$("difficultySelect").value]||"Нормально";
  if(running)updateSpeed();
});

/* Пауза при сворачивании */
let wasRunningBeforeHidden=false;
document.addEventListener("visibilitychange",()=>{
  if(document.hidden) {
    wasRunningBeforeHidden=running&&!paused;
    if(wasRunningBeforeHidden)pauseGame();stopMusic();
  } else {
    if(wasRunningBeforeHidden&&running&&paused)resumeGame();
    wasRunningBeforeHidden=false;
    if($("musicToggle")&&$("musicToggle").checked&&!gameOver)startMusic();
  }
});

/* Инициализация */
updateStats();updateSkinCache();buildBackground();
renderShop();renderMaps();renderMissions();renderAchievements();renderLeaderboard();updateDaily();
if($("difficulty"))$("difficulty").textContent="Нормально";
showMenu();draw();
console.log("Snake Deluxe 2.0 Ultimate запущена!");

/* ==========================================
   SNAKE DELUXE 2.2 — BASIC NEON MENU
   Улучшение только главного меню
========================================== */

/* Атмосфера главного меню */
