/* Keyboard shortcuts + start-up */
/* ---------- keyboard ---------- */
document.addEventListener('keydown',e=>{
 if($('#sheet').classList.contains('open')){if(e.key==='Escape')closeSheet();return}
 if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;
 const onBtn=e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter');
 if(['ArrowDown','PageDown','j'].includes(e.key)||(e.key===' '&&!onBtn)){e.preventDefault();next()}
 else if(['ArrowUp','PageUp','k'].includes(e.key)){e.preventDefault();prev()}
 else if(/^[1-4]$/.test(e.key)&&activeEl&&activeEl._item.type==='quiz'){const b=activeEl.querySelectorAll('.opt')[+e.key-1];if(b)b.click()}
 else if(e.key==='r'&&activeEl&&activeEl._item.type==='scene'){activeEl.querySelector('.replay').click()}
});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();stopSpeech()}});

/* ---------- start ---------- */
$('#modesBtn').onclick=openModes;
append(S.mode&&S.mode!=='feed'&&MODES[S.mode]?{type:'modeintro',mode:S.mode}:{type:'intro'});
updateHud();
