/* The adaptive “algorithm”: what to show next, quiz building, level-ups */
/* ---------- the algorithm ---------- */
const feedEl=$('#feed');const items=[];let activeEl=null;let quizGap=2;const recentQ=[];

function pickScene(){
 const recent=items.slice(-6).filter(i=>i.type==='scene').map(i=>i.scene.id);
 const acc=recentAccuracy();const struggling=acc!==null&&acc<0.5;
 const cur=levelProgress(S.level);const c=[];
 for(const s of SCENES){
  if(recent.includes(s.id))continue;
  const r=S.sc[s.id];const views=r?r.views:0;let w=0,reason='new';
  if(s.lvl<=S.level){
   const weak=s.keys.reduce((a,[fr])=>a+(1-getM(norm(fr))),0)/s.keys.length;
   if(!views)w=s.lvl===S.level?4:(S.placed&&s.lvl<S.placed?0.4/Math.pow(S.placed-s.lvl,2):2.5/Math.pow(1+S.level-s.lvl,1.5));   // unseen older scenes still appear, less often the further back they are
   else{w=0.15+weak*(struggling?3:1.6);reason='review';if(s.lvl<S.level&&!struggling)w*=0.7}
  }else if(s.lvl===S.level+1&&!views&&!struggling&&cur>=0.65){w=0.35;reason='peek'}
  if(!w)continue;
  if(r){if(r.liked)w*=1.3;w*=Math.pow(0.55,r.boring)}
  c.push({scene:s,w,reason});
 }
 if(!c.length){const pool=SCENES.filter(s=>s.lvl<=S.level&&!recent.slice(-2).includes(s.id));return{scene:pool[Math.random()*pool.length|0],reason:'review'}}
 const p=pickW(c);return{scene:p.scene,reason:p.reason};
}
function nextGrammar(){return GRAM.find(g=>g.lvl<=S.level&&(!S.placed||g.lvl>=S.placed-1)&&!S.gram[g.id]&&!items.some(i=>i.type==='grammar'&&i.g.id===g.id))}
function generateNext(){
 if(S.mode&&S.mode!=='feed')return modeNext();
 let sinceG=99;for(let i=items.length-1,k=0;i>=0;i--,k++){if(items[i].type==='grammar'){sinceG=k;break}}
 const g=nextGrammar();
 if(g&&sinceG>=4&&(g.lvl===S.level||sinceG>=6)&&items.length>1&&items[items.length-1].type==='scene')return{type:'grammar',g};
 let since=0;for(let i=items.length-1;i>=0;i--){if(items[i].type==='quiz'||items[i].type==='tip')break;if(items[i].type==='scene')since++}
 const seen=Object.values(S.ph).filter(p=>p.seen>0).length;
 if(since>=quizGap&&(seen>=3||since>=3)){quizGap=2+(Math.random()<0.45?1:0);return{type:'quiz'}}
 return{type:'scene',...pickScene()};
}
function confusable(a,b){for(const f of['fr','en']){const x=words(a[f]),y=words(b[f]);const[s,l]=x.length<=y.length?[x,y]:[y,x];if(s.every(w=>l.includes(w)))return true}return false}
function distractors(p,field){
 const pool=shuffle(Object.values(PH).filter(o=>o.id!==p.id&&Math.abs(o.lvl-p.lvl)<=1&&!confusable(o,p)));
 pool.sort((a,b)=>Math.abs(a.lvl-p.lvl)-Math.abs(b.lvl-p.lvl));
 const out=[];for(const o of pool){if(out.some(x=>confusable(x,o)))continue;out.push(o);if(out.length===3)break}
 return out.map(o=>o[field]);
}
function findLine(p){for(const sid of p.scenes){const s=SCENES.find(x=>x.id===sid);for(const[,fr,en]of s.lines){const i=fr.toLowerCase().indexOf(p.fr.toLowerCase());if(i>=0)return{text:fr,en,idx:i,len:p.fr.length}}}return null}
const tokensOf=t=>t.split(' ').filter(w=>w&&!/^[!?:;….,]+$/.test(w));
const hintOf=fr=>fr.split(' ').map(w=>[...w].map((c,i)=>i===0||!/\p{L}/u.test(c)?c:'_').join('')).join(' ');
function buildQuestion(p){
 const m=getM(p.id);
 let kinds=m<0.3?['meaning','meaning','listen','order']:m<0.6?['listen','say','order','type','meaning']:['blank','type','dictation','order','say','speak','listen'];
 if(m>=0.45&&m<0.6)kinds.push('speak');
 if(!hasTTS()||!S.sound)kinds=kinds.filter(k=>k!=='listen'&&k!=='dictation');
 if(!speakingOn())kinds=kinds.filter(k=>k!=='speak');
 const line=findLine(p);if(!line)kinds=kinds.filter(k=>k!=='blank');
 const toks=line?tokensOf(line.text):[];if(toks.length<3||toks.length>10)kinds=kinds.filter(k=>k!=='order');
 if(!kinds.length)kinds=['meaning'];
 const kind=kinds[Math.random()*kinds.length|0];const q={kind,pid:p.id,p};
 if(kind==='meaning'){q.title='What does this mean?';q.big=p.fr;q.speak=p.fr;q.answer=p.en;q.options=shuffle([p.en,...distractors(p,'en')])}
 else if(kind==='listen'){q.title='🎧 Listen. Which one did you hear?';q.speak=p.fr;q.answer=p.fr;q.options=shuffle([p.fr,...distractors(p,'fr')])}
 else if(kind==='say'){q.title='How do you say…';q.big=p.en;q.answer=p.fr;q.say=p.fr;q.options=shuffle([p.fr,...distractors(p,'fr')])}
 else if(kind==='blank'){const{text,en,idx,len}=line;const ans=text.substr(idx,len);const cap=idx===0||/[.!?]\s*$/.test(text.slice(0,idx));
  const fix=s=>cap?s[0].toUpperCase()+s.slice(1):s;
  q.title='Fill in the blank';q.big=text.slice(0,idx)+'_____'+text.slice(idx+len);q.sub=en;q.answer=ans;q.say=text;
  q.options=shuffle([ans,...distractors(p,'fr').map(fix)])}
 else if(kind==='type'){q.title='⌨️ Type it in French';q.big=p.en;q.answer=p.fr;q.input=true;q.hint=hintOf(p.fr)}
 else if(kind==='dictation'){q.title='🎧 Type what you hear';q.speak=p.fr;q.answer=p.fr;q.input=true;q.hint=hintOf(p.fr)}
 else if(kind==='speak'){q.title='🎤 Say it out loud'}
 if(kind==='order'){q.title='🧩 Put the words in order';q.sub=line.en;q.tokens=toks;q.answer=toks.join(' ');q.reveal=line.text;q.say=line.text}
 return q;
}
function pickComp(){
 const done=SCENES.filter(s=>s.cq&&S.sc[s.id]&&S.sc[s.id].views>0&&!recentQ.includes(s.id));
 if(!done.length)return null;
 const s=pickW(done.map(s=>({s,w:(s.lvl===S.level?2:1)/(1+(S.sc[s.id].cqDone||0))}))).s;
 recentQ.push(s.id);if(recentQ.length>3)recentQ.shift();
 const[qq,ans,...wrong]=s.cq;const fr=s.lvl>=9;
 return{kind:'comp',sid:s.id,scene:s,title:fr?'🎬 Compréhension · '+s.title:'🎬 About the scene: '+s.title,big:qq,answer:ans,options:shuffle([ans,...wrong]),replay:s};
}
function buildMatch(){
 const seen=Object.keys(S.ph).filter(id=>PH[id]&&S.ph[id].seen>0);if(seen.length<4)return null;
 const chosen=[];const cand=seen.map(id=>({id,w:(1-S.ph[id].m)+0.2}));
 for(let t=0;t<40&&chosen.length<4;t++){const p=PH[pickW(cand).id];if(!chosen.includes(p)&&!chosen.some(c=>confusable(c,p)))chosen.push(p)}
 return chosen.length===4?{kind:'match',items:chosen}:null;
}
let lastWasMatch=false;
function pickQuiz(){
 if(S.mode&&S.mode!=='feed')return modeQuiz();
 if(!lastWasMatch&&Math.random()<0.2){const mq=buildMatch();if(mq){lastWasMatch=true;return mq}}lastWasMatch=false;
 if(S.level>=7&&Math.random()<0.3){const c=pickComp();if(c)return c}
 const pool=Object.keys(S.ph).filter(id=>PH[id]&&S.ph[id].seen>0&&!recentQ.includes(id));
 if(pool.length<1)return null;
 const id=pickW(pool.map(id=>{const r=S.ph[id];return{id,w:(1-r.m)*2+Math.min(1,(S.n-r.lastQ)/12)+(r.q===0?0.8:0)+0.05}})).id;
 recentQ.push(id);if(recentQ.length>3)recentQ.shift();
 return buildQuestion(PH[id]);
}
function checkLevelUp(){
 if(S.level<MAXLVL&&levelProgress(S.level)>=1){S.level++;save();insertAfterActive({type:'levelup',level:S.level});updateHud()}
 else if(S.level===MAXLVL&&!S.finale&&levelProgress(MAXLVL)>=1){S.finale=true;save();insertAfterActive({type:'finale'})}
}
