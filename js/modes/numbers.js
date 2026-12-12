/* Mode: numbers (French number words + drills) */
/* ---------- numbers → French words ---------- */
const UNITS=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const TENS={20:'vingt',30:'trente',40:'quarante',50:'cinquante',60:'soixante'};
function w100(n){
 if(n<20)return UNITS[n];
 if(n<70){const t=Math.floor(n/10)*10,u=n%10;return u===0?TENS[t]:u===1?TENS[t]+' et un':TENS[t]+'-'+UNITS[u]}
 if(n<80)return n===71?'soixante et onze':'soixante-'+UNITS[n-60];
 return n===80?'quatre-vingts':'quatre-vingt-'+UNITS[n-80];
}
function w1000(n){if(n<100)return w100(n);const h=Math.floor(n/100),r=n%100;const hs=h===1?'cent':UNITS[h]+' cent';return r===0?(h>1?hs+'s':hs):hs+' '+w100(r)}
function numWords(n){
 if(n<1000)return w1000(n);
 const th=Math.floor(n/1000),r=n%1000;
 const ts=th===1?'mille':w1000(th).replace(/cents$/,'cent').replace(/vingts$/,'vingt')+' mille';
 return r===0?ts:ts+' '+w1000(r);
}
const fmtNum=(n,year)=>year||n<10000?String(n):String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const NUM_TIERS=[
 {name:'0 – 10',min:0,max:10,show:[0,1,2,3,4,5,6,7,8,9,10],note:"Learn these by heart: every other number is built from them."},
 {name:'11 – 20',min:11,max:20,show:[11,12,13,14,15,16,17,18,19,20],note:"11 to 16 have their own words. 17, 18 and 19 are “ten-seven”, “ten-eight”, “ten-nine”: <b>dix-sept, dix-huit, dix-neuf</b>."},
 {name:'21 – 69',min:21,max:69,show:[21,22,25,30,31,38,40,44,50,61,69],note:"Tens + unit with a hyphen: <b>vingt-deux, trente-huit</b>. But 21, 31, 41, 51 and 61 use <b>et un</b>: vingt et un."},
 {name:'70 – 99',min:70,max:99,show:[70,71,72,77,80,81,85,90,91,99],note:"The tricky part! 70 = <b>soixante-dix</b> (60 + 10), 80 = <b>quatre-vingts</b> (4 × 20), 90 = <b>quatre-vingt-dix</b> (4 × 20 + 10). In Belgium and Switzerland you'll also hear <i>septante</i> and <i>nonante</i>."},
 {name:'100 – 999',min:100,max:999,show:[100,101,150,200,201,280,300,599,999],note:"<b>cent</b> = 100. Multiples take an s (<b>deux cents</b>), but lose it when another number follows: <b>deux cent un</b>."},
 {name:'1 000 + & years',min:1000,max:999999,show:[1000,1001,2000,1999,2026,10000,12500,100000,999999],note:"<b>mille</b> never takes an s: deux mille. French writes thousands with a space: 12 500. Years are said in full: 2026 = <b>deux mille vingt-six</b>."}];

MODEGEN.numbers={
  tier(){return Math.min(NUM_TIERS.length-1,(S.dr&&S.dr.numT)||0)},
  progress(){const t=this.tier();return Math.min(1,(t+dm('n:'+t))/NUM_TIERS.length)},
  learn(t){const T=NUM_TIERS[t];return{title:`Les nombres ${T.name}`,sub:'Tap a number to hear it',rows:T.show.map(n=>[fmtNum(n,n>=1900&&n<=2100),numWords(n)]),note:T.note,swap:true}},
  next(){const t=this.tier();if(!DR('n:learn'+t).n){DR('n:learn'+t).n=1;return{type:'learn',learn:this.learn(t)}}if(modeCount%9===0)return{type:'learn',learn:this.learn(Math.random()<0.6?t:Math.random()*(t+1)|0)};return{type:'quiz'}},
  quiz(){
   const top=this.tier();const t=Math.random()<0.7||top===0?top:Math.random()*top|0;const T=NUM_TIERS[t];const k='n:'+t;const m=dm(k);
   let n,year=false;
   if(t===5&&Math.random()<0.5){n=1900+(Math.random()*201|0);year=true}
   else if(t===5){const r=Math.random();n=r<0.4?(1+(Math.random()*99|0))*1000:r<0.8?1000+(Math.random()*9000|0):1000*(1+(Math.random()*999|0))+(Math.random()<0.5?0:(Math.random()*999|0))}
   else n=T.min+(Math.random()*(T.max-T.min+1)|0);
   const cand=[n+1,n-1,n+10,n-10,n+20,n-20,n+100,n-100,n+1000];
   if(n>=70&&n<100)cand.push(n-10,n+10,n-60>=0?n-60:n+2);if(n>=11&&n<=16)cand.push(n+60,n+50);
   const pool=cand.filter(x=>x>=0&&x!==n);for(let j=0;j<4;j++)pool.push(T.min+(Math.random()*(T.max-T.min+1)|0));
   const words=numWords(n);let kinds=m<0.3?['w2d','d2w','listen']:['listen','w2d','type','d2w','type'];
   if(!hasTTS()||!S.sound)kinds=kinds.filter(x=>x!=='listen'&&x!=='type');
   const kind=kinds[Math.random()*kinds.length|0];const q={kind:'drill',key:k,say:words,tier:t};
   const dOpts=()=>mcOpts(fmtNum(n,year),pool.map(x=>fmtNum(x,year)));
   if(kind==='w2d'){q.title='Which number is this?';q.big=words;q.answer=fmtNum(n,year);q.options=dOpts()}
   else if(kind==='d2w'){q.title='How do you say this number?';q.big=fmtNum(n,year);q.answer=words;q.options=mcOpts(words,pool.map(numWords))}
   else if(kind==='listen'){q.title='🎧 Which number did you hear?';q.speak=words;q.answer=fmtNum(n,year);q.options=dOpts()}
   else{q.title='⌨️ Listen and type the number (digits)';q.speak=words;q.answer=String(n);q.input=true;q.numeric=true;q.reveal=fmtNum(n,year)+' = '+words}
   return q;
  },
  after(q,ok){const t=this.tier();if(ok&&q.tier===t&&t<NUM_TIERS.length-1&&dm('n:'+t)>=0.7){S.dr.numT=t+1;toast(`🔓 Unlocked: ${NUM_TIERS[t+1].name}`);insertAfterActive({type:'learn',learn:this.learn(t+1)});DR('n:learn'+(t+1)).n=1}}
 };
