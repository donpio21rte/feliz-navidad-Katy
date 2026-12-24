(() => {
  const dlg = document.querySelector('#hormigaDialog');
  if (!dlg) return;
  const canvas = document.querySelector('#hormigaCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const gamePanel = document.querySelector('#hormigaGamePanel');
  const hitsText = document.querySelector('#hormigaHits'), rateText=document.querySelector('#hormigaRate'), bestText=document.querySelector('#hormigaBest');
  const portrait=new Image();portrait.src='armando.jpg';portrait.onload=()=>paint();
  const start = document.querySelector('#hormigaStart'), score = document.querySelector('#hormigaFans'), progress = document.querySelector('#hormigaProgress'), status = document.querySelector('#hormigaStatus');
  const training = [[2,5,1],[8,2,-3],[2,-4,12],[-5,2,6],[15,1,2],[2,10,-7],[4,-10,2],[2,16,-6]];
  const FAN_CAP=999999, START_FANS=5;let gates=[], best=0;try{best=Math.max(0,parseInt(localStorage.getItem('hormiga-best')||'0',10)||0)}catch{}
  let fans=START_FANS, lane=1, row=0, y=30, running=false, prev=0, frame=0, confetti=false;
  let balls=[], particles=[], enemies=[], shotClock=0, hits=0, health=[], destroyed=[];
  const lanes=[56,180,304], hitY=430;
  function interval(){return Math.max(70,250/(1+fans/20));}
  function projectileSpeed(){return .53+Math.min(.4,fans*.0035);}
  function clampFans(n){return Math.min(FAN_CAP,Math.max(0,Math.floor(n)));}
  function levelGates(){
    if(row<training.length)return training[row].slice();
    // Endless procedural levels: each wave has at least one helpful gate.
    const reward=Math.min(50,6+Math.floor(row/3)), loss=Math.max(5,Math.min(99999,Math.ceil(fans*(.14+Math.min(.28,row*.002)))+Math.floor(row*.4)));
    const choices=[reward+Math.floor(Math.random()*reward),row%3===0?2:Math.max(3,Math.round(reward*.65)), -loss];
    for(let i=choices.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[choices[i],choices[k]]=[choices[k],choices[i]];}
    return choices;
  }
  function setupRound(){
    gates=levelGates();
    health=gates.map(n=>n<0?Math.min(22,2+Math.floor(row/3)+Math.floor(Math.log2(1+Math.abs(n)))):0);destroyed=[false,false,false];
    const count=Math.min(6,1+Math.floor(row/3));
    const order=[0,1,2];for(let i=2;i>0;i--){let k=Math.floor(Math.random()*(i+1));[order[i],order[k]]=[order[k],order[i]];}
    enemies=Array.from({length:count},(_,i)=>{const hp=Math.min(25,1+Math.floor(row/3)+(i>=3?2:0));return {lane:order[i%3],y:132-Math.floor(i/3)*85-(i%3)*22,hp,maxHp:hp,speed:Math.min(.36,.18+row*.006+(i%3)*.012),flash:0};});
    if(row%10===9){const hp=Math.min(44,6+Math.floor(row/2));enemies.unshift({lane:Math.floor(Math.random()*3),y:175,hp,maxHp:hp,speed:Math.min(.29,.155+row*.004),flash:0,boss:true});}
  }
  function burst(x,y,color='#ffe7a0'){for(let k=0;k<10;k++)particles.push({x,y,vx:(Math.random()-.5)*.30,vy:(Math.random()-.5)*.30,life:300,color:k%2?'#fff':color});}
  function drawEnemy(e){
    const x=lanes[e.lane], y=e.y;
    ctx.save();ctx.translate(x,y);if(e.boss)ctx.scale(1.35,1.35);
    ctx.fillStyle='#101625a0';ctx.beginPath();ctx.ellipse(0,25,19,6,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=e.flash>0?'#ffe9b0':'#dca67d';ctx.beginPath();ctx.arc(0,-16,10,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#2a1d33';ctx.fillRect(-8,-25,16,6);
    ctx.fillStyle=e.flash>0?'#f9d462':e.boss?'#812068':'#29356b';ctx.fillRect(-13,-6,26,24);ctx.fillStyle='#f2c35c';ctx.fillRect(-13,-4,26,5);
    ctx.fillStyle='#e1e6f2';ctx.fillRect(-9,18,7,12);ctx.fillRect(2,18,7,12);ctx.fillStyle='#172038';ctx.fillRect(-11,27,10,4);ctx.fillRect(1,27,10,4);
    if(e.boss){ctx.fillStyle='#ffda8e';ctx.font='bold 9px Arial';ctx.fillText('CAPITÁN',0,-45);}ctx.fillStyle='#10152c';ctx.fillRect(-18,-38,36,5);ctx.fillStyle='#fb5775';ctx.fillRect(-18,-38,36*e.hp/e.maxHp,5);
    ctx.restore();
  }
  function football(x,y,r=8){ctx.save();ctx.translate(x,y);ctx.shadowColor='#fff9';ctx.shadowBlur=7;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#202234';ctx.beginPath();for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;const px=Math.cos(a)*r*.48,py=Math.sin(a)*r*.48;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fill();for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ctx.beginPath();ctx.arc(Math.cos(a)*r*.86,Math.sin(a)*r*.86,r*.16,0,Math.PI*2);ctx.fill()}ctx.restore();}
  function label(n){const magnitude=Math.abs(n)>=10000?(Math.abs(n)/1000).toFixed(1)+'k':String(Math.abs(n));return n===2?'×2':(n>0?'+':'−')+magnitude;}
  function paint(){
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#184b36';ctx.fillRect(0,0,W,H);
    for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#1e583b':'#246647';ctx.fillRect(0,i*52,W,52)}
    ctx.strokeStyle='#ffffff70';ctx.lineWidth=2;ctx.strokeRect(8,8,W-16,H-16);
    ctx.setLineDash([8,10]);[118,242].forEach(x=>{ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()});ctx.setLineDash([]);
    ctx.strokeStyle='#ffffff45';ctx.beginPath();ctx.arc(W/2,H/2,50,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#f7edcd';ctx.font='900 14px Arial';ctx.textAlign='center';ctx.fillText('CHIVAS · SUPERVIVENCIA',W/2,20);
    if(!confetti){
      gates.forEach((n,i)=>{
        if(destroyed[i]){ctx.fillStyle='#e9d8a9';ctx.font='bold 15px Arial';ctx.fillText('¡LIBRE! +5',lanes[i],y+35);return;}
        let x=lanes[i]-49;ctx.fillStyle=n<0?'#aa2345':n===2?'#e4b14d':'#286dca';ctx.fillRect(x,y,98,64);
        ctx.strokeStyle=n<0?'#ff8ca1':'#fff1c7';ctx.lineWidth=2;ctx.strokeRect(x,y,98,64);
        ctx.fillStyle='#fff';ctx.font='900 25px Arial';ctx.fillText(label(n),lanes[i],y+31);
        ctx.font='bold 12px Arial';ctx.fillText(n<0?'RIVAL · '+health[i]+' impactos':n===2?'DOBLE':'AFICIÓN',lanes[i],y+49);
      });
    }
    enemies.forEach(drawEnemy);
    // The fan group is represented by simple original shirt tokens.
    const shown=Math.min(26,fans), cx=lanes[lane];
    for(let i=0;i<shown;i++){
      const dx=(i%5-2)*13, dy=Math.floor(i/5)*11;
      const px=cx+dx,py=hitY+17+dy;
      ctx.fillStyle='#fff';ctx.fillRect(px-5,py-6,10,13);ctx.fillStyle='#c92340';ctx.fillRect(px-3,py-6,3,13);ctx.fillRect(px+2,py-6,3,13);
    }
    ctx.save();ctx.beginPath();ctx.arc(cx,hitY-2,23,0,Math.PI*2);ctx.clip();ctx.fillStyle='#bd2038';ctx.fillRect(cx-24,hitY-26,48,48);if(portrait.complete&&portrait.naturalWidth){const s=Math.min(portrait.naturalWidth,portrait.naturalHeight);ctx.drawImage(portrait,(portrait.naturalWidth-s)/2,Math.max(0,(portrait.naturalHeight-s)/2),s,s,cx-23,hitY-25,46,46);}ctx.restore();ctx.strokeStyle='#f5ce78';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,hitY-2,23,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#f9e2a6';ctx.font='bold 13px Arial';ctx.fillText('HORMIGA',cx,hitY-33);
    // Real moving projectiles, impact flashes, and a ball at the striker's feet.
    balls.forEach(b=>{ctx.strokeStyle='#ffffff55';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x,b.y+4);ctx.lineTo(b.x,b.y+26);ctx.stroke();football(b.x,b.y,8);});
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/300);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,5,5);});ctx.globalAlpha=1;
    football(cx+17,hitY+16,7);
    if(confetti){for(let i=0;i<55;i++){ctx.fillStyle=['#fff','#edcc75','#e93447'][i%3];ctx.fillRect((i*83)%W,(i*31)%H,5,11)}ctx.fillStyle='#111a2de5';ctx.fillRect(15,180,W-30,125);ctx.fillStyle='#ffe3a0';ctx.font='bold 35px Arial';ctx.fillText('FIN DEL RETO',W/2,230);ctx.font='bold 18px Arial';ctx.fillText('Nivel '+(row+1)+' · '+hits+' rivales',W/2,265)}
  }
  function showScore(){score.textContent=fans;progress.textContent=String(row+1);bestText.textContent=String(best);hitsText.textContent=hits;rateText.textContent=(1000/interval()).toFixed(1)+'/s';}
  function reset(){cancelAnimationFrame(frame);fans=START_FANS;lane=1;row=0;y=30;running=false;prev=0;confetti=false;balls=[];particles=[];enemies=[];shotClock=0;hits=0;setupRound();showScore();status.textContent='Sobrevive cuantos niveles puedas. ¡Protege a tu afición!';start.textContent='Comenzar reto';start.disabled=false;paint();}
  function finish(){running=false;balls=[];particles=[];enemies=[];confetti=true;start.disabled=false;start.textContent='Jugar otra vez';status.textContent='Te quedaste sin aficionados. Superaste '+row+' niveles y derrotaste '+hits+' rivales. ¡Intenta superar tu récord!';showScore();paint();}
  function tick(now){
    if(!running || gamePanel.hidden)return;
    if(!prev)prev=now;
    const dt=Math.min(40,now-prev);prev=now;y+=dt*Math.min(.27,.145+row*.004);
    shotClock+=dt;
    while(shotClock>=interval()){shotClock-=interval();balls.push({x:lanes[lane],y:hitY-18,lane,round:row,speed:projectileSpeed()});}
    for(const e of enemies){e.y+=dt*e.speed;e.flash=Math.max(0,e.flash-dt);}
    for(let k=balls.length-1;k>=0;k--){
      const b=balls[k];const oldY=b.y;b.y-=dt*b.speed;
      // Hit the nearest approaching opponent first, before reaching a barrier.
      const rival=enemies.filter(e=>e.lane===b.lane&&oldY>=e.y-20&&b.y<=e.y+27).sort((a,b)=>b.y-a.y)[0];
      if(rival){
        rival.hp--;rival.flash=100;balls.splice(k,1);burst(b.x,rival.y,'#ff768a');
        if(rival.hp<=0){enemies=enemies.filter(e=>e!==rival);hits++;const bonus=rival.boss?Math.min(100,10+row):2;fans=clampFans(fans+bonus);showScore();status.textContent=rival.boss?'¡Capitán vencido! +'+bonus+' aficionados.':'¡Rival superado! +2 aficionados.';}
        continue;
      }
      if(b.round===row && health[b.lane]>0 && oldY>=y && b.y<=y+64){
        health[b.lane]--;balls.splice(k,1);
        for(let n=0;n<9;n++)particles.push({x:b.x,y:y+50,vx:(Math.random()-.5)*.23,vy:(Math.random()-.5)*.23,life:300,color:n%2?'#ffe7a0':'#fff'});
        if(health[b.lane]===0){destroyed[b.lane]=true;hits++;showScore();status.textContent='¡Barrera rival destruida!';}
      }else if(b.y<-15)balls.splice(k,1);
    }
    for(const e of enemies.filter(e=>e.y+23>=hitY)){if(e.lane===lane){const impact=Math.max(3+Math.floor(row/2),Math.ceil(fans*Math.min(.30,.04+row*.003)))*(e.boss?2:1);const loss=Math.min(fans,impact);fans=clampFans(fans-loss);burst(lanes[lane],hitY,'#ff4b5b');showScore();status.textContent=loss?'¡Un rival te alcanzó! −'+loss+' aficionados.':'¡Un rival te alcanzó! Mantente en movimiento.';} }
    enemies=enemies.filter(e=>e.y+23<hitY);if(fans<=0){finish();return;}
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt});particles=particles.filter(p=>p.life>0);
    if(y+64>=hitY){const opened=destroyed[lane], n=opened?5:gates[lane];fans=clampFans(n===2?fans*2:fans+n);status.textContent=opened?'¡Rival vencido! +5 aficionados.':n===2?'¡Doble de aficionados!':n>0?'¡Se unen '+n+' aficionados!':'El rival te quita '+(-n)+' aficionados.';if(fans<=0){finish();return;}row++;if(row===window.KatyMission?.HORMIGA_LEVELS){window.KatyMission.complete("hormiga");status.textContent="¡Misión superada! Puedes continuar en modo infinito o volver a la misión.";}if(row>best){best=row;try{localStorage.setItem('hormiga-best',String(best))}catch{}}showScore();y=30;balls=[];setupRound();}
    paint();frame=requestAnimationFrame(tick);
  }
  function move(n){lane=Math.max(0,Math.min(2,n));paint();}
  start.addEventListener('click',()=>{reset();running=true;start.disabled=true;status.textContent='¡Apunta a los rivales! Más aficionados = más disparos.';frame=requestAnimationFrame(tick);});
  document.querySelectorAll('[data-hormiga-lane]').forEach(b=>b.addEventListener('click',()=>move(Number(b.dataset.hormigaLane))));
  function drag(e){const rect=canvas.getBoundingClientRect();move(Math.max(0,Math.min(2,Math.floor((e.clientX-rect.left)/rect.width*3))))}
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag(e);});
  canvas.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'&&canvas.hasPointerCapture(e.pointerId))drag(e);});
  dlg.addEventListener('keydown',e=>{if(gamePanel.hidden)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(lane+(e.key==='ArrowLeft'?-1:1));}});
  window.addEventListener('pagehide',()=>{running=false;cancelAnimationFrame(frame);});
  reset();
})();
