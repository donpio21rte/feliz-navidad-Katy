const snow=document.querySelector('.snow');
if(snow&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
for(let i=0;i<52;i++){const f=document.createElement('span');f.className='flake';f.style.cssText='--x:'+Math.random()*100+'%;--sz:'+(1.2+Math.random()*3.1)+'px;--dur:'+(10+Math.random()*16)+'s;--delay:-'+Math.random()*22+'s;--op:'+(0.2+Math.random()*.5)+';--drift:'+(-50+Math.random()*100)+'px';snow.append(f)}
}
const gift=document.querySelector('#gift');
if(gift){document.querySelector('#openGift').addEventListener('click',()=>gift.showModal());for(const id of ['closeGift','done'])document.getElementById(id).addEventListener('click',()=>gift.close());gift.addEventListener('click',e=>{if(e.target===gift){const r=gift.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)gift.close()}})}
