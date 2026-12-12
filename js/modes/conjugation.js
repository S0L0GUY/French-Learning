/* Mode: verb conjugation (17 verbs × 6 tenses) */
/* ---------- conjugation engine ---------- */
const PERS=['je','tu','il/elle','nous','vous','ils/elles'];
const TENSES=[
 {id:'pres',name:'Présent',en:'present · I do / I am doing',lvl:1,tip:"Regular -er verbs end in <b>-e, -es, -e, -ons, -ez, -ent</b> (je, tu, il and ils all sound the same!). The most common verbs are irregular, so learn them like a song."},
 {id:'pc',name:'Passé composé',en:'past · I did / I have done',lvl:5,tip:"<b>avoir</b> or <b>être</b> in the present + past participle. Movement verbs like aller and venir use être, and the participle agrees: elle est allé<b>e</b>, nous sommes allé<b>s</b>."},
 {id:'imp',name:'Imparfait',en:'past · I was doing / I used to',lvl:5,tip:"Take the <b>nous</b> form of the present, drop -ons, add <b>-ais, -ais, -ait, -ions, -iez, -aient</b>. Only être is irregular: j'étais."},
 {id:'fut',name:'Futur simple',en:'future · I will',lvl:6,tip:"Infinitive + <b>-ai, -as, -a, -ons, -ez, -ont</b> (-re verbs drop the e). Irregular stems: ser-, aur-, ir-, fer-, pourr-, voudr-, viendr-, saur-, devr-, verr-."},
 {id:'cond',name:'Conditionnel',en:'would',lvl:8,tip:"Same stem as the future + the imparfait endings <b>-ais, -ais, -ait, -ions, -iez, -aient</b>: je voudrais, on pourrait."},
 {id:'subj',name:'Subjonctif',en:'(that) I do · after il faut que…',lvl:10,tip:"Used after <b>que</b> with wishes, needs, feelings and doubts: il faut que je parte. Most verbs: ils-stem + <b>-e, -es, -e, -ions, -iez, -ent</b>."}];
const VERBS=[
 ['être','to be','suis es est sommes êtes sont','été','avoir','ser','ét','sois sois soit soyons soyez soient'],
 ['avoir','to have','ai as a avons avez ont','eu','avoir','aur','av','aie aies ait ayons ayez aient'],
 ['aller','to go','vais vas va allons allez vont','allé','être','ir','all','aille ailles aille allions alliez aillent'],
 ['faire','to do / make','fais fais fait faisons faites font','fait','avoir','fer','fais','fasse fasses fasse fassions fassiez fassent'],
 ['parler','to speak','parle parles parle parlons parlez parlent','parlé','avoir','parler','parl','parle parles parle parlions parliez parlent'],
 ['aimer','to like / love','aime aimes aime aimons aimez aiment','aimé','avoir','aimer','aim','aime aimes aime aimions aimiez aiment'],
 ['manger','to eat','mange manges mange mangeons mangez mangent','mangé','avoir','manger','mange','mange manges mange mangions mangiez mangent'],
 ['finir','to finish','finis finis finit finissons finissez finissent','fini','avoir','finir','finiss','finisse finisses finisse finissions finissiez finissent'],
 ['vouloir','to want','veux veux veut voulons voulez veulent','voulu','avoir','voudr','voul','veuille veuilles veuille voulions vouliez veuillent'],
 ['pouvoir','to be able to / can','peux peux peut pouvons pouvez peuvent','pu','avoir','pourr','pouv','puisse puisses puisse puissions puissiez puissent'],
 ['venir','to come','viens viens vient venons venez viennent','venu','être','viendr','ven','vienne viennes vienne venions veniez viennent'],
 ['prendre','to take','prends prends prend prenons prenez prennent','pris','avoir','prendr','pren','prenne prennes prenne prenions preniez prennent'],
 ['savoir','to know','sais sais sait savons savez savent','su','avoir','saur','sav','sache saches sache sachions sachiez sachent'],
 ['devoir','must / to have to','dois dois doit devons devez doivent','dû','avoir','devr','dev','doive doives doive devions deviez doivent'],
 ['dire','to say','dis dis dit disons dites disent','dit','avoir','dir','dis','dise dises dise disions disiez disent'],
 ['voir','to see','vois vois voit voyons voyez voient','vu','avoir','verr','voy','voie voies voie voyions voyiez voient'],
 ['vendre','to sell','vends vends vend vendons vendez vendent','vendu','avoir','vendr','vend','vende vendes vende vendions vendiez vendent']
].map(([v,en,pres,pp,aux,fut,imp,subj])=>({v,en,pres:pres.split(' '),pp,aux,fut,imp,subj:subj.split(' ')}));
const E_IMP=['ais','ais','ait','ions','iez','aient'],E_FUT=['ai','as','a','ons','ez','ont'];
const AUX={avoir:VERBS[1].pres,être:VERBS[0].pres};
const AGREE=['(e)','(e)','(e)','(e)s','(e)(s)','(e)s'];
function conj(vb,t,p){
 if(t==='pres')return vb.pres[p];
 if(t==='subj')return vb.subj[p];
 if(t==='pc')return AUX[vb.aux][p]+' '+vb.pp+(vb.aux==='être'?AGREE[p]:'');
 if(t==='imp'){const e=E_IMP[p];let st=vb.imp;if(/ge$/.test(st)&&e[0]==='i')st=st.slice(0,-1);return st+e}
 if(t==='fut')return vb.fut+E_FUT[p];
 if(t==='cond')return vb.fut+E_IMP[p];
}
const vowelStart=s=>/^[aeéèêiîoôuyh]/i.test(s);
function fullForm(vb,t,p){
 const f=conj(vb,t,p);let pr=PERS[p];
 if(p===0&&vowelStart(f))pr="j'";else pr+=' ';
 if(t==='subj'){return (p===2||p===5?"qu'":"que ")+pr+f}
 return pr+f;
}
const speakable=s=>s.replace(/\(e\)|\(s\)/g,'').replace(/il\/elle/g,'il').replace(/ils\/elles/g,'ils');


MODEGEN.conj={
  tenses(){if(!S.conjT||!S.conjT.length)S.conjT=TENSES.filter(t=>t.lvl<=S.level).map(t=>t.id);return S.conjT},
  nVerbs(){return Math.min(VERBS.length,(S.dr&&S.dr.conjN)||6)},
  keys(){const ts=this.tenses();return VERBS.slice(0,this.nVerbs()).flatMap(v=>ts.map(t=>'c:'+v.v+':'+t))},
  progress(){const ks=this.keys();return ks.reduce((a,k)=>a+dm(k),0)/ks.length},
  table(vi,t){const vb=VERBS[vi],T=TENSES.find(x=>x.id===t);return{title:`${vb.v} · ${T.name}`,sub:`${vb.en} · ${T.en}`,rows:PERS.map((_,p)=>[fullForm(vb,t,p),'']),note:T.tip,playAll:true}},
  next(){
   if(modeCount%10===0){const ks=this.keys().filter(k=>DR(k).n>0);if(ks.length){const k=ks.sort((a,b)=>dm(a)-dm(b))[0];const[,v,t]=k.split(':');return{type:'learn',learn:this.table(VERBS.findIndex(x=>x.v===v),t)}}}
   const fresh=this.keys().find(k=>!DR(k).shown);
   const doneCount=this.keys().filter(k=>DR(k).shown).length;
   if(fresh&&(doneCount<2||Math.random()<0.25)){DR(fresh).shown=1;const[,v,t]=fresh.split(':');this.focus=fresh;this.focusLeft=3;return{type:'learn',learn:this.table(VERBS.findIndex(x=>x.v===v),t)}}
   return{type:'quiz'};
  },
  quiz(){
   let k;if(this.focus&&this.focusLeft>0){k=this.focus;this.focusLeft--}else{const ks=this.keys().filter(x=>DR(x).shown);k=pickKeyW(ks.length?ks:this.keys())}
   DR(k).shown=1;const[,v,t]=k.split(':');const vb=VERBS.find(x=>x.v===v);const T=TENSES.find(x=>x.id===t);const m=dm(k);
   const p=Math.random()*6|0;const ans=conj(vb,t,p);
   const sameT=PERS.map((_,j)=>conj(vb,t,j));const otherT=TENSES.filter(x=>x.id!==t).map(x=>conj(vb,x.id,p));
   const uniqueP=sameT.filter(f=>f===ans).length===1;
   let kinds=m<0.3?['form','listen']:m<0.6?['form','listen','pron','type']:['type','form','pron','type'];
   if(!uniqueP)kinds=kinds.filter(x=>x!=='pron');if(!hasTTS()||!S.sound)kinds=kinds.filter(x=>x!=='listen');if(!kinds.length)kinds=['form'];
   const kind=kinds[Math.random()*kinds.length|0];const full=fullForm(vb,t,p);
   const q={kind:'drill',key:k,say:speakable(full),explain:`${full} · ${vb.v} (${vb.en}), ${T.name}`};
   const pr=t==='subj'?(p===2||p===5?'qu\''+PERS[p]:'que '+PERS[p]):PERS[p];
   if(kind==='form'){q.title=`${vb.v} · ${T.name}`;q.big=`${pr} ___`;q.sub=`${vb.en} · ${T.en}`;q.answer=ans;q.options=mcOpts(ans,[...sameT,...otherT].filter(x=>x!==ans))}
   else if(kind==='listen'){q.title=`🎧 ${vb.v} · ${T.name}: what did you hear?`;q.speak=speakable(full);q.answer=full;q.options=mcOpts(full,PERS.map((_,j)=>fullForm(vb,t,j)).concat(TENSES.filter(x=>x.id!==t).map(x=>fullForm(vb,x.id,p))).filter(x=>x!==full))}
   else if(kind==='pron'){q.title='Who is doing it?';q.big=ans;q.sub=`${vb.v} · ${T.name}`;q.answer=PERS[p];q.options=mcOpts(PERS[p],PERS.filter((_,j)=>sameT[j]!==ans))}
   else{q.title=`⌨️ Type it · ${vb.v} · ${T.name}`;q.big=`${pr} ___`;q.sub=vb.aux==='être'&&t==='pc'?`${vb.en} · ${T.en} · agreement optional`:`${vb.en} · ${T.en}`;q.answer=ans;q.input=true;q.accept=vb.aux==='être'&&t==='pc'?['','e','s','es'].map(s=>AUX.être[p]+' '+vb.pp+s):[ans]}
   return q;
  },
  after(q,ok){const n=this.nVerbs();if(ok&&n<VERBS.length&&this.progress()>=0.55){S.dr.conjN=n+1;const vb=VERBS[n];toast(`🔓 New verb: ${vb.v} (${vb.en})`)}}
};
