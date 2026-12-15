/* Phrase index + saved progress (localStorage) */
// Phrase index (shared across scenes)
SCENES.sort((a,b)=>a.lvl-b.lvl);
const PH={};
for(const s of SCENES)for(const [fr,en] of s.keys){const id=norm(fr);if(!PH[id])PH[id]={id,fr,en,lvl:s.lvl,scenes:[]};PH[id].scenes.push(s.id)}
const PH_BY_LVL=l=>Object.values(PH).filter(p=>p.lvl===l);

/* ---------- saved progress (localStorage → survives closing the tab) ---------- */
const KEY='petitapetit.v1';
const fresh=()=>({v:1,level:1,xp:0,ph:{},sc:{},quiz:[],n:0,streak:0,day:'',slow:false,sound:true,started:false,gram:{},placed:0,finale:false,mode:'feed',dr:{},conjT:null});
let S=load();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)return Object.assign(fresh(),s)}catch(e){}return fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
const getM=id=>(S.ph[id]&&S.ph[id].m)||0;
const P=id=>S.ph[id]||(S.ph[id]={m:0,seen:0,q:0,lastQ:-99,wrong:0});
const SC=id=>S.sc[id]||(S.sc[id]={views:0,replays:0,liked:false,boring:0});
(function streak(){const d=new Date(),k=d.toDateString();if(S.day===k)return;const y=new Date(d-864e5).toDateString();S.streak=S.day===y?S.streak+1:1;S.day=k;save()})();

/* A level unlocks when you've mastered 60% of its phrases, capped at 45 phrases,
   so bigger levels don't take longer. levelProgress = 0..1 toward that target. */
const UNLOCK=0.6,UNLOCK_CAP=45;
const levelCounts=l=>{const list=PH_BY_LVL(l);const done=list.filter(p=>getM(p.id)>=0.6).length;return{done,total:list.length,target:Math.max(1,Math.min(Math.ceil(list.length*UNLOCK),UNLOCK_CAP))}};
const levelProgress=l=>{const c=levelCounts(l);return Math.min(1,c.done/c.target)};
function recentAccuracy(){const q=S.quiz.slice(-6);return q.length<3?null:q.reduce((a,b)=>a+b,0)/q.length}
