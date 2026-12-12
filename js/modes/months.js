/* Mode: months & dates */
const MONTHS=[['janvier','January'],['février','February'],['mars','March'],['avril','April'],['mai','May'],['juin','June'],['juillet','July'],['août','August'],['septembre','September'],['octobre','October'],['novembre','November'],['décembre','December']];

MODEGEN.months={
  progress(){return MONTHS.reduce((a,[d])=>a+dm('m:'+d),0)/MONTHS.length},
  learn(){return{title:"Les mois de l'année",sub:'The months of the year',rows:MONTHS.map(([f,e])=>[f,e]),note:"Months are <b>not capitalized</b>. “In January” = <b>en janvier</b>. Dates use the plain number: <b>le 14 juillet</b>. Only the 1st is special: <b>le premier mai</b>. French writes dates day/month: 14/07."}},
  next(){if(!DR('m:learn').n){DR('m:learn').n=1;return{type:'learn',learn:this.learn()}}if(modeCount%8===0)return{type:'learn',learn:this.learn()};return{type:'quiz'}},
  quiz(){
   const k=pickKeyW(MONTHS.map(([d])=>'m:'+d));const i=MONTHS.findIndex(([d])=>'m:'+d===k);const[fr,en]=MONTHS[i];const m=dm(k);
   const frs=MONTHS.map(d=>d[0]),ens=MONTHS.map(d=>d[1]);
   let kinds=m<0.3?['meaning','listen']:m<0.6?['say','next','listen','ord']:['prev','type','date','date2','ord'];
   if(!hasTTS()||!S.sound)kinds=kinds.filter(x=>x!=='listen');
   const kind=kinds[Math.random()*kinds.length|0];const q={kind:'drill',key:k,say:fr};
   const near=a=>[-2,-1,1,2,3].map(d=>MONTHS[(i+d+12)%12][a]);
   if(kind==='meaning'){q.title='What does this mean?';q.big=fr;q.speak=fr;q.answer=en;q.options=mcOpts(en,ens)}
   else if(kind==='listen'){q.title='🎧 Which month did you hear?';q.speak=fr;q.answer=fr;q.options=mcOpts(fr,frs)}
   else if(kind==='say'){q.title='How do you say…';q.big=en;q.answer=fr;q.options=mcOpts(fr,frs)}
   else if(kind==='next'||kind==='prev'){const j=(i+(kind==='next'?-1:1)+12)%12;q.title=kind==='next'?'Which month comes next?':'Which month comes before?';q.big=kind==='next'?`Après ${MONTHS[j][0]}… ?`:`Avant ${MONTHS[j][0]}… ?`;q.sub=kind==='next'?`After ${MONTHS[j][1]}`:`Before ${MONTHS[j][1]}`;q.answer=fr;q.options=mcOpts(fr,near(0))}
   else if(kind==='ord'){q.title='Count the months';q.big=`Le ${ordFr(i+1)} mois de l'année ?`;q.sub=`The ${['1st','2nd','3rd'][i]||(i+1)+'th'} month of the year`;q.answer=fr;q.options=mcOpts(fr,near(0))}
   else if(kind==='date'||kind==='date2'){
    const d=1+(Math.random()*28|0);const said=`le ${d===1?'premier':numWords(d)} ${fr}`;const dig=(x,y)=>String(x).padStart(2,'0')+'/'+String(y).padStart(2,'0');
    const ans=dig(d,i+1);const alts=[dig(d,((i+1)%12)+1),dig(d,((i+11)%12)+1),dig(d>20?d-10:d+10,i+1),dig(d===1?2:d-1,i+1)];
    q.speak=said;q.say=said;
    if(kind==='date'){q.title='🎧 Which date did you hear?';q.big=`le ${d===1?'1er':d} ${fr}`;q.answer=ans;q.options=mcOpts(ans,alts)}
    else{q.title='How do you say this date?';q.big=ans;q.speak=null;const wrongs=[`le ${d===1?'premier':numWords(d)} ${MONTHS[(i+1)%12][0]}`,`le ${d===1?'premier':numWords(d)} ${MONTHS[(i+11)%12][0]}`,`le ${numWords(d>20?d-10:d+10)} ${fr}`];q.answer=said;q.options=mcOpts(said,wrongs)}}
   else{q.title='⌨️ Type it in French';q.big=en;q.answer=fr;q.input=true}
   return q;
  }};
