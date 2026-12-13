/* Card rendering + feed scrolling/activation */
/* ---------- feed / rendering ---------- */
function setGrad(el,l){const L=LEVELS[l]||LEVELS[1];el.style.setProperty('--g1',L.g[0]);el.style.setProperty('--g2',L.g[1])}
function render(it){
 const el=document.createElement('section');el.className='card '+it.type;
 if(it.type==='intro'){
  setGrad(el,S.level);el.classList.add('center');
  const back=S.started;
  el.innerHTML=back?`<div class="logo">🥐</div><h1>Bon retour !</h1><p>Welcome back. You're on <b>level ${S.level}: ${esc(LEVELS[S.level].name)}</b>.</p>
   <div class="how"><div>⭐ ${S.xp} XP &nbsp;·&nbsp; 🔥 ${S.streak}-day streak</div><div>📚 ${Object.values(S.ph).filter(p=>p.m>=0.6).length} phrases mastered out of ${Object.keys(PH).length}</div></div>
   <button class="cta">Continuer 🔊</button><br><button class="cta2" data-modes>🎯 Practice modes</button><p class="small">Swipe up, scroll, or press ↓</p>`
  :`<div class="logo">🥐</div><h1>Petit à Petit</h1><p>Learn French the way you scroll: one tiny scene at a time.</p>
   <div class="how"><div>👆 <b>Swipe up</b> for the next scene</div><div>💬 <b>Tap a bubble</b> to see it in English</div><div>⚡ Quick quizzes pop up. The feed learns what you find hard and gets harder as you improve.</div></div>
   <button class="cta">Je débute 🔊 <span style="font-weight:500">(I'm a total beginner)</span></button><br><button class="cta2" id="knowSome">I already know some French →</button><br><button class="cta2" data-modes>🎯 Practice modes: days, months, numbers, verbs</button><p class="small">Turn your sound on. 12 levels, from your first “bonjour” to advanced (A1 → C1). Progress saves on this device.</p>`;
  el.querySelector('.cta').onclick=()=>{S.started=true;save();speak(back?'On continue !':"C'est parti !");next()};
  const ks=el.querySelector('#knowSome');if(ks)ks.onclick=openPicker;
  el.querySelectorAll('[data-modes]').forEach(b=>b.onclick=openModes);
 }else if(it.type==='scene'){
  const s=it.scene;setGrad(el,s.lvl);if(s.lvl>=9)el.classList.add('immersive');
  const tag=it.reason==='peek'?'<span class="tag peek">👀 Sneak peek: level '+s.lvl+'</span>':it.reason==='review'?'<span class="tag review">🔁 Review</span>':'<span class="tag">✨ New</span>';
  el.innerHTML=`<div class="place" aria-hidden="true">${s.place}</div>
   <div class="head">${tag}<span class="tag">Niv. ${s.lvl}</span><h2>${esc(s.title)}</h2></div>
   <div class="stage" aria-live="polite"></div>
   <div class="actors" aria-hidden="true"><span class="actor a0">${s.chars[0]}</span><span class="actor a1">${s.chars[1]}</span></div>
   <div class="caption"><div class="hint">${s.lvl>=9?'Try it without English first. Tap a bubble if you need help.':'Tap a bubble to see it in English'}</div><div class="chips">${s.keys.map(([fr,en])=>`<button class="kchip" data-fr="${esc(fr)}"><b>${nb(fr)}</b><span>${esc(en)}</span></button>`).join('')}</div></div>
   <div class="rail">
    <div class="rb"><button class="rbtn like${SC(s.id).liked?' on':''}" aria-label="Like">${SC(s.id).liked?'❤️':'🤍'}</button>Like</div>
    <div class="rb"><button class="rbtn replay" aria-label="Replay scene">🔁</button>Replay</div>
    ${hasSR()?'<div class="rb"><button class="rbtn shadow" aria-label="Shadow: repeat each line out loud">🗣️</button>Shadow</div>':''}
    <div class="rb"><button class="rbtn slow${S.slow?' on':''}" aria-label="Slow voice">🐢</button>Slow</div>
    <div class="rb"><button class="rbtn tr" aria-label="Show all translations">🌐</button>English</div>
   </div>`;
  el.querySelectorAll('.kchip').forEach(b=>b.onclick=()=>{b.classList.add('rev');speak(b.dataset.fr,s.lvl)});
  el.querySelector('.like').onclick=e=>{const r=SC(s.id);r.liked=!r.liked;save();e.currentTarget.classList.toggle('on',r.liked);e.currentTarget.textContent=r.liked?'❤️':'🤍';if(r.liked)toast('Liked: more like this ❤️')};
  const sh=el.querySelector('.shadow');if(sh)sh.onclick=()=>shadowScene(el,it);
  el.querySelector('.replay').onclick=()=>{const r=SC(s.id);r.replays++;for(const[fr]of s.keys){const p=P(norm(fr));p.m=Math.max(0,p.m-0.03)}save();playScene(el,it)};
  el.querySelector('.slow').onclick=()=>{S.slow=!S.slow;save();document.querySelectorAll('.rbtn.slow').forEach(b=>b.classList.toggle('on',S.slow));toast(S.slow?'🐢 Slow voice on':'Normal speed')};
  el.querySelector('.tr').onclick=e=>{const on=el.classList.toggle('all-en');e.currentTarget.classList.toggle('on',on);if(on)struggle(s,null)};
 }else if(it.type==='quiz'){
  el.innerHTML=`<div class="qtag">⚡ Quick check</div><div class="qbox"><div class="qtitle">Loading…</div></div>`;
 }else if(it.type==='levelup'){
  setGrad(el,it.level);el.classList.add('center');const L=LEVELS[it.level];
  el.innerHTML=`<div class="logo">🎉</div><h2>Niveau ${it.level} débloqué !</h2><p><b>${esc(L.name)}</b> · ${esc(L.en)} · ${L.cefr}</p>
   <p>You've mastered most of level ${it.level-1}. Harder scenes are now coming into your feed, and older phrases will still pop up for review.</p>
   <button class="cta">Allons-y ! →</button>`;
  el.querySelector('.cta').onclick=next;
 }else if(it.type==='grammar'){
  const g=it.g;setGrad(el,g.lvl);
  el.innerHTML=`<div class="qtag">📖 Grammar bite · Niv. ${g.lvl}</div><h2>${esc(g.title)}</h2><div class="rule">${g.rule}</div>
   <div class="gexs">${g.ex.map(([fr,en])=>`<button class="gex" data-fr="${esc(fr)}">${nb(fr)}<span>${esc(en)}</span></button>`).join('')}</div>
   <p class="small" style="margin-top:14px">Saved to your grammar notebook (⚙️). Swipe up ↑</p>`;
  el.querySelectorAll('.gex').forEach(b=>b.onclick=()=>speak(b.dataset.fr,g.lvl));
 }else if(it.type==='modeintro'){
  const M=MODES[it.mode];el.classList.add('center');el.style.setProperty('--g1',M.g[0]);el.style.setProperty('--g2',M.g[1]);
  let extra='';
  if(it.mode==='conj'){const ts=MODEGEN.conj.tenses();extra=`<p class="small" style="opacity:1!important">Tenses to practise (tap to toggle):</p><div class="chipsel">${TENSES.map(t=>`<button data-t="${t.id}" class="${ts.includes(t.id)?'on':''}">${t.name}</button>`).join('')}</div><p class="small">Verbs unlocked: ${MODEGEN.conj.nVerbs()} / ${VERBS.length}. New verbs unlock as you improve.</p>`}
  if(it.mode==='numbers'){extra=`<p class="small">Unlocked so far: up to ${NUM_TIERS[MODEGEN.numbers.tier()].name}</p>`}
  el.innerHTML=`<div class="logo">${M.icon}</div><h1 style="font-size:34px">${esc(M.fr)}</h1><p><b>${esc(M.name)}</b></p><p>${esc(M.how)}</p>${extra}
   <div class="how"><div>📊 ${Math.round(modeProgress(it.mode)*100)}% mastered</div></div>
   <button class="cta">Commencer →</button><br><button class="cta2" data-back>← Back to main feed</button><br><button class="cta2" data-modes>Other modes</button>`;
  el.querySelector('.cta').onclick=next;el.querySelector('[data-back]').onclick=()=>setMode('feed');el.querySelector('[data-modes]').onclick=openModes;
  el.querySelectorAll('.chipsel button').forEach(b=>b.onclick=()=>{const ts=MODEGEN.conj.tenses();const id=b.dataset.t;const i=ts.indexOf(id);if(i>=0){if(ts.length>1)ts.splice(i,1)}else ts.push(id);b.classList.toggle('on',ts.includes(id));save();
   const pos=items.indexOf(it);for(const x of items.splice(pos+1)){io.unobserve(x.el);x.el.remove()}ensureAhead()});
 }else if(it.type==='learn'){
  const L=it.learn;const M=MODES[S.mode]||MODES.days;el.style.setProperty('--g1',M.g[0]);el.style.setProperty('--g2',M.g[1]);el.classList.add('grammar');
  const one=L.playAll||L.rows.length<5;
  el.innerHTML=`<div class="qtag">📘 Learn</div><h2>${esc(L.title)}</h2><div class="lsub">${esc(L.sub)}</div>
   <div class="lgrid${one?' one':''}">${L.rows.map(([a,b],i)=>`<button class="gex" data-i="${i}">${nb(a)}${b?`<span>${esc(b)}</span>`:''}</button>`).join('')}</div>
   ${L.playAll?'<button class="cta2" data-play>▶️ Play all</button>':''}
   <div class="rule" style="margin-top:10px">${L.note}</div><p class="small" style="margin-top:12px">Swipe up to practise ↑</p>`;
  el.querySelectorAll('.gex').forEach(b=>b.onclick=()=>{const r=L.rows[+b.dataset.i];speak(speakable(L.swap?r[1]:r[0]))});
  const pa=el.querySelector('[data-play]');if(pa)pa.onclick=()=>playAll(L.rows,pa);
 }else if(it.type==='finale'){
  setGrad(el,MAXLVL);el.classList.add('center');
  el.innerHTML=`<div class="logo">🏆</div><h2>Félicitations !</h2><p>You've worked through all ${MAXLVL} levels, from “bonjour” to debating in French.</p>
   <div class="how"><div>🔁 Keep scrolling. The feed will keep reviewing your weakest phrases.</div><div>🎧 Next step to fluency: French podcasts, series with French subtitles, and real conversations.</div></div>
   <button class="cta">On continue ! →</button>`;
  el.querySelector('.cta').onclick=next;
 }else if(it.type==='tip'){
  setGrad(el,S.level);el.classList.add('center');const t=it.tip;
  el.innerHTML=`<div class="qtag">💡 Petit conseil</div><div class="tipfr">${esc(t.fr)}</div><p>${t.text}</p><p class="small">Swipe up ↑</p>`;
  el.querySelector('.tipfr').onclick=()=>speak(t.fr);
 }
 return el;
}
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&e.intersectionRatio>=0.6)onActivate(e.target)},{root:feedEl,threshold:[0.6]});
function mount(it,el){el._item=it;it.el=el;io.observe(el)}
function append(it){const el=render(it);items.push(it);feedEl.appendChild(el);mount(it,el)}
function insertAfterActive(it){const el=render(it);const pos=activeEl?items.indexOf(activeEl._item):-1;items.splice(pos+1,0,it);if(activeEl)activeEl.after(el);else feedEl.prepend(el);mount(it,el)}
function ensureAhead(){const pos=activeEl?items.indexOf(activeEl._item):0;while(items.length-1-pos<3)append(generateNext())}
function go(d){if(!activeEl)return;const n=items[items.indexOf(activeEl._item)+d];if(n)feedEl.scrollTo({top:n.el.offsetTop,behavior:'smooth'})}
const next=()=>go(1),prev=()=>go(-1);

function onActivate(el){
 if(activeEl===el)return;if(activeEl)onDeactivate(activeEl);
 activeEl=el;S.n++;const it=el._item;ensureAhead();
 if(it.type==='scene')playScene(el,it);
 else if(it.type==='quiz')showQuiz(el,it);
 else if(it.type==='levelup'){confetti(el);speak('Bravo ! Niveau '+it.level+' !')}
 else if(it.type==='finale'){confetti(el);speak('Félicitations !')}
 else if(it.type==='grammar'){if(!S.gram[it.g.id]){S.gram[it.g.id]=1;S.xp+=3}setTimeout(()=>{if(activeEl===el)speak(it.g.ex[0][0],it.g.lvl)},600)}
 updateHud();save();
}
function onDeactivate(el){
 const it=el._item;el._token=null;stopSpeech();stopListening();
 const sb=el.querySelector('.shadowbar');if(sb){sb.remove();el.classList.remove('shadowing');it.playing=false}
 el.querySelectorAll('.actor.talk').forEach(a=>a.classList.remove('talk'));
 if(it.type==='scene'){
  const dt=performance.now()-(it.startT||0);const r=S.sc[it.scene.id];
  // skipped a scene they already know within 2.5 s → show it less
  if(!it.done&&r&&r.views>0&&dt<2500&&it.scene.keys.every(([fr])=>getM(norm(fr))>=0.6)){r.boring++;save()}
 }
}
