/* Practice modes: shared state, switching, mode picker */
const MODES={
 days:{icon:'📅',name:'Days of the week',fr:'Les jours',g:['#ff9f68','#c2185b'],how:'Learn the seven days, what comes before and after, and type them from memory.'},
 months:{icon:'🗓️',name:'Months & dates',fr:'Les mois',g:['#4dd0e1','#1565c0'],how:'Learn the twelve months, their order, and how to read and say dates like le 14 juillet.'},
 numbers:{icon:'🔢',name:'Numbers',fr:'Les nombres',g:['#81c784','#2e7d32'],how:'From 0 up to 999 999 and years. Listen, read, and type numbers. New ranges unlock as you get them right.'},
 conj:{icon:'🔤',name:'Verb conjugation',fr:'La conjugaison',g:['#b39ddb','#4527a0'],how:'17 key verbs in 6 tenses. See the table, then drill it: pick, listen and type the right form. More verbs unlock as you improve.'}};
const MODE_IDS=Object.keys(MODES);

/* ---------- drill state ---------- */
const DR=k=>(S.dr||(S.dr={}))[k]||(S.dr[k]={m:0,n:0});
const dm=k=>(S.dr&&S.dr[k]&&S.dr[k].m)||0;
function drillResult(key,ok){const r=DR(key);r.n++;r.m=ok?Math.min(1,r.m+0.15*(1-r.m)+0.05):r.m*0.7;S.quiz.push(ok?1:0);if(S.quiz.length>30)S.quiz.shift()}
const stripAcc=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
const normAns=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/\(e\)|\(s\)/g,'').replace(/\s+/g,' ').trim();
let modeCount=0;const modeRecent=[];
function pickKeyW(keys,boost){return pickW(keys.map(k=>({k,w:(1-dm(k))*2+0.15+(DR(k).n===0?(boost||0.8):0)+(modeRecent.includes(k)?-0.1:0)})).map(x=>({...x,w:Math.max(0.05,x.w)}))).k}
function mcOpts(ans,pool){const o=[ans];for(const x of shuffle(pool.slice()))if(!o.includes(x)&&o.length<4)o.push(x);return shuffle(o)}
const ordFr=n=>n===1?'premier':UNITS[n]?(n<=20?{2:'deuxième',3:'troisième',4:'quatrième',5:'cinquième',6:'sixième',7:'septième',8:'huitième',9:'neuvième',10:'dixième',11:'onzième',12:'douzième'}[n]:''):'';


const MODEGEN={};

function modeNext(){modeCount++;return MODEGEN[S.mode].next()}
function modeQuiz(){const q=MODEGEN[S.mode].quiz();modeRecent.push(q.key);if(modeRecent.length>3)modeRecent.shift();return q}
function modeProgress(id){try{const prev=S.mode;return MODEGEN[id].progress()}catch(e){return 0}}

function setMode(m){
 stopSpeech();S.mode=m;save();modeCount=0;
 for(const it of items.splice(0)){io.unobserve(it.el);it.el.remove()}
 activeEl=null;closeSheet();
 append(m==='feed'?{type:'intro'}:{type:'modeintro',mode:m});
 ensureAhead();feedEl.scrollTop=0;updateHud();
}
function openModes(){
 const row=(id,icon,name,sub,pc)=>`<button class="pick${S.mode===id?' cur':''}" data-m="${id}"><b style="font-size:20px;background:none;color:inherit;min-width:30px">${icon}</b><span>${name}<small>${sub}${pc!=null?' · '+Math.round(pc*100)+'% mastered':''}</small></span></button>`;
 $('#sheetIn').innerHTML=`<h3>🎯 Practice modes</h3><div class="note">Focused drills for the building blocks. Your main feed keeps its place.</div>
  ${row('feed','📱','Main feed','Scenes, quizzes & grammar',null)}
  ${MODE_IDS.map(id=>row(id,MODES[id].icon,MODES[id].name,MODES[id].fr,modeProgress(id))).join('')}
  <button class="sbtn" id="bCloseM">Close</button>`;
 $('#sheetIn').querySelectorAll('.pick').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
 $('#bCloseM').onclick=closeSheet;$('#sheet').classList.add('open');
}
async function playAll(rows,btn){btn.disabled=true;for(const[a]of rows){await speak(speakable(a));await wait(250)}btn.disabled=false}
