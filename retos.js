'use strict';
(() => {
 const games={
   alvarado:{name:'Roberto Alvarado',title:'Regates del Piojo',image:'alvarado.jpg',team:'Chivas Guadalajara',kind:'dribble',description:'Deslízate al carril libre para superar a los defensores. Supera 10 oleadas con al menos 7 regates.',how:'Mueve al Piojo con el dedo, las flechas o los botones.'},
   rangel:{name:'Raúl Rangel',title:'El muro del Tala',image:'rangel.jpg',team:'Chivas Guadalajara',kind:'keeper',description:'¡Ataja los disparos! Reacciona a la zona iluminada antes de que el balón llegue a la portería. Consigue 5 de 8 atajadas.',how:'Toca la zona de la portería o usa las flechas para reaccionar.'},
   pedri:{name:'Pedri',title:'La visión de Pedri',image:'pedri.png',team:'FC Barcelona',kind:'memory',description:'Memoriza la secuencia de pases y repítela. Completa cuatro secuencias de dificultad creciente.',how:'Observa los pases iluminados y después toca los mismos compañeros en orden.'},
   raphinha:{name:'Raphinha',title:'El cañón de Raphinha',image:'raphinha.png',team:'FC Barcelona',kind:'precision',description:'Detén el indicador en la zona verde para ajustar el tiro. Marca al menos tres goles en cinco intentos.',how:'Pulsa Disparar cuando la barra blanca atraviese la zona verde; también funciona con espacio.'}
 };
 const requested=new URLSearchParams(location.search).get('jugador'),key=Object.hasOwn(games,requested)?requested:'alvarado',g=games[key];
 const $=s=>document.querySelector(s), field=$('#arcadeField'), controls=$('#arcadeControls'), start=$('#arcadeStart'), status=$('#arcadeStatus'), points=$('#arcadePoints'), round=$('#arcadeRound'), pointsLabel=$('#pointsLabel'), roundLabel=$('#roundLabel');
 $('#arcadeTitle').textContent=g.title;$('#arcadeName').textContent=g.name+' · '+g.team;$('#arcadePortrait').src=g.image;$('#arcadePortrait').alt=g.name;$('#arcadeDescription').textContent=g.description;$('#arcadeHow').textContent=g.how;document.title=g.title+' · Feliz Navidad, Katy';if(g.team==='FC Barcelona')document.body.classList.add('barca');
 let active=false, timers=[], raf=0, score=0, stage=0, generation=0, handler=()=>{}, goal=0;
 const say=t=>status.textContent=t;
 function later(fn,ms){const gen=generation;let id=setTimeout(()=>{if(gen===generation)fn()},ms);timers.push(id);return id}
 function clear(){generation++;timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);active=false;field.classList.remove('win');}
 function update(text){points.textContent=score;round.textContent=text}
 function end(won,txt){clear();field.classList.toggle('win',won);if(won){window.KatyMission?.complete(Object.hasOwn(games,key)?key:"alvarado");txt+=" · ✓ Misión completada. Puedes volver a la misión.";}say(txt);start.disabled=false;start.textContent='Jugar otra vez';}
 function buttons(names,fn){controls.innerHTML='';names.forEach((n,i)=>{let b=document.createElement('button');b.type='button';b.textContent=n;b.addEventListener('click',()=>fn(i));controls.appendChild(b)})}
 function lanes(fn){buttons(['← Izquierda','↑ Centro','Derecha →'],fn);handler=e=>{const k={'ArrowLeft':0,'ArrowUp':1,'ArrowRight':2,'1':0,'2':1,'3':2}[e.key];if(k!==undefined){e.preventDefault();fn(k)}};}
 const pos=[16.66,50,83.33],rand=n=>Math.floor(Math.random()*n);
 function initDribble(){
   let lane=1,safe=0,y=-55,last=0,lastSafe=-1;
   field.innerHTML='<div class="lane-lines"><i></i><i></i><i></i></div><div class="runner-obstacles"></div><img class="runner-player" alt="Piojo" src="'+g.image+'"><span class="runner-ball">⚽</span>';
   const obstacles=field.querySelector('.runner-obstacles'),player=field.querySelector('.runner-player'),ball=field.querySelector('.runner-ball');
   function move(n){lane=n;player.style.left=pos[n]+'%';ball.style.left=pos[n]+'%'}
   lanes(move);field.onpointerdown=e=>{const r=field.getBoundingClientRect();move(Math.max(0,Math.min(2,Math.floor((e.clientX-r.left)/r.width*3))))};field.onpointermove=e=>{if(e.buttons){field.onpointerdown(e)}};
   function newRow(){safe=rand(3);if(safe===lastSafe)safe=(safe+1+rand(2))%3;lastSafe=safe;obstacles.innerHTML=pos.map((_,i)=>'<span class="'+(i===safe?'safe':'')+'">'+(i===safe?'✓':'◆')+'</span>').join('');y=-55;obstacles.style.transform='translateY(-55px)'}
   function tick(now){if(!active)return;if(!last)last=now;let dt=Math.min(45,now-last);last=now;y+=dt*(.12+stage*.007);obstacles.style.transform='translateY('+y+'px)';if(y+48>=field.clientHeight-58){stage++;if(lane===safe){score++;say('¡Gran regate!')}else say('El defensor te cerró el paso.');update(stage+' / 10');if(stage===10){end(score>=7,score>=7?'¡Regate maestro! '+score+' de 10.':'Lograste '+score+' de 10. Intenta superar 7.');return;}newRow()}raf=requestAnimationFrame(tick)}
   pointsLabel.textContent='Regates';roundLabel.textContent='Oleada';update('0 / 10');newRow();move(1);say('Selecciona el carril con la marca verde.');return()=>{active=true;last=0;raf=requestAnimationFrame(tick)};
 }
 function initKeeper(){
   let lane=1,target=0,waiting=false,deadline=0;
   field.innerHTML='<div class="goal-frame"><button class="goal-target" aria-label="Izquierda">1</button><button class="goal-target" aria-label="Centro">2</button><button class="goal-target" aria-label="Derecha">3</button></div><img class="keeper-player" src="'+g.image+'" alt="Tala Rangel"><span class="incoming-ball">⚽</span>';
   const zones=[...field.querySelectorAll('.goal-target')],player=field.querySelector('.keeper-player'),ball=field.querySelector('.incoming-ball');
   function resolve(saved){if(!waiting)return;waiting=false;clearTimeout(deadline);if(saved)score++;stage++;update(stage+' / 8');say(saved?'¡ATAJADA!':'¡Gol del rival!');zones.forEach(x=>x.classList.remove('hot'));if(stage===8){later(()=>end(score>=5,score>=5?'¡El Tala es un muro! '+score+' atajadas.':'Conseguiste '+score+' atajadas. Necesitas 5.'),550);return}later(next,720)}
   function move(n){lane=n;player.style.left=pos[n]+'%';if(waiting)resolve(n===target)}
   lanes(move);zones.forEach((b,i)=>b.addEventListener('click',()=>move(i)));
   function next(){if(!active)return;ball.classList.remove('in-flight');ball.style.transition='none';ball.style.left='50%';zones.forEach(z=>z.classList.remove('hot'));say('¡Prepárate!');later(()=>{target=rand(3);waiting=true;zones[target].classList.add('hot');ball.style.transition='';ball.style.left=pos[target]+'%';ball.classList.add('in-flight');say('¡ATAJA AHORA!');deadline=later(()=>resolve(false),Math.max(550,1000-stage*50));},500+rand(450))}
   pointsLabel.textContent='Atajadas';roundLabel.textContent='Tiros';update('0 / 8');say('Pulsa comenzar y reacciona a la zona iluminada.');return()=>{active=true;next()};
 }
 function initMemory(){
   let sequence=[],answer=0,accept=false,tiles;
   field.innerHTML='<div class="pass-field">'+['Defensa','Interior','Extremo','Delantero'].map((n,i)=>'<button class="pass-tile" data-i="'+i+'"><span>'+ (i+1) +'</span><small>'+n+'</small></button>').join('')+'</div>';
   tiles=[...field.querySelectorAll('.pass-tile')];controls.innerHTML='';
   function flash(i,cls='active'){tiles[i].classList.add(cls);later(()=>tiles[i].classList.remove(cls),380)}
   function show(){answer=0;accept=false;tiles.forEach(b=>b.disabled=true);say('Memoriza la secuencia…');sequence=Array.from({length:stage+3},()=>rand(4));sequence.forEach((n,i)=>later(()=>flash(n),700+i*690));later(()=>{if(!active)return;tiles.forEach(b=>b.disabled=false);accept=true;say('¡Ahora repite los '+sequence.length+' pases!')},850+sequence.length*690)}
   function hit(i){if(!active||!accept)return;if(i!==sequence[answer]){accept=false;flash(i,'error');say('Pase incorrecto. Observa una secuencia nueva.');later(show,900);return}flash(i,'correct');answer++;say('Pase '+answer+' de '+sequence.length);if(answer===sequence.length){accept=false;score++;stage++;update(stage+' / 4');if(stage===4){later(()=>end(true,'¡Visión perfecta! Completaste las cuatro secuencias.'),500);return}later(show,850)}}
   tiles.forEach((t,i)=>t.addEventListener('click',()=>hit(i)));handler=e=>{const i=Number(e.key)-1;if(i>=0&&i<4&&Number.isInteger(i))hit(i)};
   pointsLabel.textContent='Secuencias';roundLabel.textContent='Nivel';update('0 / 4');say('Pulsa comenzar para ver la primera secuencia.');return()=>{active=true;show()};
 }
 function initPrecision(){
   let meterPos=0, zoneLeft=0, width=27, phase=0,last=0,shooting=false,shotButton;
   field.innerHTML='<div class="precision-field"><div class="precision-goal"></div><div class="precision-ball">⚽</div><div class="meter"><span class="meter-zone"></span><span class="meter-pointer"></span></div></div>';
   const zone=field.querySelector('.meter-zone'),pointer=field.querySelector('.meter-pointer'),ball=field.querySelector('.precision-ball'),net=field.querySelector('.precision-goal');
   function resetZone(){width=Math.max(15,28-stage*3);zoneLeft=12+rand(Math.floor(76-width));zone.style.left=zoneLeft+'%';zone.style.width=width+'%';net.style.setProperty('--zone-left',zoneLeft+'%');ball.classList.remove('kick');phase=0;meterPos=0;last=0;shooting=false;shotButton.disabled=false;}
   function tick(now){if(!active)return;if(!last)last=now;const dt=Math.min(50,now-last);last=now;if(!shooting){phase+=dt*(.085+stage*.013);meterPos=100-Math.abs((phase%200)-100);pointer.style.left=meterPos+'%'}raf=requestAnimationFrame(tick)}
   function shoot(){if(!active||shooting)return;shooting=true;shotButton.disabled=true;const good=meterPos>=zoneLeft&&meterPos<=zoneLeft+width;ball.classList.add('kick');if(good)score++;stage++;update(stage+' / 5');say(good?'¡GOLAZO! Tiro preciso.':'¡Fuera! Ajusta mejor el momento.');if(stage===5){later(()=>end(score>=3,score>=3?'¡Raphinha imparable! '+score+' golazos.':'Marcaste '+score+'. Necesitas 3.'),650);return}later(resetZone,800)}
   buttons(['⚽ Disparar'],shoot);shotButton=controls.querySelector('button');handler=e=>{if(e.code==='Space'){e.preventDefault();shoot()}};field.querySelector('.meter').addEventListener('pointerdown',shoot);
   pointsLabel.textContent='Goles';roundLabel.textContent='Tiros';update('0 / 5');say('Espera a que el indicador entre en la zona verde.');resetZone();return()=>{active=true;raf=requestAnimationFrame(tick)}
 }
 const init={dribble:initDribble,keeper:initKeeper,memory:initMemory,precision:initPrecision}[g.kind];
 let launch=init();
 start.addEventListener('click',()=>{clear();score=0;stage=0;field.onpointerdown=null;field.onpointermove=null;launch=init();start.disabled=true;start.textContent='En juego';launch()});
 window.addEventListener('keydown',e=>{if(active)handler(e)});window.addEventListener('pagehide',clear);
})();
