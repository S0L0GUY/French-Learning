/* Mode: days of the week */
const DAYS=[['lundi','Monday'],['mardi','Tuesday'],['mercredi','Wednesday'],['jeudi','Thursday'],['vendredi','Friday'],['samedi','Saturday'],['dimanche','Sunday']];

MODEGEN.days={
  progress(){return DAYS.reduce((a,[d])=>a+dm('d:'+d),0)/DAYS.length},
  learn(){return{title:'Les jours de la semaine',sub:'The days of the week',rows:DAYS.map(([f,e])=>[f,e]),note:"In French, days are <b>not capitalized</b> and the week starts on <b>lundi</b>. Say <b>lundi</b> for “on Monday” (this one), and <b>le lundi</b> for “on Mondays” (every week)."}},
  next(){if(!DR('d:learn').n){DR('d:learn').n=1;return{type:'learn',learn:this.learn()}}if(modeCount%8===0)return{type:'learn',learn:this.learn()};return{type:'quiz'}},
  quiz(){
   const k=pickKeyW(DAYS.map(([d])=>'d:'+d));const i=DAYS.findIndex(([d])=>'d:'+d===k);const[fr,en]=DAYS[i];const m=dm(k);
   const frs=DAYS.map(d=>d[0]),ens=DAYS.map(d=>d[1]);
   let kinds=m<0.3?['meaning','listen']:m<0.6?['say','next','listen']:['next','prev','type','today'];
   if(!hasTTS()||!S.sound)kinds=kinds.filter(x=>x!=='listen');
   const kind=kinds[Math.random()*kinds.length|0];const q={kind:'drill',key:k,say:fr};
   if(kind==='meaning'){q.title='What does this mean?';q.big=fr;q.speak=fr;q.answer=en;q.options=mcOpts(en,ens)}
   else if(kind==='listen'){q.title='🎧 Which day did you hear?';q.speak=fr;q.answer=fr;q.options=mcOpts(fr,frs)}
   else if(kind==='say'){q.title='How do you say…';q.big=en;q.answer=fr;q.options=mcOpts(fr,frs)}
   else if(kind==='next'||kind==='prev'){const j=(i+(kind==='next'?-1:1)+7)%7;const base=DAYS[j][0];q.title=kind==='next'?'Which day comes next?':'Which day comes before?';q.big=kind==='next'?`Après ${base}, c'est… ?`:`Avant ${base}, c'est… ?`;q.sub=kind==='next'?`After ${DAYS[j][1]}…`:`Before ${DAYS[j][1]}…`;q.answer=fr;q.options=mcOpts(fr,frs)}
   else if(kind==='today'){const t=(new Date().getDay()+6)%7;q.key='d:'+DAYS[t][0];q.title='For real: what day is it today?';q.big="Aujourd'hui, on est… ?";q.answer=DAYS[t][0];q.say="Aujourd'hui, on est "+DAYS[t][0];q.options=mcOpts(DAYS[t][0],frs)}
   else{q.title='⌨️ Type it in French';q.big=en;q.answer=fr;q.input=true}
   return q;
  }};
