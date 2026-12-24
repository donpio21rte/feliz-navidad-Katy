'use strict';
(() => {
  const key='katy-mision-navidad-v1';
  const tasks=[
    {id:'hormiga',name:'Armando González',goal:'Supera 8 niveles de supervivencia',href:'hormiga.html'},
    {id:'alvarado',name:'Roberto Alvarado',goal:'7 regates de 10',href:'retos.html?jugador=alvarado'},
    {id:'rangel',name:'Raúl Rangel',goal:'5 atajadas de 8',href:'retos.html?jugador=rangel'},
    {id:'pedri',name:'Pedri',goal:'4 secuencias de pases',href:'retos.html?jugador=pedri'},
    {id:'raphinha',name:'Raphinha',goal:'3 goles de 5 tiros',href:'retos.html?jugador=raphinha'}
  ];
  const HORMIGA_LEVELS=8;
  const finalTask={id:'lamine',name:'Lamine Yamal',goal:'Marca 3 penaltis',href:'juego.html'};
  let memory={};
  function read(){
    const out={...memory};
    for(const type of ['localStorage','sessionStorage']){
      try{const saved=JSON.parse(window[type].getItem(key)||'{}'); for(const t of [...tasks,finalTask])if(saved[t.id]===true)out[t.id]=true;}catch{}
    }
    return out;
  }
  const ready=()=>tasks.every(t=>read()[t.id]===true);
  const won=()=>ready()&&read().lamine===true;
  function complete(id){
    if(![...tasks,finalTask].some(t=>t.id===id)||(id==='lamine'&&!ready()))return false;
    const state=read();state[id]=true;memory=state;
    let persisted=false;for(const type of ['localStorage','sessionStorage'])try{window[type].setItem(key,JSON.stringify(state));persisted=true;}catch{}
    render();
    if(!persisted)document.querySelectorAll('[data-mission-storage]').forEach(el=>{el.hidden=false});
    return true;
  }
  function render(){
    const state=read(), count=tasks.filter(t=>state[t.id]).length, unlocked=count===tasks.length, finished=unlocked&&state.lamine===true, total=count+(finished?1:0);
    const next=finished?'katy.html':unlocked?'juego.html':tasks.find(t=>!state[t.id]).href;
    const action=finished?'Abrir mi carta':unlocked?'Jugar el reto final':'Continuar misión';
    for(const el of document.querySelectorAll('[data-mission-board]')){
      el.innerHTML='<div class="mission-top"><div><div class="mission-kicker">✦ MISIÓN NAVIDEÑA</div><h2>Conquista los seis retos, Katy.</h2><p>Completa primero los cinco minijuegos. Después podrás desafiar a Lamine y abrir tu carta sorpresa.</p></div><div class="mission-counter"><strong>'+total+'/6</strong><span>retos superados</span></div></div><progress value="'+total+'" max="6" aria-label="Progreso de la misión"></progress><div class="mission-list">'+[...tasks,finalTask].map(t=>{
        const isFinal=t.id==='lamine',done=isFinal?finished:state[t.id]===true,locked=isFinal&&!unlocked;
        return '<a class="mission-task '+(done?'is-done':locked?'is-locked':'')+'" href="'+(locked?'index.html#jugadores':t.href)+'"><span class="mission-icon" aria-hidden="true">'+(done?'✓':locked?'🔒':'⚽')+'</span><span><b>'+t.name+'</b><small>'+t.goal+'</small></span><span class="mission-state">'+(done?'Superado':locked?'Bloqueado':'Jugar →')+'</span></a>';
      }).join('')+'</div><div class="mission-bottom"><p>'+ (finished?'¡Misión cumplida! Tu carta navideña ya está disponible.':unlocked?'¡Cinco retos superados! El desafío final está desbloqueado.':'La carta permanecerá cerrada hasta que ganes los seis retos.')+'</p><a class="button primary" href="'+next+'">'+action+' ✦</a></div><p hidden data-mission-storage>Activa el almacenamiento del navegador para guardar el progreso al cambiar de página.</p>';
    }
    for(const el of document.querySelectorAll('[data-mission-card]')){
      const id=el.dataset.missionCard, done=id==='lamine'?finished:state[id]===true, locked=id==='lamine'&&!unlocked;
      el.textContent=done?'✓ Reto superado':locked?'🔒 Bloqueado':'Reto pendiente';el.className='mission-card-status '+(done?'is-done':locked?'is-locked':'');
    }
    for(const el of document.querySelectorAll('[data-mission-lamine]')){
      el.href=unlocked?'juego.html':'index.html#jugadores';
      if(el.classList.contains('hormiga-trigger')){el.setAttribute('aria-label',unlocked?'Jugar Penaltis con Lamine Yamal':'Lamine Yamal bloqueado: completa los otros cinco retos');const label=el.querySelector('span');if(label)label.textContent=unlocked?'Jugar ✦':'🔒 Bloqueado';}
      else el.textContent=unlocked?'Penaltis →':'🔒 Completa los 5 retos';
    }
    for(const el of document.querySelectorAll('[data-mission-gift]')){
      el.href=finished?'katy.html':unlocked?'juego.html':'index.html#jugadores';
      const label=el.querySelector('[data-mission-gift-label]')||el;
      label.textContent=finished?'Abrir mi carta ✦':unlocked?'Jugar el reto final ✦':el.hasAttribute('data-mission-reward-link')?'🔒 Carta bloqueada':'Comenzar misión ✦';
    }
    for(const el of document.querySelectorAll('[data-mission-game]')){
      const id=el.dataset.missionGame,actual=id==='arcade'?new URLSearchParams(location.search).get('jugador')||'alvarado':id,done=state[actual]===true;
      const t=tasks.find(t=>t.id===actual)||tasks[1];
      el.innerHTML='<div><b>'+(done?'✓ Reto superado':'Misión: '+t.goal)+'</b><small>'+total+' de 6 retos completados</small></div><a href="'+(done&&unlocked?'juego.html':'index.html#jugadores')+'">'+(done&&unlocked?'Reto final →':'Ver misión →')+'</a><span hidden data-mission-storage>Activa el almacenamiento para guardar el progreso.</span>';
      el.classList.toggle('is-done',done);
    }
    const game=document.querySelector('#missionFinalGame'), lockdown=document.querySelector('#missionFinalLocked');
    if(game){game.hidden=!unlocked;lockdown.hidden=unlocked;}
    const lockedLetter=document.querySelector('#missionLetterLocked'), letter=document.querySelector('#missionLetter'), template=document.querySelector('#missionLetterTemplate');
    if(letter){lockedLetter.hidden=finished;if(finished&&!letter.hasChildNodes())letter.append(template.content.cloneNode(true));if(!finished)letter.replaceChildren();letter.hidden=!finished;}
  }
  window.KatyMission={complete,ready,won,HORMIGA_LEVELS};
  render();
  window.addEventListener('pageshow',render);
  window.addEventListener('storage',render);
})();
