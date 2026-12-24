'use strict';
(() => {
const catalog={
  hormiga:{title:'Ritmo rojiblanco',src:'hormiga-soundtrack.mp3'},
  alvarado:{title:'Regate eléctrico',src:'alvarado-soundtrack.mp3'},
  rangel:{title:'Reflejos de acero',src:'rangel-soundtrack.mp3'},
  lamine:{title:'Presión de campeón',src:'lamine-soundtrack.mp3'},
  pedri:{title:'Visión y calma',src:'pedri-soundtrack.mp3'},
  raphinha:{title:'Pulso de gol',src:'raphinha-soundtrack.mp3'}
};
const selected=new URLSearchParams(location.search).get('jugador');
const gameKey=document.body.classList.contains('hormiga-page')?'hormiga':document.body.classList.contains('game-page')?'lamine':document.body.classList.contains('arcade-page')?(Object.hasOwn(catalog,selected)&&['alvarado','rangel','pedri','raphinha'].includes(selected)?selected:'alvarado'):null;
const gameSound=Boolean(gameKey);
const tracks=gameSound?[catalog[gameKey]]:[{title:'Navidad en el estadio',src:'navidad-estadio.mp3'},{title:'Noche de luces',src:'noche-de-luces.mp3'}];
const storageKey=gameSound?'katy-'+gameKey+'-music-v1':'katy-holiday-music-v1';
let prefs={index:0,volume:.35,time:0,wanted:false,chosen:false};try{const saved=JSON.parse(sessionStorage.getItem(storageKey)||'{}');prefs={...prefs,...saved};}catch{}
prefs.index=Number.isInteger(prefs.index)&&prefs.index>=0&&prefs.index<tracks.length?prefs.index:0;
prefs.volume=Number.isFinite(prefs.volume)?Math.max(0,Math.min(1,prefs.volume)):.35;
prefs.time=Number.isFinite(prefs.time)&&prefs.time>=0?prefs.time:0;
let wanted=Boolean(prefs.wanted), chosen=Boolean(prefs.chosen), videoPlaying=false, savedAt=0;
const root=document.createElement('aside');root.className='holiday-player';root.setAttribute('aria-label',gameSound?'Música del minijuego':'Música de Navidad');
root.innerHTML='<div class="holiday-panel" id="holidayPanel" hidden><p class="holiday-title" id="holidayTitle"></p><div class="holiday-row"><label for="holidayVolume">Volumen</label><input id="holidayVolume" type="range" min="0" max="100" value="35"></div><div class="holiday-row"><span id="holidayIndex"></span><button class="holiday-next" type="button" id="holidayNext">Siguiente pista →</button></div><p class="holiday-info">Música instrumental original de Navidad.</p></div><div class="holiday-main"><button class="holiday-play" type="button" id="holidayToggle" aria-label="Activar música de Navidad"><span id="holidayIcon" aria-hidden="true">▶</span><span id="holidayLabel">Música navideña</span></button><button type="button" class="holiday-expand" id="holidayExpand" aria-expanded="false" aria-controls="holidayPanel" aria-label="Opciones de música">♫</button></div><audio id="holidayAudio" preload="none" playsinline></audio>';
document.body.appendChild(root);
const audio=root.querySelector('audio'), btn=root.querySelector('#holidayToggle'), icon=root.querySelector('#holidayIcon'), label=root.querySelector('#holidayLabel'), next=root.querySelector('#holidayNext'), volume=root.querySelector('#holidayVolume'), title=root.querySelector('#holidayTitle'), index=root.querySelector('#holidayIndex'), panel=root.querySelector('#holidayPanel'), expand=root.querySelector('#holidayExpand');
let seekTo=prefs.time;audio.volume=prefs.volume;volume.value=Math.round(prefs.volume*100);
function save(){try{sessionStorage.setItem(storageKey,JSON.stringify({index:prefs.index,volume:prefs.volume,time:Number.isFinite(audio.currentTime)?audio.currentTime:0,wanted,chosen}));}catch{}}
function update(){const playing=!audio.paused&&!audio.ended;icon.textContent=playing?'Ⅱ':'▶';label.textContent=playing?'Pausar música':gameSound?'Soundtrack':'Música navideña';btn.setAttribute('aria-label',playing?(gameSound?'Pausar soundtrack':'Pausar música de Navidad'):(gameSound?'Activar soundtrack':'Activar música de Navidad'));title.textContent=tracks[prefs.index].title;index.textContent=(prefs.index+1)+' de '+tracks.length;}
function loadTrack(time=0){seekTo=time;audio.src=tracks[prefs.index].src;update();}
audio.addEventListener('loadedmetadata',()=>{if(seekTo>0&&seekTo<audio.duration)audio.currentTime=seekTo;seekTo=0;});
async function play(){if(videoPlaying)return;try{await audio.play();}catch{/* Browsers may require a new user gesture on navigation. */}update();}
if(gameSound){audio.loop=true;next.hidden=true;root.querySelector('.holiday-info').textContent='Soundtrack instrumental original de este minijuego.';const startSound=()=>{if(!chosen){wanted=true;if(audio.paused)play();save();}};document.querySelector('#hormigaStart,#arcadeStart')?.addEventListener('click',startSound);if(gameKey==='lamine'){document.querySelectorAll('.direction').forEach(button=>button.addEventListener('click',startSound));document.addEventListener('keydown',e=>{if(['1','2','3'].includes(e.key)&&!e.repeat)startSound();});}}
btn.addEventListener('click',()=>{chosen=true;if(!audio.paused){wanted=false;audio.pause();}else{wanted=true;videoPlaying=[...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);if(videoPlaying){document.querySelectorAll('video').forEach(v=>v.pause());videoPlaying=false;}play();}save();update();});
next.addEventListener('click',()=>{prefs.index=(prefs.index+1)%tracks.length;loadTrack();if(wanted)play();save();});
volume.addEventListener('input',()=>{prefs.volume=Number(volume.value)/100;audio.volume=prefs.volume;save();});
expand.addEventListener('click',()=>{panel.hidden=!panel.hidden;expand.setAttribute('aria-expanded',String(!panel.hidden));});
audio.addEventListener('ended',()=>{prefs.index=(prefs.index+1)%tracks.length;loadTrack();if(wanted)play();save();});audio.addEventListener('play',update);audio.addEventListener('pause',update);
audio.addEventListener('timeupdate',()=>{if(Date.now()-savedAt>2500){savedAt=Date.now();save();}});
document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement){videoPlaying=true;audio.pause();}},true);
function resumeIfNoVideo(){videoPlaying=[...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);if(!videoPlaying&&wanted)play();}
document.addEventListener('pause',e=>{if(e.target instanceof HTMLVideoElement)resumeIfNoVideo();},true);document.addEventListener('ended',e=>{if(e.target instanceof HTMLVideoElement)resumeIfNoVideo();},true);
window.addEventListener('pagehide',save);loadTrack(seekTo);if(wanted)play();
})();
