/* Levels (CEFR) and the sc() helper used by every scene file */
/* ===== CONTENT: levels, scenes, grammar, tips ===== */
const LEVELS=[null,
 {name:'Bonjour !',en:'First words',cefr:'A1',g:['#ff8a7a','#c2367a']},
 {name:'Moi & toi',en:'All about you',cefr:'A1',g:['#ffb347','#d9502a']},
 {name:'En ville',en:'Around town',cefr:'A1',g:['#3ec7c2','#2364aa']},
 {name:'Au quotidien',en:'Daily life',cefr:'A2',g:['#9a86ff','#4b2bb5']},
 {name:'Hier',en:'Talking about the past',cefr:'A2',g:['#f6a04d','#9c3d14']},
 {name:'Demain',en:'Plans, travel & the future',cefr:'A2+',g:['#4fc3f7','#1a4f8b']},
 {name:'Mon avis',en:'Opinions & feelings',cefr:'B1',g:['#f06292','#7b1e57']},
 {name:'Et si…',en:'Advice & what-ifs',cefr:'B1',g:['#7cc96b','#2d6a2f']},
 {name:'Au travail',en:'Work & formal French',cefr:'B1+',g:['#78909c','#263845']},
 {name:'Il faut que…',en:'The subjunctive',cefr:'B2',g:['#ba68c8','#4a1c63']},
 {name:'Comme un natif',en:'Slang & real speech',cefr:'B2+',g:['#ff7043','#8a1f0b']},
 {name:'Nuances',en:'Debate, style & register',cefr:'C1',g:['#26a69a','#0b3f3a']}];
const MAXLVL=LEVELS.length-1;

const SCENES=[];
function sc(id,lvl,title,place,chars,lines,keys,cq){SCENES.push({id,lvl,title,place,chars,lines,keys,cq})}
