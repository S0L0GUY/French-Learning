/* Text-to-speech */
/* ---------- speech ---------- */
let frVoice=null,voicesLoaded=false,frVoices=[],femaleVoices=[],maleVoices=[];
// Voice names that are usually female / male on Windows, macOS, iOS, Android and Chrome
const FEMALE_RE=/amélie|amelie|audrey|marie|denise|julie|hortense|virginie|céline|celine|aurélie|aurelie|chantal|joana|eloise|éloïse|vivienne|brigitte|yvette|coralie|jacqueline|sylvie|léa|lea|female|femme|google français|google francais/i;
const MALE_RE=/thomas|daniel|nicolas|henri|paul|guillaume|claude|rémy|remy|antoine|jean|alain|jérôme|jerome|fabrice|gérard|gerard|maurice|male|homme/i;
// Which characters count as female / male (by emoji)
const charGender=ch=>!ch?'n':/👩|👧|👵|♀/.test(ch)?'f':/👨|👦|👴|🧔|🤵|♂|👱/.test(ch)?'m':'n';
const hasTTS=()=>'speechSynthesis' in window;
function loadVoices(){if(!hasTTS())return;const vs=speechSynthesis.getVoices();if(!vs.length)return;voicesLoaded=true;
 frVoice=vs.find(v=>/^fr[-_]FR/i.test(v.lang)&&/google|amélie|amelie|thomas|audrey|marie|denise|premium|enhanced|natural/i.test(v.name))||vs.find(v=>/^fr[-_]FR/i.test(v.lang))||vs.find(v=>/^fr/i.test(v.lang))||null;
 frVoices=vs.filter(v=>/^fr/i.test(v.lang)).sort((a,b)=>(/^fr[-_]FR/i.test(b.lang)-/^fr[-_]FR/i.test(a.lang)));
 femaleVoices=frVoices.filter(v=>FEMALE_RE.test(v.name)&&!/\bmale\b/i.test(v.name));
 maleVoices=frVoices.filter(v=>MALE_RE.test(v.name)&&!FEMALE_RE.test(v.name));}
/* Pick a voice + pitch for a character. who = emoji, idx = 0/1 (left/right speaker) */
function voiceFor(who,idx){
 const g=charGender(who);let v=frVoice,pitch=1;
 if(g==='f'){v=femaleVoices[idx%Math.max(1,femaleVoices.length)]||frVoice;pitch=femaleVoices.length?1.05:1.2}
 else if(g==='m'){v=maleVoices[idx%Math.max(1,maleVoices.length)]||(frVoices.find(x=>x!==frVoice&&!FEMALE_RE.test(x.name)))||frVoice;pitch=maleVoices.length?0.95:0.75}
 else{v=frVoices[idx%Math.max(1,frVoices.length)]||frVoice}
 // always nudge the two speakers apart a little, even if they share a voice
 pitch+=idx===1?-0.08:0.08;
 return{v,pitch:Math.max(0.5,Math.min(1.6,pitch))};
}
if(hasTTS()){loadVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',loadVoices)}
function speak(text,lvl,who,idx){
 return new Promise(res=>{
  const readMs=Math.max(1300,text.length*75)*(S.slow?1.4:1);
  if(!hasTTS()||!S.sound){setTimeout(res,readMs);return}
  try{
   speechSynthesis.cancel();
   const u=new SpeechSynthesisUtterance(text.replace(/\.\.\./g,', '));
   const vp=who!=null?voiceFor(who,idx||0):{v:frVoice,pitch:1};
   u.lang=vp.v?vp.v.lang:'fr-FR';if(vp.v)u.voice=vp.v;u.pitch=vp.pitch;u.rate=S.slow?0.6:Math.min(1.08,0.84+0.022*((lvl||S.level)-1));
   let done=false;const fin=()=>{if(!done){done=true;clearTimeout(t);res()}};
   u.onend=fin;
   u.onerror=e=>{if(e&&(e.error==='not-allowed'||e.error==='audio-busy'||e.error==='synthesis-failed')){clearTimeout(t);setTimeout(fin,readMs)}else fin()};
   const t=setTimeout(fin,readMs*1.8+1500);
   speechSynthesis.speak(u);
  }catch(e){setTimeout(res,readMs)}
 });
}
function stopSpeech(){if(hasTTS())try{speechSynthesis.cancel()}catch(e){}}
function unlockAudio(){if(!hasTTS())return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}
['touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,{once:true,capture:true}));
