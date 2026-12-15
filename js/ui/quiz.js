/* Quiz cards: multiple choice, typing, dictation, word order, matching, speaking, drills */
/* ---------- quiz ---------- */
const ACCENTS=['é','è','ê','à','â','ç','ù','û','î','ô','ë','œ'];
const PRAISE=()=>['Bravo ! 🎉','Parfait ! ✨','Excellent ! 🙌','Très bien ! 👏'][Math.random()*4|0];

function showQuiz(el,it){
 if(!it.q){it.q=pickQuiz();
  if(!it.q){it.type='tip';it.tip=TIPS[Math.random()*TIPS.length|0];const n=render(it);el.replaceWith(n);n._item=it;it.el=n;io.unobserve(el);io.observe(n);activeEl=n;return}}
 const q=it.q;if(q.rendered){if(q.speak&&!q.answered)setTimeout(()=>speak(q.speak),300);return}
 q.rendered=true;q.shownAt=performance.now();
 const box=el.querySelector('.qbox');
 if(q.kind==='match')return renderMatch(el,q,box);
 if(q.kind==='order')return renderOrder(el,q,box);
 if(q.kind==='speak')return renderSpeak(el,q,box);
 box.innerHTML=`<div class="qtitle">${esc(q.title)}</div>
  ${q.big?`<div class="qbig">${nb(q.big)}</div>`:''}${q.sub?`<div class="qsub">“${esc(q.sub)}”</div>`:''}
  ${q.speak?`<button class="speakbig" aria-label="Play audio">🔊</button>`:''}
  ${q.input?inputHTML(q):`<div class="opts">${q.options.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span><span>${nb(o)}</span></button>`).join('')}</div>`}
  <div class="feedback" aria-live="polite"></div>`;
 if(q.input)wireInput(el,q,box);
 const sp=box.querySelector('.speakbig');if(sp)sp.onclick=()=>speak(q.speak);
 box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(el,q,+b.dataset.i));
 if(q.speak)setTimeout(()=>{if(activeEl===el)speak(q.speak)},450);
}

/* ---------- typing (shared by the feed and practice modes) ---------- */
function inputHTML(q){
 return `<input class="tin" type="text" ${q.numeric?'inputmode="numeric"':''} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${q.numeric?'e.g. 42':'Type in French…'}" aria-label="Your answer">
  ${q.numeric?'':`<div class="acc" aria-label="Accented letters">${ACCENTS.map(c=>`<button data-c="${c}" tabindex="-1">${c}</button>`).join('')}</div>`}
  ${q.hint?'<button class="hintbtn">💡 Show a hint</button><div class="qhint"></div>':''}
  <button class="tgo">Check ✓</button>`;
}
function wireInput(el,q,box){
 const inp=box.querySelector('.tin');
 const go=()=>{if(!inp.value.trim())return;q.kind==='drill'?answerInput(el,q,inp.value):answerText(el,q,inp.value)};
 box.querySelector('.tgo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
 box.querySelectorAll('.acc button').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{try{inp.setRangeText(b.dataset.c,inp.selectionStart,inp.selectionEnd,'end')}catch(e){inp.value+=b.dataset.c}inp.focus()}});
 const hb=box.querySelector('.hintbtn');if(hb)hb.onclick=()=>{q.hinted=true;box.querySelector('.qhint').textContent=q.hint;hb.remove()};
 if(!q.speak)setTimeout(()=>{if(activeEl===el)try{inp.focus({preventScroll:true})}catch(e){}},400);
}
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
const cleanFr=s=>normAns(s).replace(/[!?.,;:…«»"“”]/g,' ').replace(/\s+/g,' ').trim();
/* forgiving grader: exact → ok; only accents missing → ok + note; one small typo → ok + note */
function grade(val,ans){
 const v=cleanFr(val),a=cleanFr(ans);
 if(v===a)return{ok:true};
 if(stripAcc(v)===stripAcc(a))return{ok:true,note:`Watch the accents: <b>${nb(ans)}</b>`};
 if(a.length>=6&&lev(stripAcc(v),stripAcc(a))<=1)return{ok:true,note:`Tiny typo! It's <b>${nb(ans)}</b>`};
 return{ok:false};
}
function answerText(el,q,val){
 if(q.answered)return;q.answered=true;
 const g=grade(val,q.answer);const inp=el.querySelector('.tin');inp.classList.add(g.ok?'ok':'bad');inp.disabled=true;
 const t=el.querySelector('.tgo');if(t)t.remove();
 phraseDone(el,q,g.ok,g.note,q.hinted?0.5:1);
}

/* ---------- multiple choice ---------- */
function answer(el,q,i){
 if(q.answered)return;q.answered=true;
 const ok=q.options[i]===q.answer;
 const btns=el.querySelectorAll('.opt');btns.forEach((b,j)=>{const o=q.options[j];if(o===q.answer)b.classList.add('ok');else if(j===i)b.classList.add('bad');else b.classList.add('dim')});
 if(q.kind==='drill')return drillDone(el,q,ok);
 if(q.kind==='comp'){const r=SC(q.sid);r.cqDone=(r.cqDone||0)+1;for(const[fr]of q.scene.keys){const p=P(norm(fr));p.m=ok?Math.min(1,p.m+0.08):Math.max(0,p.m-0.08)}
  if(ok)S.xp+=10;S.quiz.push(ok?1:0);if(S.quiz.length>30)S.quiz.shift();
  const fb=el.querySelector('.feedback');
  if(ok)fb.innerHTML=PRAISE()+` <span class="small">+10 ⭐</span>`;else{fb.innerHTML=`Presque ! Answer: <b>${nb(q.answer)}</b><br><button class="nextbtn">Next ↓</button>`;fb.querySelector('.nextbtn').onclick=next}
  save();updateHud();checkLevelUp();if(ok)setTimeout(()=>{if(activeEl===el)next()},1700);return}
 phraseDone(el,q,ok);
}

/* ---------- shared result for single-phrase questions ---------- */
function phraseDone(el,q,ok,note,mul){
 mul=mul==null?1:mul;const ms=performance.now()-q.shownAt;const p=P(q.pid);
 p.q++;p.lastQ=S.n;
 if(ok){p.m=Math.min(1,p.m+(0.35*(1-p.m)+0.15+(ms<4000?0.05:0))*mul);S.xp+=q.input||q.kind==='order'||q.kind==='speak'?12:10}else{p.m*=0.5;p.wrong++}
 S.quiz.push(ok?1:0);if(S.quiz.length>30)S.quiz.shift();
 const fb=el.querySelector('.feedback');const xp=q.input||q.kind==='order'||q.kind==='speak'?12:10;
 if(ok)fb.innerHTML=(note||PRAISE()+` <span class="small">+${xp} ⭐</span>`)+(q.input?`<div class="small" style="margin-top:6px">${esc(q.p.en)}</div>`:'');
 else{fb.innerHTML=`Presque ! ${q.reveal?`Answer: <b>${nb(q.reveal)}</b>`:`It's <b>${nb(q.p.fr)}</b> = ${esc(q.p.en)}`}<br><button class="nextbtn">Next ↓</button>`;fb.querySelector('.nextbtn').onclick=next}
 if(q.kind!=='speak'||!ok)speak(q.say||q.p.fr,q.p.lvl);
 save();updateHud();checkLevelUp();
 if(ok)setTimeout(()=>{if(activeEl===el)next()},note?2600:1900);
}

/* ---------- word order ---------- */
function renderOrder(el,q,box){
 const order=shuffle(q.tokens.map((t,i)=>i));
 if(order.every((v,i)=>v===i)&&order.length>1)order.reverse();
 box.innerHTML=`<div class="qtitle">${esc(q.title)}</div><div class="qsub">“${esc(q.sub)}”</div>
  <div class="built" aria-label="Your sentence"></div>
  <div class="tiles">${order.map(i=>`<button class="tile" data-i="${i}">${esc(q.tokens[i])}</button>`).join('')}</div>
  <div class="feedback" aria-live="polite"></div>`;
 const built=box.querySelector('.built');const picked=[];
 const check=()=>{if(picked.length<q.tokens.length)return;q.answered=true;
  const got=picked.map(i=>q.tokens[i]).join(' ');const ok=got===q.answer;built.classList.add(ok?'ok':'bad');
  box.querySelectorAll('.tile').forEach(b=>b.disabled=true);phraseDone(el,q,ok)};
 box.querySelectorAll('.tiles .tile').forEach(t=>t.onclick=()=>{if(q.answered)return;const i=+t.dataset.i;t.classList.add('used');picked.push(i);
  const c=document.createElement('button');c.className='tile';c.textContent=q.tokens[i];
  c.onclick=()=>{if(q.answered)return;picked.splice(picked.indexOf(i),1);c.remove();t.classList.remove('used')};
  built.appendChild(c);speak(q.tokens[i],q.p.lvl);check()});
}

/* ---------- matching pairs ---------- */
function renderMatch(el,q,box){
 const its=q.items;const frs=shuffle(its.slice()),ens=shuffle(its.slice());
 box.innerHTML=`<div class="qtitle">🔗 Match the pairs</div><div class="qsub">Tap a French phrase, then its meaning</div>
  <div class="mgrid"><div class="mcol">${frs.map(p=>`<button class="mbtn" data-side="fr" data-id="${esc(p.id)}">${nb(p.fr)}</button>`).join('')}</div>
  <div class="mcol">${ens.map(p=>`<button class="mbtn" data-side="en" data-id="${esc(p.id)}">${esc(p.en)}</button>`).join('')}</div></div>
  <div class="feedback" aria-live="polite"></div>`;
 let sel=null,done=0;const miss={};
 box.querySelectorAll('.mbtn').forEach(b=>b.onclick=()=>{
  if(b.classList.contains('done')||q.answered)return;
  if(b.dataset.side==='fr')speak(PH[b.dataset.id].fr,PH[b.dataset.id].lvl);
  if(!sel||sel.dataset.side===b.dataset.side){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');return}
  const a=sel;sel=null;a.classList.remove('sel');
  if(a.dataset.id===b.dataset.id){a.classList.add('done');b.classList.add('done');done++;S.xp+=3;
   if(done===its.length){q.answered=true;finishMatch(el,q,miss)}}
  else{[a,b].forEach(x=>{x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),450)});
   const frId=(a.dataset.side==='fr'?a:b).dataset.id;miss[frId]=(miss[frId]||0)+1}
 });
}
function finishMatch(el,q,miss){
 let total=0;
 for(const p of q.items){const r=P(p.id);r.lastQ=S.n;r.q++;const m=miss[p.id]||0;total+=m;
  if(m===0)r.m=Math.min(1,r.m+0.2*(1-r.m)+0.05);else{r.m*=0.8;r.wrong++}}
 const ok=total<=1;S.quiz.push(ok?1:0);if(S.quiz.length>30)S.quiz.shift();
 el.querySelector('.feedback').innerHTML=total===0?PRAISE()+' No mistakes!':`Done! ${total} mix-up${total>1?'s':''}. Those phrases will come back soon.`;
 save();updateHud();checkLevelUp();setTimeout(()=>{if(activeEl===el)next()},2000);
}

/* ---------- speaking ---------- */
/* Uses the browser's speech-to-text when it has one; otherwise (or on request) the
   phone/computer keyboard's own dictation mic. Skipping never adds or removes points. */
function renderSpeak(el,q,box){
 const p=q.p;let tries=0;if(q.kbd==null&&S.srNet)q.kbd=true;const kbd=q.kbd||!hasSR();
 box.innerHTML=`<div class="qtitle">${esc(q.title)}</div><div class="qbig wordfb">${nb(p.fr)}</div><div class="qsub">“${esc(p.en)}”</div>
  ${kbd?`<button class="speakbig sm" style="margin:14px auto 0;display:grid" aria-label="Hear it first">🔊</button>
    <input class="tin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tap 🎤 on your keyboard, then say it" aria-label="Dictate your answer">
    <div class="heard">Use your keyboard's microphone (dictation), set to French if you can.</div><button class="tgo">Check ✓</button>`
  :`<div class="spkrow"><button class="speakbig sm" aria-label="Hear it first">🔊</button><button class="mic" aria-label="Tap, then speak">🎤</button></div>
    <div class="heard">Tap the mic, say the phrase, then tap again (or just pause)</div>`}
  <div class="feedback" aria-live="polite"></div>
  <button class="skipnow">🙊 Can't speak right now · skip</button>
  <div class="skipnote">No points added or lost</div>
  <div class="spklinks">${!kbd?'<button data-kbd>⌨️ Use keyboard dictation instead</button>':hasSR()?'<button data-mic>🎤 Try the microphone again</button>':''}<button data-pause>Hide speaking for 1 hour</button></div>`;
 const heard=box.querySelector('.heard'),fb=box.querySelector('.feedback'),wfb=box.querySelector('.wordfb');
 box.querySelector('.speakbig').onclick=()=>speak(p.fr,p.lvl);
 const skip=()=>{stopListening();q.answered=true;q.skipped=true;next()};
 box.querySelector('.skipnow').onclick=skip;
 box.querySelector('[data-pause]').onclick=()=>{S.speakPauseUntil=Date.now()+3600e3;save();toast('🙊 No speaking exercises for 1 hour');skip()};
 const kb=box.querySelector('[data-kbd]');if(kb)kb.onclick=()=>{stopListening();q.kbd=true;renderSpeak(el,q,box)};
 const mb=box.querySelector('[data-mic]');if(mb)mb.onclick=()=>{q.kbd=false;S.srNet=false;save();renderSpeak(el,q,box)};
 /* stages: 'full' → (red words?) 'word' → 'final' full sentence */
 if(!q.stage)q.stage='full';
 const fixbox=document.createElement('div');fixbox.className='fixbox';fixbox.hidden=true;
 box.querySelector('.qsub').after(fixbox);
 let fixWords=null,wordTries=0;
 const showFix=()=>{fixbox.hidden=false;fixbox.innerHTML=`<div class="fixlbl">🎯 Just say ${fixWords.length>1?'these words':'this word'}:</div>
   <div class="fixw">${fixWords.map(w=>`<span>${esc(w)}</span>`).join(' ')}</div>
   <div class="fixrow"><button class="speakbig sm" data-hearw aria-label="Hear the word">🔊</button><button class="linkbtn" data-skipw>Skip to the full sentence →</button></div>`;
  fixbox.querySelector('[data-hearw]').onclick=()=>speak(fixWords.join(', '),p.lvl);
  fixbox.querySelector('[data-skipw]').onclick=()=>toFinal(false);
  setTimeout(()=>{if(q.stage==='word')speak(fixWords.join(', '),p.lvl)},300)};
 const toFinal=fixed=>{q.stage='final';q.usedFix=true;fixbox.hidden=true;wfb.innerHTML=nb(p.fr);
  fb.innerHTML=fixed?'💪 Got it! Now say the <b>whole sentence</b> again.':'Now say the <b>whole sentence</b> again.';
  heard.textContent='Tap the mic, say it, then tap again';};
 const judge=alts=>{
  if(q.stage==='word'){
   const r=scoreWordFix(fixWords,alts);fixbox.querySelector('.fixw').innerHTML=wordsHTML(r.words);heard.textContent=`Heard: “${r.text}”`;
   if(r.pass){S.xp+=2;return toFinal(true)}
   if(++wordTries<3){fb.innerHTML='Almost! Listen 🔊 and try just the word again.'}else toFinal(false);
   return;
  }
  const r=scoreSpeech(p.fr,alts);wfb.innerHTML=wordsHTML(r.words);
  heard.textContent=`Heard: “${r.text}”`;
  if(r.pass){q.answered=true;
   if(q.stage==='final')return phraseDone(el,q,true,'Fixed it! 💪 Great work.',0.85);   // a little less credit than a first-try pass
   return phraseDone(el,q,true,r.sim>=0.95?null:'Close enough! The red words could be clearer.')}
  if(q.stage==='final'){q.answered=true;return phraseDone(el,q,false)}
  const fw=kbd?null:fixableWords(r);
  if(fw){fixWords=fw;q.stage='word';fb.innerHTML='So close! Let\'s fix just the red part.';showFix();return}
  if(++tries<2){fb.innerHTML='Not quite. The red words need work. Listen 🔊 and try again!'}
  else{q.answered=true;phraseDone(el,q,false)}
 };
 if(kbd&&q.netNote)heard.textContent=q.netNote;
 if(kbd){const inp=box.querySelector('.tin');const go=()=>{if(q.answered||!inp.value.trim())return;judge([inp.value]);if(!q.answered){inp.value='';}else{inp.disabled=true;const t=box.querySelector('.tgo');if(t)t.remove()}};
  box.querySelector('.tgo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};return}
 const mic=box.querySelector('.mic');
 mic.onclick=async()=>{
  if(q.answered)return;
  if(mic.classList.contains('listening')){heard.textContent='Checking…';finishListening();return}   // second tap = done
  mic.classList.add('listening');mic.textContent='⏹';mic.setAttribute('aria-label','Tap when you are done');
  heard.innerHTML='Speak when the screen glows <b class="listen-now">red</b>, then tap ⏹';fb.innerHTML='';
  const r=await hear({onInterim:t=>{heard.textContent=`🎙️ “${t}”`}});
  mic.classList.remove('listening');mic.textContent='🎤';mic.setAttribute('aria-label','Tap, then speak');
  if(q.answered||!el.isConnected)return;
  if(r.alts&&r.alts.length)return judge(r.alts);
  if(r.error==='aborted')return;
  if(r.error==='network'){q.kbd=true;q.netNote='🎤 The mic can\'t reach its speech service here, so use your keyboard\'s 🎤 dictation instead. '+(isBrave?'(Brave blocks it.)':'');renderSpeak(el,q,box);return}
  heard.textContent=srErrorText(r.error);
 };
}

/* ---------- practice-mode drills ---------- */
function answerInput(el,q,val){
 if(q.answered)return;q.answered=true;
 const v=normAns(val);const acc=(q.accept||[q.answer]).map(normAns);
 let ok=acc.includes(v),note='';
 if(q.numeric){ok=v.replace(/[\s .]/g,'')===String(q.answer)}
 else if(!ok&&acc.map(stripAcc).includes(stripAcc(v))){ok=true;note=`Watch the accents: <b>${nb(q.answer)}</b>`}
 el.querySelector('.tin').classList.add(ok?'ok':'bad');el.querySelector('.tin').disabled=true;el.querySelector('.tgo').remove();
 drillDone(el,q,ok,note);
}
function drillDone(el,q,ok,note){
 drillResult(q.key,ok);if(ok)S.xp+=5;
 const g=MODEGEN[S.mode];if(g&&g.after)g.after(q,ok);
 const fb=el.querySelector('.feedback');
 const ans=q.reveal||q.answer;
 if(ok)fb.innerHTML=(note||PRAISE()+` <span class="small">+5 ⭐</span>`)+(q.explain?`<div class="small" style="margin-top:6px">${nb(q.explain)}</div>`:'');
 else{fb.innerHTML=`Presque ! Answer: <b>${nb(ans)}</b>`+(q.explain?`<div class="small" style="margin-top:6px">${nb(q.explain)}</div>`:'')+`<br><button class="nextbtn">Next ↓</button>`;fb.querySelector('.nextbtn').onclick=next}
 if(q.say)speak(q.say);
 save();updateHud();
 if(ok)setTimeout(()=>{if(activeEl===el)next()},note?2600:1800);
}
