/* Speech-to-text: listens to the learner using the browser's built-in recognizer
   (Chrome, Edge, Safari). Uses on-device recognition when the browser has a French
   model installed; otherwise the browser's normal (online) recognizer. */
const SRClass=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
const hasSR=()=>!!SRClass();
/* Speaking is on unless the learner switched it off or paused it */
const speakingOn=()=>S.speakEx!==false&&!(S.speakPauseUntil&&S.speakPauseUntil>Date.now());

/* On-device recognition is only checked when the learner asks (⚙️), never on page load:
   the check is new in browsers and we don't want it to risk the page. */
let localSR=S.srLocalReady===true;   // true once a check found an installed French model
const canCheckLocal=()=>{const C=SRClass();return !!C&&typeof C.available==='function'};
async function checkLocalSR(){
 const C=SRClass();if(!canCheckLocal()){localSR=false;return 'unsupported'}
 try{const st=await C.available({langs:['fr-FR'],processLocally:true});localSR=st==='available';S.srLocalReady=localSR;save();return st}
 catch(e){localSR=false;S.srLocalReady=false;save();return 'unsupported'}
}
async function installLocalSR(){
 const C=SRClass();if(!C||typeof C.install!=='function')return false;
 try{const ok=await C.install({langs:['fr-FR'],processLocally:true});if(ok){localSR=true;S.srLocalReady=true;save()}return ok}catch(e){return false}
}

/* ---------- listening: tap to talk, tap (or pause) to finish ----------
   continuous + interim results so a short pause doesn't cut you off, a short wait
   after the app's own voice so it isn't recorded, and one silent restart if the
   browser stops instantly (a common mobile glitch). */
let currentRec=null,currentStop=null,currentAbort=null;

/* ---------- "the app is listening" indicator (shared by every mic feature) ----------
   red glowing frame around the app + a pill at the top with moving bars and the
   words heard so far. Tap the pill to finish. */
function listenUI(state,text){
 const app=document.getElementById('app');if(!app)return;
 let pill=document.getElementById('listenPill');
 if(!pill){pill=document.createElement('button');pill.id='listenPill';pill.type='button';
  pill.innerHTML='<span class="lp-dot"></span><span class="lp-bars"><i></i><i></i><i></i><i></i><i></i></span><span class="lp-txt"></span>';
  pill.onclick=()=>finishListening();app.appendChild(pill)}
 app.classList.toggle('mic-ready',state==='ready');
 app.classList.toggle('mic-on',state==='on');
 pill.classList.toggle('heard',!!text);
 const t=pill.querySelector('.lp-txt');
 if(state==='ready')t.textContent='Get ready…';
 else if(state==='on')t.textContent=text?`“${text}” · tap when done`:'Listening… speak now';
 pill.setAttribute('aria-label',state==='on'?'Listening. Tap when you are done.':'');
 if(state==='on'&&text){pill.classList.remove('bump');void pill.offsetWidth;pill.classList.add('bump')}
}
function listenOnce(opts){
 opts=opts||{};
 return new Promise(res=>{
  const C=SRClass();if(!C)return res({error:'unsupported'});
  let rec,done=false,lastErr=null,finalTxt='',interimTxt='',alts=[],heardAny=false,restarts=0,startedAt=0,userStopped=false;
  let silenceT=null,maxT=null;
  const fin=r=>{if(done)return;done=true;clearTimeout(silenceT);clearTimeout(maxT);currentRec=currentStop=currentAbort=null;listenUI('off');res(r)};
  const text=()=>(finalTxt+' '+interimTxt).replace(/\s+/g,' ').trim();
  const softStop=()=>{userStopped=true;try{rec&&rec.stop()}catch(e){fin(result())}};
  const result=()=>{const t=text();if(t){const list=[t,...alts.filter(a=>a&&a!==t)];return{alts:list,local:!!(rec&&rec.processLocally)}}return{error:lastErr||'no-speech',local:!!(rec&&rec.processLocally)}};
  const start=()=>{
   rec=new C();rec.lang='fr-FR';rec.interimResults=true;rec.continuous=true;rec.maxAlternatives=5;
   if(!opts.forceCloud&&localSR&&S.srLocal!==false)try{rec.processLocally=true}catch(e){}
   rec.onresult=e=>{
    heardAny=true;let f='',i='';
    for(let k=0;k<e.results.length;k++){const r=e.results[k];if(r.isFinal===false)i+=' '+r[0].transcript;else f+=' '+r[0].transcript}
    finalTxt=f;interimTxt=i;
    if(e.results.length===1&&e.results[0].isFinal!==false){alts=[...e.results[0]].map(x=>x.transcript)}
    if(opts.onInterim)opts.onInterim(text());
    listenUI('on',text());
    clearTimeout(silenceT);silenceT=setTimeout(softStop,interimTxt?2200:1300);   // finish after a pause
   };
   rec.onerror=e=>{if(e.error!=='aborted'&&e.error!=='no-speech')lastErr=e.error;else if(e.error==='aborted'&&!userStopped)lastErr=lastErr||'aborted'};
   rec.onend=()=>{
    const quick=performance.now()-startedAt<1200;
    if(!done&&!heardAny&&!userStopped&&quick&&restarts<1&&!lastErr){restarts++;try{start()}catch(e){fin(result())}return}
    fin(result());
   };
   startedAt=performance.now();
   try{rec.start();currentRec=rec;
    if(!restarts){listenUI('on');try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}}   // short buzz on phones
   }catch(e){lastErr='start-failed';fin(result())}
  };
  currentStop=softStop;currentAbort=()=>{userStopped=true;lastErr='aborted';try{rec&&rec.abort()}catch(e){}fin({error:'aborted'})};
  maxT=setTimeout(softStop,15000);
  stopSpeech();
  listenUI('ready');
  setTimeout(()=>{if(!done)start()},opts.delay==null?450:opts.delay);   // let the app's own voice finish first
 });
}
/* listen, and if on-device recognition fails, quietly retry with the normal recognizer */
async function hear(opts){
 let r=await listenOnce(opts);
 noteSRResult(r);
 if(r.error&&r.local&&!['aborted','no-speech','not-allowed'].includes(r.error)){localSR=false;S.srLocalReady=false;save();r=await listenOnce({...(opts||{}),forceCloud:true})}
 return r;
}
const isListening=()=>!!currentStop;
function finishListening(){if(currentStop)currentStop()}     // stop and keep what was heard
function stopListening(){if(currentAbort)currentAbort()}      // cancel (skip / leave the card)

/* Brave (and some other Chromium browsers) expose the speech API but block the
   online service it needs, so it always fails with a 'network' error. */
let isBrave=false;
try{if(navigator.brave&&navigator.brave.isBrave)navigator.brave.isBrave().then(v=>{isBrave=!!v}).catch(()=>{})}catch(e){}
/* remember that the online recognizer can't be reached, so speaking switches to keyboard dictation */
function noteSRResult(r){if(r&&r.error==='network'&&!r.local){S.srNet=true;save()}else if(r&&r.alts){if(S.srNet){S.srNet=false;save()}}}

/* friendly explanation for each browser error */
function srErrorText(err){
 return ({
  'no-speech':"Didn't hear anything. Tap the mic, then speak clearly and close to the phone.",
  'not-allowed':'The microphone is blocked. Allow microphone access for this site in your browser settings, then try again.',
  'service-not-allowed':'Speech recognition is turned off on this device. On iPhone: Settings › Siri: turn Siri or Dictation on. Or use keyboard dictation.',
  'audio-capture':'No microphone found, or another app (call, recorder, Bluetooth headset) is using it.',
  'network':isBrave?"Brave blocks the online speech service that this feature needs, so the mic can't work in Brave. Use Chrome, Edge or Safari for speaking, or use keyboard dictation."
   :"Your browser couldn't reach its online speech service. This usually happens in Brave, Opera, Vivaldi or Arc, or when a VPN, ad-blocker or school/work network blocks it. Try Chrome, Edge or Safari, or use keyboard dictation.",
  'language-not-supported':'Your device can\'t recognize French yet. Add French to your dictation/keyboard languages, or use keyboard dictation.',
  'start-failed':'The microphone couldn\'t start. Wait a second and tap again.',
  'unsupported':"This browser can't listen. Use Chrome, Edge or Safari, or keyboard dictation."
 })[err]||`The microphone stopped (${err}). Tap to try again, or use keyboard dictation.`;
}

/* ---------- scoring what was heard ---------- */
const spokenWords=s=>s.split(/\s+/).filter(w=>w&&!/^[!?:;….,«»"“”]+$/.test(w));
const wordKey=w=>stripAcc(cleanFr(w)).replace(/-/g,' ');
function digitsToWords(s){return s.replace(/\d+/g,n=>{try{return numWords(+n)}catch(e){return n}})}
/* Compares what the recognizer heard with the target sentence.
   Returns the best transcript, overall similarity and a right/wrong mark for every word. */
function scoreSpeech(target,alts){
 const T=wordKey(target);let best=null;
 for(const raw of alts){const t=digitsToWords(raw);const k=wordKey(t);
  const sim=1-lev(k,T)/Math.max(k.length,T.length,1);if(!best||sim>best.sim)best={text:raw,key:k,sim}}
 const heardW=best.key.split(' ').filter(Boolean);
 const words=target.split(/\s+/).filter(Boolean).map(w=>{if(/^[!?:;….,«»"“”]+$/.test(w))return{w,ok:null};const parts=wordKey(w).split(' ').filter(Boolean);
  const ok=parts.every(p=>heardW.some(h=>h===p||(p.length>=4&&lev(h,p)<=1)||(h.includes("'")&&h.split("'").includes(p))||(p.includes("'")&&p.split("'").pop()===h)));
  return{w,ok}});
 const real=words.filter(x=>x.ok!==null);const ratio=real.filter(x=>x.ok).length/Math.max(1,real.length);
 const missed=real.length-real.filter(x=>x.ok).length;
 // pass = every word understood, or (5+ words) one near-miss while the whole sentence is very close
 return{text:best.text,sim:best.sim,words,ratio,pass:missed===0||(real.length>=5&&missed===1&&best.sim>=0.85)};
}
const wordsHTML=words=>words.map((x,i)=>x.ok===null?(i?'\u00a0':'')+esc(x.w):(i?' ':'')+`<span class="w ${x.ok?'ok':'bad'}">${esc(x.w)}</span>`).join('');

/* ---------- fixing just the red words ----------
   Single words are harder for recognizers (no context), so this check is more
   forgiving: small spelling differences and silent endings are ignored. */
const silentEnd=w=>w.replace(/(ent|es|s|t|d|x|e)$/,'');
function scoreWordFix(targetWords,alts){
 let best=null;
 for(const raw of alts){
  const heard=wordKey(digitsToWords(raw)).split(' ').filter(Boolean);
  const marks=targetWords.map(w=>{const parts=wordKey(w).split(' ').filter(Boolean);
   return{w,ok:parts.every(p=>heard.some(h=>h===p||lev(h,p)<=(p.length>=5?2:1)||(silentEnd(h)&&silentEnd(h)===silentEnd(p))||(h.includes("'")&&h.split("'").includes(p))||(p.includes("'")&&p.split("'").pop()===h)))}});
  const n=marks.filter(m=>m.ok).length;
  if(!best||n>best.n)best={text:raw,marks,n};
 }
 return{text:best.text,words:best.marks,pass:best.n===targetWords.length};
}
/* when is the "just say the red word" step worth it? sentence of 4+ words, at most half red */
function fixableWords(result){
 const real=result.words.filter(x=>x.ok!==null),red=real.filter(x=>!x.ok);
 return real.length>=4&&red.length>=1&&red.length<=Math.max(1,Math.floor(real.length/2))?red.map(x=>x.w.replace(/[!?.,;:…«»"“”]+$/,'').replace(/^[«"“]+/,'')):null;
}
