/* Plays a mini-scene line by line */
/* ---------- scene player ---------- */
function struggle(s,fr){for(const[k]of s.keys){if(fr&&!fr.toLowerCase().includes(k.toLowerCase()))continue;const p=P(norm(k));p.m=Math.max(0,p.m-0.02)}save()}
function markSceneDone(it){
 const s=it.scene;if(it.done)return;it.done=true;const r=SC(s.id);r.views++;
 for(const[fr]of s.keys){const p=P(norm(fr));p.seen++;if(p.m<0.35)p.m=Math.min(0.35,p.m+0.12)}
 S.xp+=2;save();updateHud();checkLevelUp();
}
function makeBubble(el,it,who,fr,en){
 const s=it.scene;const b=document.createElement('button');b.className='bubble s'+who;
 b.innerHTML=`<span class="fr">${nb(fr)}</span><span class="en">${esc(en)}</span>`;
 b.onclick=()=>{const on=b.classList.toggle('show-en');if(on)struggle(s,fr);if(!it.playing)speak(fr,s.lvl,s.chars[who],who)};
 el.querySelector('.stage').appendChild(b);return b;
}
async function playScene(el,it){
 const token={};el._token=token;const s=it.scene;const stage=el.querySelector('.stage');stage.innerHTML='';
 it.startT=performance.now();it.playing=true;
 const hint=el.querySelector('.hint');hint.className='hint';hint.textContent=s.lvl>=9?'Try it without English first. Tap a bubble if you need help.':'Tap a bubble to see it in English';
 await wait(350);
 for(const[who,fr,en]of s.lines){
  if(el._token!==token)return;
  makeBubble(el,it,who,fr,en);
  const a=el.querySelector('.a'+who);a.classList.add('talk');
  await speak(fr,s.lvl,s.chars[who],who);a.classList.remove('talk');
  if(el._token!==token)return;
  await wait(S.slow?800:450);
 }
 if(el._token!==token)return;
 it.playing=false;hint.className='hint go';hint.textContent='Swipe up for more ↑';
 markSceneDone(it);
}

/* ---------- shadowing: hear a line, then repeat it out loud ---------- */
async function shadowScene(el,it){
 if(!hasSR()){toast('Shadowing needs Chrome, Edge or Safari');return}
 if(S.srNet){toast(isBrave?'Shadowing doesn\'t work in Brave. Try Chrome, Edge or Safari':'The mic couldn\'t reach its speech service. Test it in ⚙️');return}
 if(!speakingOn()){toast('Speaking is off or paused (see ⚙️)');return}
 if(el.querySelector('.shadowbar'))return;
 stopSpeech();const token={};el._token=token;const s=it.scene;el.querySelector('.stage').innerHTML='';
 it.playing=true;el.classList.add('shadowing');
 const hint=el.querySelector('.hint');hint.className='hint';hint.textContent='Repeat each line after the speaker';
 const bar=document.createElement('div');bar.className='shadowbar';
 bar.innerHTML=`<span class="sbtxt">🗣️ Shadowing</span><button data-skipline>⏭ Skip line</button><button data-stop>✕ Stop</button>`;el.appendChild(bar);
 const txt=bar.querySelector('.sbtxt');let skipLine=false;
 const end=msg=>{bar.remove();el.classList.remove('shadowing');it.playing=false;hint.className='hint go';hint.textContent=msg||'Swipe up for more ↑';markSceneDone(it)};
 bar.querySelector('[data-skipline]').onclick=()=>{skipLine=true;stopListening();stopSpeech()};
 bar.querySelector('[data-stop]').onclick=()=>{el._token=null;stopListening();stopSpeech();end()};
 let passed=0;
 for(const[who,fr,en]of s.lines){
  if(el._token!==token)return;skipLine=false;
  const b=makeBubble(el,it,who,fr,en);const a=el.querySelector('.a'+who);
  txt.textContent='👂 Listen…';a.classList.add('talk');await speak(fr,s.lvl,s.chars[who],who);a.classList.remove('talk');
  let tries=0,ok=false;
  while(!ok&&tries<2&&!skipLine&&el._token===token){
   txt.textContent='🎤 Your turn: say it!';b.classList.add('yourturn');
   const r=await hear({onInterim:t=>{txt.textContent=`🎙️ “${t}”`}});b.classList.remove('yourturn');
   if(el._token!==token)return;if(skipLine)break;
   if(r.alts&&r.alts.length){const sc=scoreSpeech(fr,r.alts);b.querySelector('.fr').innerHTML=wordsHTML(sc.words);ok=sc.pass;tries++;
    if(!ok&&tries<2){
     const fw=fixableWords(sc);
     if(fw){   // fix just the red word(s) first, then one more full try
      for(let wt=0;wt<2&&!skipLine&&el._token===token;wt++){
       txt.textContent=`🎯 Just say: “${fw.join(' ')}”`;await speak(fw.join(', '),s.lvl);
       if(el._token!==token||skipLine)break;
       const rw=await hear({onInterim:t=>{txt.textContent=`🎙️ “${t}”`}});
       if(el._token!==token)return;
       if(rw.alts&&rw.alts.length&&scoreWordFix(fw,rw.alts).pass){txt.textContent='💪 Got it! Now the whole line…';S.xp+=1;await wait(700);break}
       if(rw.error&&!rw.alts){break}
      }
      if(el._token!==token)return;if(skipLine)break;
      b.querySelector('.fr').innerHTML=nb(fr);
     }else{txt.textContent='Almost! Listen again…';await speak(fr,s.lvl,s.chars[who],who)}
    }}
   else if(['not-allowed','service-not-allowed','audio-capture','language-not-supported','network','unsupported'].includes(r.error)){el._token=null;end(srErrorText(r.error));return}
   else{tries++;txt.textContent="Didn't catch that…";await wait(900)}
  }
  if(el._token!==token)return;
  if(ok){passed++;b.classList.add('passed');S.xp+=2;
   for(const[k]of s.keys)if(fr.toLowerCase().includes(k.toLowerCase())){const p=P(norm(k));p.m=Math.min(1,p.m+0.04)}}
  await wait(400);
 }
 if(el._token!==token)return;
 save();updateHud();end(`🗣️ ${passed}/${s.lines.length} lines nailed · Swipe up for more ↑`);
}
