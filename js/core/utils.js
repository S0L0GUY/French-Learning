/* Small helpers */
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nb=s=>esc(s).replace(/ ([!?:;])/g,' $1');           // French spacing, no orphan "!"
const norm=s=>s.toLowerCase().trim();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pickW=arr=>{const t=arr.reduce((a,x)=>a+x.w,0);let r=Math.random()*t;for(const x of arr){r-=x.w;if(r<=0)return x}return arr[arr.length-1]};
const words=s=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^\p{L}\p{N}' ]/gu,' ').split(/\s+/).filter(Boolean);
