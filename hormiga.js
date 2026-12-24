(() => {
  const trigger = document.querySelector('#hormigaTrigger');
  const dlg = document.querySelector('#hormigaDialog');
  if (!trigger || !dlg) return;
  const canvas = document.querySelector('#hormigaCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const gamePanel = document.querySelector('#hormigaGamePanel'), videoPanel = document.querySelector('#hormigaVideoPanel');
  const video = document.querySelector('#hormigaVideo');
  const playTab = document.querySelector('#hormigaGameTab'), videoTab = document.querySelector('#hormigaVideoTab');
  const start = document.querySelector('#hormigaStart'), score = document.querySelector('#hormigaFans'), progress = document.querySelector('#hormigaProgress'), status = document.querySelector('#hormigaStatus');
  const rounds = [[2,5,1],[8,2,-3],[2,-4,12],[-5,2,6],[15,1,2],[2,10,-7],[4,-10,2],[2,16,-6]];
  let fans=1, lane=1, row=0, y=30, running=false, prev=0, frame=0, hoverTimer=0, allowHover=true, confetti=false, lastMessage='';
  const lanes=[56,180,304], hitY=430;
  function label(n){return n===2?'×2':n>0?'+'+n:n.toString();}
  function paint(){
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#184b36';ctx.fillRect(0,0,W,H);
    for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#1e583b':'#246647';ctx.fillRect(0,i*52,W,52)}
    ctx.strokeStyle='#ffffff70';ctx.lineWidth=2;ctx.strokeRect(8,8,W-16,H-16);
    ctx.setLineDash([8,10]);[118,242].forEach(x=>{ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()});ctx.setLineDash([]);
    ctx.strokeStyle='#ffffff45';ctx.beginPath();ctx.arc(W/2,H/2,50,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#f7edcd';ctx.font='900 14px Arial';ctx.textAlign='center';ctx.fillText('CHIVAS · RETO DE AFICIÓN',W/2,20);
    if(row<rounds.length){
      rounds[row].forEach((n,i)=>{
        let x=lanes[i]-49;ctx.fillStyle=n<0?'#aa2345':n===2?'#e4b14d':'#286dca';ctx.fillRect(x,y,98,64);
        ctx.strokeStyle=n<0?'#ff8ca1':'#fff1c7';ctx.lineWidth=2;ctx.strokeRect(x,y,98,64);
        ctx.fillStyle='#fff';ctx.font='900 25px Arial';ctx.fillText(label(n),lanes[i],y+31);
        ctx.font='bold 12px Arial';ctx.fillText(n<0?'RIVAL':n===2?'DOBLE':'AFICIÓN',lanes[i],y+49);
      });
    }
    // The fan group is represented by simple original shirt tokens.
    const shown=Math.min(26,fans), cx=lanes[lane];
    for(let i=0;i<shown;i++){
      const dx=(i%5-2)*13, dy=Math.floor(i/5)*11;
      const px=cx+dx,py=hitY+17+dy;
      ctx.fillStyle='#fff';ctx.fillRect(px-5,py-6,10,13);ctx.fillStyle='#c92340';ctx.fillRect(px-3,py-6,3,13);ctx.fillRect(px+2,py-6,3,13);
    }
    ctx.fillStyle='#f8d6b0';ctx.beginPath();ctx.arc(cx,hitY-13,10,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.fillRect(cx-12,hitY-3,24,25);ctx.fillStyle='#cc183c';for(let i=0;i<3;i++)ctx.fillRect(cx-11+i*9,hitY-3,5,25);
    ctx.fillStyle='#15264d';ctx.fillRect(cx-10,hitY+22,20,6);ctx.fillStyle='#f9e2a6';ctx.font='bold 13px Arial';ctx.fillText('HORMIGA',cx,hitY-28);
    if(confetti){for(let i=0;i<55;i++){ctx.fillStyle=['#fff','#edcc75','#e93447'][i%3];ctx.fillRect((i*83)%W,(i*31)%H,5,11)}ctx.fillStyle='#111a2de5';ctx.fillRect(15,180,W-30,125);ctx.fillStyle='#ffe3a0';ctx.font='bold 35px Arial';ctx.fillText(fans>=70?'¡GOOOOL!':'¡Buen intento!',W/2,230);ctx.font='bold 18px Arial';ctx.fillText(fans+' aficionados',W/2,265)}
  }
  function showScore(){score.textContent=fans;progress.textContent=Math.min(row,rounds.length)+' / '+rounds.length;}
  function reset(){cancelAnimationFrame(frame);fans=1;lane=1;row=0;y=30;running=false;prev=0;confetti=false;showScore();status.textContent='Elige un carril: suma aficionados o duplica tu equipo.';start.textContent='Comenzar reto';start.disabled=false;paint();}
  function finish(){running=false;confetti=true;start.disabled=false;start.textContent='Jugar otra vez';status.textContent=fans>=70?'¡Gol de la Hormiga! Llevaste una gran afición al estadio.':'Reúne al menos 70 aficionados para el gol. ¡Puedes intentarlo otra vez!';paint();}
  function tick(now){
    if(!running || !dlg.open || gamePanel.hidden)return;
    if(!prev)prev=now;
    const dt=Math.min(40,now-prev);prev=now;y+=dt*(.145+row*.008);
    if(y+64>=hitY){const n=rounds[row][lane];fans=Math.max(1,n===2?fans*2:fans+n);status.textContent=n===2?'¡Doble de aficionados!':n>0?'¡Se unen '+n+' aficionados!':'El rival te quita '+(-n)+' aficionados.';row++;showScore();y=30;if(row>=rounds.length){finish();return;}}
    paint();frame=requestAnimationFrame(tick);
  }
  function move(n){lane=Math.max(0,Math.min(2,n));paint();}
  function selectTab(isGame){gamePanel.hidden=!isGame;videoPanel.hidden=isGame;playTab.setAttribute('aria-selected',String(isGame));videoTab.setAttribute('aria-selected',String(!isGame));if(isGame){video.pause();if(!running && !confetti)paint();}else{if(running){running=false;cancelAnimationFrame(frame);start.disabled=false;start.textContent='Reiniciar reto';status.textContent='Reto en pausa. Puedes reiniciarlo.';}}}
  function open(){clearTimeout(hoverTimer);if(dlg.open)return;allowHover=false;selectTab(true);reset();dlg.showModal();}
  trigger.addEventListener('click',open);
  trigger.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&allowHover)hoverTimer=setTimeout(open,650);});
  trigger.addEventListener('pointerleave',()=>{clearTimeout(hoverTimer);allowHover=true;});
  dlg.addEventListener('close',()=>{running=false;cancelAnimationFrame(frame);video.pause();allowHover=false;});
  document.querySelector('#hormigaClose').addEventListener('click',()=>dlg.close());
  playTab.addEventListener('click',()=>selectTab(true));videoTab.addEventListener('click',()=>selectTab(false));
  start.addEventListener('click',()=>{reset();running=true;start.disabled=true;status.textContent='¡Esquiva a los rivales y reúne 70 aficionados!';frame=requestAnimationFrame(tick);});
  document.querySelectorAll('[data-hormiga-lane]').forEach(b=>b.addEventListener('click',()=>move(Number(b.dataset.hormigaLane))));
  function drag(e){const rect=canvas.getBoundingClientRect();move(Math.max(0,Math.min(2,Math.floor((e.clientX-rect.left)/rect.width*3))))}
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag(e);});
  canvas.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'&&canvas.hasPointerCapture(e.pointerId))drag(e);});
  dlg.addEventListener('keydown',e=>{if(gamePanel.hidden)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(lane+(e.key==='ArrowLeft'?-1:1));}});
  reset();
})();
