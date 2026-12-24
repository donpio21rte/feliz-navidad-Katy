'use strict';
const targetButtons=[...document.querySelectorAll('.direction')];
const keeper=document.querySelector('#keeper'), notice=document.querySelector('#keeperNotice'), ball=document.querySelector('#ball'), banner=document.querySelector('#shotBanner'), feedback=document.querySelector('#feedback'), goalText=document.querySelector('#goals'), attemptsText=document.querySelector('#attempts'), reward=document.querySelector('#reward'), showReward=document.querySelector('#showReward');
const names=['izquierda','centro','derecha'], positions=['18%','50%','82%'];
let keeperLane=1, goals=0, attempts=0, locked=false, timer;
function setKeeper(lane){keeperLane=lane;keeper.style.setProperty('--keeper',positions[lane]);notice.textContent='Portero: '+names[lane]}
function moveKeeper(){if(locked||goals>=3)return;setKeeper((keeperLane+1+Math.floor(Math.random()*2))%3)}
function toggleButtons(disabled){targetButtons.forEach(button=>button.disabled=disabled)}
function openReward(){document.querySelector('#qr').src='regalo-qr.png';if(!reward.open)reward.showModal()}
function finish(){clearInterval(timer);feedback.textContent='¡Tres goles! Tu regalo está desbloqueado.';notice.textContent='¡Reto superado!';showReward.hidden=false;openReward()}
function shoot(lane){
 if(locked||goals>=3||!Number.isInteger(lane)||lane<0||lane>2)return;
 locked=true;toggleButtons(true);attempts++;attemptsText.textContent=attempts;
 const scored=lane!==keeperLane;
 const field=document.querySelector('#stadium').getBoundingClientRect(), target=document.querySelectorAll('.target-zone')[lane].getBoundingClientRect();ball.style.setProperty('--shot-x',((target.left+target.width/2-field.left)/field.width*100)+'%');ball.style.setProperty('--shot-y',((target.top+target.height/2-field.top)/field.height*100)+'%');ball.classList.add('shooting');feedback.textContent='¡Disparando!';
 setTimeout(()=>{
   if(scored){goals++;goalText.textContent=goals;document.querySelectorAll('.score-balls i')[goals-1].classList.add('scored');banner.textContent='¡GOL!';banner.classList.remove('saved');feedback.textContent=goals===3?'¡Lo lograste, Katy!':'¡Golazo! Te '+(3-goals===1?'falta 1 gol.':'faltan '+(3-goals)+' goles.')}
   else{banner.textContent='¡ATAJADA!';banner.classList.add('saved');feedback.textContent='¡Casi! Prueba apuntando al lado libre.'}
   banner.classList.add('visible');
   setTimeout(()=>{banner.classList.remove('visible');ball.classList.remove('shooting');if(goals===3){finish();return}locked=false;moveKeeper();toggleButtons(false)},700);
 },480);
}
targetButtons.forEach(button=>button.addEventListener('click',()=>shoot(Number(button.dataset.lane))));
document.addEventListener('keydown',e=>{if(reward.open||e.repeat)return;const lane={'1':0,'2':1,'3':2}[e.key];if(lane!==undefined){e.preventDefault();shoot(lane)}});
showReward.addEventListener('click',openReward);document.querySelector('#closeReward').addEventListener('click',()=>reward.close());
reward.addEventListener('click',e=>{if(e.target===reward){const r=reward.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reward.close()}});
setKeeper(1);timer=setInterval(moveKeeper,1950);
