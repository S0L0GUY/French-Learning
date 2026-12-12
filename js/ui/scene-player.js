/* Plays a mini-scene line by line */
/* ---------- scene player ---------- */
function struggle(s,fr){for(const[k]of s.keys){if(fr&&!fr.toLowerCase().includes(k.toLowerCase()))continue;const p=P(norm(k));p.m=Math.max(0,p.m-0.02)}save()}
async function playScene(el,it){
 const token={};el._token=token;const s=it.scene;const stage=el.querySelector('.stage');stage.innerHTML='';
 it.startT=performance.now();it.playing=true;
 const hint=el.querySelector('.hint');hint.className='hint';hint.textContent=s.lvl>=9?'Try it without English first. Tap a bubble if you need help.':'Tap a bubble to see it in English';
 await wait(350);
 for(const[who,fr,en]of s.lines){
  if(el._token!==token)return;
  const b=document.createElement('button');b.className='bubble s'+who;
  b.innerHTML=`<span class="fr">${nb(fr)}</span><span class="en">${esc(en)}</span>`;
  b.onclick=()=>{const on=b.classList.toggle('show-en');if(on)struggle(s,fr);if(!it.playing)speak(fr,s.lvl,s.chars[who],who)};
  stage.appendChild(b);
  const a=el.querySelector('.a'+who);a.classList.add('talk');
  await speak(fr,s.lvl,s.chars[who],who);a.classList.remove('talk');
  if(el._token!==token)return;
  await wait(S.slow?800:450);
 }
 if(el._token!==token)return;
 it.playing=false;hint.className='hint go';hint.textContent='Swipe up for more ↑';
 if(!it.done){it.done=true;const r=SC(s.id);r.views++;
  for(const[fr]of s.keys){const p=P(norm(fr));p.seen++;if(p.m<0.35)p.m=Math.min(0.35,p.m+0.12)}
  S.xp+=2;save();updateHud();checkLevelUp()}
}
