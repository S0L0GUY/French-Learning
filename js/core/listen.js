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

let currentRec=null;
function listenOnce(forceCloud){
 return new Promise(res=>{
  const C=SRClass();if(!C)return res({error:'unsupported'});
  stopSpeech();
  const rec=new C();rec.lang='fr-FR';rec.interimResults=false;rec.maxAlternatives=5;rec.continuous=false;
  const local=!forceCloud&&localSR&&S.srLocal!==false;
  if(local)try{rec.processLocally=true}catch(e){}
  let done=false;const fin=r=>{if(!done){done=true;currentRec=null;res(r)}};
  rec.onresult=e=>fin({alts:[...e.results[0]].map(r=>r.transcript),local});
  rec.onerror=e=>fin({error:e.error,local});
  rec.onend=()=>fin({error:'no-speech',local});
  currentRec=rec;
  try{rec.start()}catch(e){fin({error:'start-failed'})}
 });
}
/* listen, and if on-device recognition fails, quietly retry with the normal recognizer */
async function hear(){
 let r=await listenOnce(false);
 if(r.error&&r.local&&r.error!=='aborted'&&r.error!=='no-speech'&&r.error!=='not-allowed'){localSR=false;S.srLocalReady=false;save();r=await listenOnce(true)}
 return r;
}
function stopListening(){try{if(currentRec)currentRec.abort()}catch(e){}}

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
 return{text:best.text,sim:best.sim,words,ratio,pass:best.sim>=0.75||ratio>=0.8};
}
const wordsHTML=words=>words.map((x,i)=>x.ok===null?(i?'\u00a0':'')+esc(x.w):(i?' ':'')+`<span class="w ${x.ok?'ok':'bad'}">${esc(x.w)}</span>`).join('');
