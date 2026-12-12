/* Quiz cards: multiple choice, typing, drills */
/* ---------- quiz ---------- */
function showQuiz(el,it){
 if(!it.q){it.q=pickQuiz();
  if(!it.q){it.type='tip';it.tip=TIPS[Math.random()*TIPS.length|0];const n=render(it);el.replaceWith(n);n._item=it;it.el=n;io.unobserve(el);io.observe(n);activeEl=n;return}}
 const q=it.q;if(q.rendered){if(q.speak&&!q.answered)setTimeout(()=>speak(q.speak),300);return}
 q.rendered=true;q.shownAt=performance.now();
 const box=el.querySelector('.qbox');
 box.innerHTML=`<div class="qtitle">${esc(q.title)}</div>
  ${q.big?`<div class="qbig">${nb(q.big)}</div>`:''}${q.sub?`<div class="qsub">“${esc(q.sub)}”</div>`:''}
  ${q.speak?`<button class="speakbig" aria-label="Play audio">🔊</button>`:''}
  ${q.input?`<input class="tin" type="text" ${q.numeric?'inputmode="numeric"':''} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${q.numeric?'e.g. 42':'Type here…'}" aria-label="Your answer"><button class="tgo">Check ✓</button>`
  :`<div class="opts">${q.options.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span><span>${nb(o)}</span></button>`).join('')}</div>`}
  <div class="feedback" aria-live="polite"></div>`;
 if(q.input){const inp=box.querySelector('.tin');const go=()=>{if(inp.value.trim())answerInput(el,q,inp.value)};box.querySelector('.tgo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};if(!q.speak)setTimeout(()=>{if(activeEl===el)try{inp.focus({preventScroll:true})}catch(e){}},400)}
 const sp=box.querySelector('.speakbig');if(sp)sp.onclick=()=>speak(q.speak);
 box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(el,q,+b.dataset.i));
 if(q.speak)setTimeout(()=>{if(activeEl===el)speak(q.speak)},450);
}
function answer(el,q,i){
 if(q.answered)return;q.answered=true;
 const ok=q.options[i]===q.answer;const ms=performance.now()-q.shownAt;
 if(q.kind==='drill'){const btns=el.querySelectorAll('.opt');btns.forEach((b,j)=>{const o=q.options[j];if(o===q.answer)b.classList.add('ok');else if(j===i)b.classList.add('bad');else b.classList.add('dim')});return drillDone(el,q,ok)}
 if(q.kind==='comp'){const r=SC(q.sid);r.cqDone=(r.cqDone||0)+1;for(const[fr]of q.scene.keys){const p=P(norm(fr));p.m=ok?Math.min(1,p.m+0.08):Math.max(0,p.m-0.08)}if(ok)S.xp+=10}
 else{const p=P(q.pid);p.q++;p.lastQ=S.n;
 if(ok){p.m=Math.min(1,p.m+0.35*(1-p.m)+0.15+(ms<4000?0.05:0));S.xp+=10}else{p.m*=0.5;p.wrong++}}
 S.quiz.push(ok?1:0);if(S.quiz.length>30)S.quiz.shift();
 const btns=el.querySelectorAll('.opt');btns.forEach((b,j)=>{const o=q.options[j];if(o===q.answer)b.classList.add('ok');else if(j===i)b.classList.add('bad');else b.classList.add('dim')});
 const fb=el.querySelector('.feedback');
 if(ok){fb.innerHTML=['Bravo ! 🎉','Parfait ! ✨','Excellent ! 🙌','Très bien ! 👏'][Math.random()*4|0]+` <span class="small">+10 ⭐</span>`}
 else{fb.innerHTML=(q.kind==='comp'?`Presque ! Answer: <b>${nb(q.answer)}</b>`:`Presque ! It's <b>${nb(q.p.fr)}</b> = ${esc(q.p.en)}`)+`<br><button class="nextbtn">Next ↓</button>`;fb.querySelector('.nextbtn').onclick=next}
 if(q.kind!=='comp')speak(q.say||q.p.fr,q.p.lvl);
 save();updateHud();checkLevelUp();
 if(ok)setTimeout(()=>{if(activeEl===el)next()},1700);
}

function answerInput(el,q,val){
 if(q.answered)return;q.answered=true;
 const v=normAns(val);const acc=(q.accept||[q.answer]).map(normAns);
 let ok=acc.includes(v),note='';
 if(q.numeric){ok=v.replace(/[\s\u202f.]/g,'')===String(q.answer)}
 else if(!ok&&acc.map(stripAcc).includes(stripAcc(v))){ok=true;note=`Watch the accents: <b>${nb(q.answer)}</b>`}
 el.querySelector('.tin').classList.add(ok?'ok':'bad');el.querySelector('.tin').disabled=true;el.querySelector('.tgo').remove();
 drillDone(el,q,ok,note);
}
function drillDone(el,q,ok,note){
 drillResult(q.key,ok);if(ok)S.xp+=5;
 const g=MODEGEN[S.mode];if(g&&g.after)g.after(q,ok);
 const fb=el.querySelector('.feedback');
 const ans=q.reveal||q.answer;
 if(ok)fb.innerHTML=(note||['Bravo ! 🎉','Parfait ! ✨','Excellent ! 🙌','Très bien ! 👏'][Math.random()*4|0]+` <span class="small">+5 ⭐</span>`)+(q.explain?`<div class="small" style="margin-top:6px">${nb(q.explain)}</div>`:'');
 else{fb.innerHTML=`Presque ! Answer: <b>${nb(ans)}</b>`+(q.explain?`<div class="small" style="margin-top:6px">${nb(q.explain)}</div>`:'')+`<br><button class="nextbtn">Next ↓</button>`;fb.querySelector('.nextbtn').onclick=next}
 if(q.say)speak(q.say);
 save();updateHud();
 if(ok)setTimeout(()=>{if(activeEl===el)next()},note?2600:1800);
}
