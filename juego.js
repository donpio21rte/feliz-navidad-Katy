'use strict';
const targetButtons=[...document.querySelectorAll('.direction')];
const keeper=document.querySelector('#keeper'), notice=document.querySelector('#keeperNotice'), ball=document.querySelector('#ball'), banner=document.querySelector('#shotBanner'), feedback=document.querySelector('#feedback'), goalText=document.querySelector('#goals'), attemptsText=document.querySelector('#attempts'), reward=document.querySelector('#reward'), showReward=document.querySelector('#showReward');
const names=['izquierda','centro','derecha'], positions=['18%','50%','82%'];
let keeperLane=1, goals=0, attempts=0, locked=false, timer, consecutiveSaves=0;
const shotHistory=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function setKeeper(lane,message){keeperLane=lane;keeper.style.setProperty('--keeper',positions[lane]);notice.textContent=message||'Portero: '+names[lane]}
function predictLane(exclude=-1){
 const weights=[1,1,1];
 // Recent choices count more; the keeper anticipates patterns instead of reading input perfectly.
 shotHistory.slice(-5).forEach((lane,i)=>weights[lane]+=.5+i*.25);
 if(exclude>=0)weights[exclude]=0;
 let r=Math.random()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<3;i++){r-=weights[i];if(r<0)return i}return weights[2]>0?2:1;
}
function moveKeeper(){if(locked||goals>=3)return;setKeeper(predictLane(keeperLane))}
function scheduleKeeper(){clearTimeout(timer);if(goals>=3)return;timer=setTimeout(()=>{moveKeeper();scheduleKeeper()},Math.max(450,850-goals*100)+Math.random()*400)}
function toggleButtons(disabled){targetButtons.forEach(button=>button.disabled=disabled)}
function openReward(){if(window.KatyMission?.won()&&!reward.open)reward.showModal()}
function finish(){if(!window.KatyMission?.ready())return;window.KatyMission.complete("lamine");clearTimeout(timer);feedback.textContent='¡Tres goles! Tu regalo está desbloqueado.';notice.textContent='¡Reto superado!';showReward.hidden=false;openReward()}
function shoot(lane){
 if(!window.KatyMission?.ready()||locked||goals>=3||!Number.isInteger(lane)||lane<0||lane>2)return;
 locked=true;clearTimeout(timer);toggleButtons(true);attempts++;attemptsText.textContent=attempts;
 const initialLane=keeperLane, distance=Math.abs(lane-initialLane);
 const repeats=shotHistory.slice(-4).filter(x=>x===lane).length;
 // Quick reactions can save shots at an open target. Long dives are harder.
 let saveChance=distance===0?.97:clamp(.34+goals*.10+repeats*.07+(distance===1?.14:0),.25,.80);
 // Fatigue after several consecutive saves gives the player a fair chance to recover.
 if(consecutiveSaves>=4 && distance>0)saveChance=.12;
 const saved=Math.random()<saveChance;
 const diveLane=saved?lane:predictLane(lane);
 shotHistory.push(lane);if(shotHistory.length>10)shotHistory.shift();
 const field=document.querySelector('#stadium').getBoundingClientRect(), target=document.querySelectorAll('.target-zone')[lane].getBoundingClientRect();ball.style.setProperty('--shot-x',((target.left+target.width/2-field.left)/field.width*100)+'%');ball.style.setProperty('--shot-y',((target.top+target.height/2-field.top)/field.height*100)+'%');ball.classList.add('shooting');feedback.textContent='¡Disparando!';
 const reactionDelay=clamp(150-goals*25+Math.random()*65,75,220);
 setTimeout(()=>{setKeeper(diveLane,saved?'¡El portero reacciona!':'¡El portero se lanza!')},reactionDelay);
 setTimeout(()=>{
   if(!saved){consecutiveSaves=0;goals++;goalText.textContent=goals;document.querySelectorAll('.score-balls i')[goals-1].classList.add('scored');banner.textContent='¡GOL!';banner.classList.remove('saved');feedback.textContent=goals===3?'¡Lo lograste, Katy!':'¡Golazo! Te '+(3-goals===1?'falta 1 gol.':'faltan '+(3-goals)+' goles.')}
   else{consecutiveSaves++;banner.textContent='¡ATAJADA!';banner.classList.add('saved');feedback.textContent=repeats>=2?'El portero leyó tu patrón. ¡Cambia la dirección!':'¡Gran atajada! Prueba otro lado o espera el momento justo.'}
   banner.classList.add('visible');
   setTimeout(()=>{banner.classList.remove('visible');ball.classList.remove('shooting');if(goals===3){finish();return}locked=false;moveKeeper();toggleButtons(false);scheduleKeeper()},700);
 },480);
}
targetButtons.forEach(button=>button.addEventListener('click',()=>shoot(Number(button.dataset.lane))));
document.addEventListener('keydown',e=>{if(reward.open||e.repeat)return;const lane={'1':0,'2':1,'3':2}[e.key];if(lane!==undefined){e.preventDefault();shoot(lane)}});
showReward.addEventListener('click',openReward);document.querySelector('#closeReward').addEventListener('click',()=>reward.close());
reward.addEventListener('click',e=>{if(e.target===reward){const r=reward.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reward.close()}});
if(window.KatyMission?.ready()){setKeeper(1);if(window.KatyMission.won()){goals=3;goalText.textContent=3;document.querySelectorAll(".score-balls i").forEach(i=>i.classList.add("scored"));toggleButtons(true);feedback.textContent="¡Misión cumplida! Tu carta está disponible.";notice.textContent="¡Reto superado!";showReward.hidden=false;}else scheduleKeeper();}else toggleButtons(true);
