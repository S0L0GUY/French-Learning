/* Top bar, toasts, confetti, settings sheet, level picker */
/* ---------- HUD, toast, confetti, settings ---------- */
function updateHud(){
 const L=LEVELS[S.level];
 if(S.mode&&S.mode!=='feed'){const M=MODES[S.mode];$('#lvl').textContent=`${M.icon} ${M.name}`;$('#progbar').style.width=Math.round(modeProgress(S.mode)*100)+'%'}
 else{$('#lvl').textContent=`${S.level} · ${L.cefr} · ${L.name}`;
 const pr=levelProgress(S.level);$('#progbar').style.width=Math.round(pr*100)+'%'}
 $('#stats').textContent=`🔥 ${S.streak} · ⭐ ${S.xp}`;
 if($('#sheet').classList.contains('open'))renderSheet();
}
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),1600)}
function confetti(el){const em=['🎉','⭐','🥐','✨','🇫🇷','🎊'];for(let i=0;i<26;i++){const c=document.createElement('span');c.className='confetti';c.textContent=em[i%em.length];c.style.left=Math.random()*100+'%';c.style.animationDuration=(2+Math.random()*2)+'s';c.style.animationDelay=Math.random()*.8+'s';el.appendChild(c);setTimeout(()=>c.remove(),5000)}}
let resetArmed=false;
function renderSheet(){
 const rows=LEVELS.slice(1).map((_,k)=>k+1).map(l=>{const pr=levelProgress(l),lock=l>S.level;return`<div class="lrow${lock?' locked':''}"><div class="nm">${lock?'🔒 ':''}${l}. ${esc(LEVELS[l].name)}<small>${LEVELS[l].cefr} · ${esc(LEVELS[l].en)}</small></div><div class="bar"><i style="width:${Math.round(pr*100)}%"></i></div><div class="pc">${Math.round(pr*100)}%</div></div>`}).join('');
 const noFr=hasTTS()&&voicesLoaded&&!frVoice;
 $('#sheetIn').innerHTML=`<h3>Ta progression</h3>
  <div class="note">⭐ ${S.xp} XP · 🔥 ${S.streak}-day streak · ${Object.values(S.ph).filter(p=>p.m>=0.6).length}/${Object.keys(PH).length} phrases mastered</div>
  <h4>Levels</h4>${rows}<div class="note">The next level unlocks when you've mastered ${UNLOCK_CAP} phrases of your current level (fewer for small levels). Unseen scenes from earlier levels keep showing up too.</div>
  <button class="sbtn" id="bPick">🎚️ Change my level</button>
  <h4>📖 Grammar notebook</h4>${(()=>{const gs=GRAM.filter(g=>S.gram[g.id]||g.lvl<=S.level);return gs.length?gs.map(g=>`<details class="nb"><summary>Niv. ${g.lvl} · ${esc(g.title)}</summary><p>${g.rule}</p>${g.ex.map(([f,e])=>`<p><b>${nb(f)}</b> = ${esc(e)}</p>`).join('')}</details>`).join(''):'<div class="note">Grammar bites show up here as you unlock levels.</div>'})()}
  <h4>Settings</h4>
  <div class="trow">🔊 Sound<button class="tog${S.sound?' on':''}" id="tSound" aria-label="Sound"></button></div>
  <div class="trow">🐢 Slow voice<button class="tog${S.slow?' on':''}" id="tSlow" aria-label="Slow voice"></button></div>
  <div class="trow">🎤 Speaking exercises<button class="tog${S.speakEx!==false?' on':''}" id="tSpeak" aria-label="Speaking exercises"></button></div>
  ${S.speakPauseUntil&&S.speakPauseUntil>Date.now()?`<div class="note">🙊 Speaking paused until ${new Date(S.speakPauseUntil).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}. <button class="sbtn" id="bResume">Resume speaking now</button></div>`:''}
  ${hasSR()?'<button class="sbtn" id="bMicTest">🎤 Test my microphone</button><div class="note" id="micTestOut" aria-live="polite"></div>':''}
  <div id="srBox"></div>
  ${(window.SpeechRecognition||window.webkitSpeechRecognition)?'':'<div class="note">This browser can\'t listen to your voice, so speaking exercises are skipped. Chrome, Edge and Safari support them.</div>'}
  ${!hasTTS()?'<div class="note">This browser can\'t speak text, so scenes play silently.</div>':noFr?'<div class="note">⚠️ No French voice found on this device. Add a French voice in your system speech settings for the best accent.</div>':''}
  <h4>Move progress to another device</h4>
  <div class="note">Progress saves automatically in this browser, so it's still here when you come back. To continue on another phone or computer, copy this code and paste it there.</div>
  <button class="sbtn" id="bCopy">📋 Copy my progress code</button>
  <textarea class="code" id="imp" placeholder="Paste a progress code here…"></textarea>
  <button class="sbtn" id="bImp">📥 Load progress code</button>
  <button class="sbtn danger" id="bReset">${resetArmed?'Tap again to erase everything':'Reset all progress'}</button>
  <button class="sbtn" id="bClose">Close</button>`;
 $('#tSound').onclick=()=>{S.sound=!S.sound;if(!S.sound)stopSpeech();save();renderSheet()};
 $('#tSpeak').onclick=()=>{S.speakEx=S.speakEx===false;save();renderSheet()};
 const br=$('#bResume');if(br)br.onclick=()=>{S.speakPauseUntil=0;save();renderSheet()};
 fillSRBox();
 const mt=$('#bMicTest');if(mt)mt.onclick=micTest;
 $('#tSlow').onclick=()=>{S.slow=!S.slow;save();document.querySelectorAll('.rbtn.slow').forEach(b=>b.classList.toggle('on',S.slow));renderSheet()};
 $('#bCopy').onclick=async()=>{const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));try{await navigator.clipboard.writeText(code);toast('Code copied 📋')}catch(e){$('#imp').value=code;$('#imp').select();toast('Select and copy the code below')}};
 $('#bImp').onclick=()=>{try{const s=JSON.parse(decodeURIComponent(escape(atob($('#imp').value.trim()))));if(!s||s.v!==1)throw 0;S=Object.assign(fresh(),s);save();location.reload()}catch(e){toast('That code didn\'t work 😕')}};
 $('#bReset').onclick=()=>{if(!resetArmed){resetArmed=true;renderSheet();return}try{localStorage.removeItem(KEY)}catch(e){}location.reload()};
 $('#bClose').onclick=closeSheet;$('#bPick').onclick=openPicker;
}
function openPicker(){
 $('#sheetIn').innerHTML=`<h3>Where should you start?</h3><div class="note">Pick the level that feels a little challenging. Earlier levels still show up now and then for review, and you can change this anytime in ⚙️.</div>
  ${LEVELS.slice(1).map((L,k)=>`<button class="pick${k+1===S.level?' cur':''}" data-l="${k+1}"><b>${L.cefr}</b><span>${k+1}. ${esc(L.name)}<small>${esc(L.en)}</small></span></button>`).join('')}
  <button class="sbtn" id="bClose2">Cancel</button>`;
 $('#sheetIn').querySelectorAll('.pick').forEach(b=>b.onclick=()=>setLevel(+b.dataset.l));
 $('#bClose2').onclick=closeSheet;$('#sheet').classList.add('open');
}
function setLevel(l){
 S.level=l;S.placed=l;S.started=true;save();closeSheet();
 const pos=activeEl?items.indexOf(activeEl._item):0;
 for(const it of items.splice(pos+1)){io.unobserve(it.el);it.el.remove()}
 ensureAhead();updateHud();toast(`Level ${l} · ${LEVELS[l].cefr}`);setTimeout(next,250);
}
function openSheet(){resetArmed=false;renderSheet();$('#sheet').classList.add('open')}
function closeSheet(){$('#sheet').classList.remove('open')}
$('#gear').onclick=openSheet;$('#sheet').onclick=e=>{if(e.target.id==='sheet')closeSheet()};

/* on-device speech recognition (checked only when the learner taps the button) */
async function fillSRBox(st){
 const box=$('#srBox');if(!box||!hasSR())return;
 if(!canCheckLocal()){box.innerHTML=`<div class="note">Speech is recognized by your browser's online service. On-device recognition isn't available in this browser yet.</div>`;return}
 if(localSR)box.innerHTML=`<div class="trow">🔒 Recognize my voice on this device<button class="tog${S.srLocal!==false?' on':''}" id="tLocal" aria-label="On-device recognition"></button></div><div class="note">Your recordings stay on your device instead of going to your browser's online service.</div>`;
 else if(st==='downloadable'||st==='downloading')box.innerHTML=`<div class="note">Your browser can recognize French offline, on this device.</div><button class="sbtn" id="bInstall">⬇️ Download offline French recognition</button>`;
 else if(st)box.innerHTML=`<div class="note">On-device French recognition isn't available here, so your browser's online service is used.</div>`;
 else box.innerHTML=`<button class="sbtn" id="bCheck">🔒 Check for on-device voice recognition</button><div class="note">Keeps your recordings on your device, if your browser supports it.</div>`;
 const tl=$('#tLocal');if(tl)tl.onclick=()=>{S.srLocal=S.srLocal===false;save();fillSRBox()};
 const bc=$('#bCheck');if(bc)bc.onclick=async()=>{bc.textContent='Checking…';fillSRBox(await checkLocalSR())};
 const bi=$('#bInstall');if(bi)bi.onclick=async()=>{bi.textContent='Downloading…';const ok=await installLocalSR();toast(ok?'✅ Offline French recognition ready':'Download not available right now');fillSRBox(ok?'available':'unavailable')};
}

/* microphone test: shows live what the recognizer hears, or exactly why it failed */
async function micTest(){
 const out=$('#micTestOut'),b=$('#bMicTest');if(!out)return;
 if(isListening()){finishListening();return}
 b.textContent='⏹ Tap when done';out.textContent='🎙️ Say “Bonjour, je m\'appelle…” in French';
 const r=await hear({delay:150,onInterim:t=>{if($('#micTestOut'))out.textContent=`🎙️ “${t}”`}});
 if(!$('#micTestOut'))return;b.textContent='🎤 Test my microphone';
 const ua=navigator.userAgent,br=/Edg\//.test(ua)?'Edge':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'this browser';
 const brName=isBrave?'Brave':br;
 out.innerHTML=r.alts?`✅ It heard: <b>“${esc(r.alts[0])}”</b><br>The microphone works in ${brName}${r.local?' (on-device)':''}.`
  :`❌ ${esc(srErrorText(r.error))}<br><span style="opacity:.7">Error code: ${esc(r.error)} · ${brName}</span>`+
   (r.error==='network'?`<br><b>Speaking exercises will use keyboard dictation for now.</b>`+(canCheckLocal()&&!localSR?`<button class="sbtn" id="bTryLocal">🔒 Try on-device recognition instead</button>`:''):'');
 const tl=$('#bTryLocal');if(tl)tl.onclick=async()=>{tl.textContent='Checking…';let st=await checkLocalSR();
  if(st==='downloadable'||st==='downloading'){tl.textContent='Downloading French model…';const ok=await installLocalSR();st=ok?'available':'unavailable'}
  if(st==='available'){S.srLocal=true;save();toast('✅ On-device recognition ready. Testing again…');micTest()}
  else{tl.remove();out.innerHTML+=`<br>On-device French recognition isn't available in this browser.`}};
}
